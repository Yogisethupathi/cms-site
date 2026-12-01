const asyncHandler = require("express-async-handler");
const { applyChanges, buildBootstrap } = require("../services/syncService");
const Cart = require("../models/Cart");
const Wishlist = require("../models/Wishlist");
const Customer = require("../models/Customer");
const CustomerAddress = require("../models/CustomerAddress");
const Inventory = require("../models/Inventory");
const PlatformSetting = require("../models/PlatformSetting");
const PaymentSetting = require("../models/PaymentSetting");
const CMSWebsite = require("../models/CMSWebsite");
const CMSOrder = require("../models/CMSOrder");
const Enquiry = require("../models/Enquiry");
const Feedback = require("../models/Feedback");
const Ticket = require("../models/Ticket");
const ReferralProgram = require("../models/ReferralProgram");
const User = require("../models/User");
const UserPreference = require("../models/UserPreference");
const { getOrCreateGuestKey } = require("../utils/cookies");

const ADMIN_ROLES = new Set(["admin", "super_admin"]);
const BLOCKED_AUTH_KEYS = new Set([
  "marqwon_auth_token",
  "marqwon_admin_auth_session",
  "marqwon_admin_explicit_logout",
  "voltix_store_admin_auth",
  "voltix_store_admin_logged_out",
  "marqwon_store_customer_session",
]);

/**
 * POST /api/migrate/browser-storage
 * Idempotent, verified migration of persistent browser storage keys into MongoDB.
 * Original browser keys should be kept by the client until `verified === true` is returned.
 */
const migrateBrowserStorage = asyncHandler(async (req, res) => {
  const payload = req.body || {};
  const entries = payload.entries && typeof payload.entries === "object" ? payload.entries : {};
  const user = req.user || null;
  const isAdmin = Boolean(user && ADMIN_ROLES.has(user.role));
  const guestId = getOrCreateGuestKey(req, res);
  const ownerKey = user ? `user:${user._id}` : `guest:${guestId}`;

  const migratedKeys = [];
  const skippedKeys = [];
  const failedKeys = [];
  const counts = {};

  // 1. If authenticated, route editor/site/pref/KV keys through syncService
  const syncBatch = [];

  for (const [key, rawValue] of Object.entries(entries)) {
    if (!key || rawValue === null || rawValue === undefined) continue;

    // Never accept raw JWTs or auth session dumps into generic database tables
    if (BLOCKED_AUTH_KEYS.has(key)) {
      skippedKeys.push({ key, reason: "auth_token_excluded" });
      continue;
    }

    try {
      const valueStr = typeof rawValue === "string" ? rawValue : JSON.stringify(rawValue);
      const parsed = (() => {
        if (typeof rawValue !== "string") return rawValue;
        try {
          return JSON.parse(rawValue);
        } catch {
          return rawValue;
        }
      })();

      // A. Cart keys: sites_clone_cart_<siteId> (skip sites_clone_cart_bg_ / _text_)
      if (
        key.startsWith("sites_clone_cart_") &&
        !key.startsWith("sites_clone_cart_bg_") &&
        !key.startsWith("sites_clone_cart_text_")
      ) {
        const siteClientId = key.replace("sites_clone_cart_", "") || "default";
        const items = Array.isArray(parsed) ? parsed : [];
        if (items.length > 0) {
          const existing = await Cart.findOne({ siteClientId, ownerKey });
          if (!existing || existing.items.length === 0) {
            await Cart.findOneAndUpdate(
              { siteClientId, ownerKey },
              {
                $set: {
                  items: items.slice(0, 100).map((it, idx) => ({
                    id: String(it.id || `item_${idx}`),
                    name: String(it.name || "Item").slice(0, 240),
                    price: Math.max(0, Number(it.price) || 0),
                    qty: Math.max(1, parseInt(it.qty || it.quantity || 1, 10) || 1),
                    image: String(it.image || "").slice(0, 600),
                    variant: String(it.variant || "").slice(0, 120),
                  })),
                  user: user ? user._id : null,
                },
              },
              { upsert: true }
            );
          }
          counts.carts = (counts.carts || 0) + 1;
        }
        migratedKeys.push(key);
        continue;
      }

      // B. Wishlists: princess_jewels_wishlist
      if (key === "princess_jewels_wishlist") {
        const itemsObj = parsed && typeof parsed === "object" ? parsed : {};
        if (Object.keys(itemsObj).length > 0) {
          const existing = await Wishlist.findOne({ siteClientId: "princess-jewelery", ownerKey });
          if (!existing) {
            await Wishlist.create({
              siteClientId: "princess-jewelery",
              ownerKey,
              user: user ? user._id : null,
              items: itemsObj,
            });
          }
          counts.wishlists = (counts.wishlists || 0) + 1;
        }
        migratedKeys.push(key);
        continue;
      }

      // C. Customer addresses & active location
      if (key === "marqwon_store_customer_addresses" && parsed && typeof parsed === "object") {
        let addrCount = 0;
        for (const [custId, list] of Object.entries(parsed)) {
          if (!Array.isArray(list)) continue;
          const targetOwnerKey = custId === "__guest_pending__" ? ownerKey : `cust:${custId}`;
          for (const a of list) {
            if (!a || !a.pincode) continue;
            const addressId = String(a.id || `addr_${custId}_${a.pincode}_${Math.random().toString(36).slice(2, 6)}`);
            await CustomerAddress.updateOne(
              { addressId },
              {
                $setOnInsert: {
                  addressId,
                  ownerKey: user ? `user:${user._id}` : targetOwnerKey,
                  user: user ? user._id : null,
                  siteClientId: String(a.siteId || "global"),
                  label: String(a.label || "Home").slice(0, 60),
                  name: String(a.name || "").slice(0, 120),
                  phone: String(a.phone || "").slice(0, 40),
                  line1: String(a.line1 || a.street || "").slice(0, 240),
                  street: String(a.street || a.line1 || "").slice(0, 240),
                  city: String(a.city || "").slice(0, 100),
                  state: String(a.state || "").slice(0, 100),
                  pincode: String(a.pincode).slice(0, 20),
                  country: String(a.country || "India").slice(0, 80),
                  isDefault: Boolean(a.isDefault),
                },
              },
              { upsert: true }
            );
            addrCount += 1;
          }
        }
        counts.customerAddresses = addrCount;
        migratedKeys.push(key);
        continue;
      }

      if (key === "marqwon_store_active_delivery_location" && parsed && typeof parsed === "object") {
        if (parsed.pincode) {
          const addressId = `loc_${ownerKey.replace(/[^a-zA-Z0-9_]/g, "_")}_global`;
          await CustomerAddress.updateOne(
            { addressId },
            {
              $set: {
                addressId,
                ownerKey,
                user: user ? user._id : null,
                siteClientId: "global",
                label: String(parsed.label || "Delivery Location").slice(0, 60),
                city: String(parsed.city || "").slice(0, 100),
                state: String(parsed.state || "").slice(0, 100),
                pincode: String(parsed.pincode).slice(0, 20),
                isActiveLocation: true,
              },
            },
            { upsert: true }
          );
          counts.activeLocation = 1;
        }
        migratedKeys.push(key);
        continue;
      }

      if (key === "marqwon_store_customer_accounts" && Array.isArray(parsed)) {
        let custCount = 0;
        for (const c of parsed) {
          if (!c || !c.email) continue;
          const email = String(c.email).toLowerCase().trim();
          const customerId = String(c.id || `cust_${email.replace(/[^a-z0-9]/g, "_")}`);
          await Customer.updateOne(
            { customerId },
            {
              $setOnInsert: {
                customerId,
                siteClientId: String(c.siteId || "global"),
                name: String(c.name || "Store Customer"),
                email,
                phone: String(c.phone || ""),
                company: String(c.company || ""),
                tier: String(c.tier || "Store Member"),
                initials: String(c.initials || "CU"),
                joinedDate: String(c.joinedDate || ""),
              },
            },
            { upsert: true }
          );
          custCount += 1;
        }
        counts.customers = custCount;
        migratedKeys.push(key);
        continue;
      }

      // D. Restricted platform / admin collections (strictly RBAC protected)
      if (key === "cms_super_admin_settings" || key === "cms_platform_lockdown" || key === "cms_site_availability_status") {
        if (!user || user.role !== "super_admin") {
          skippedKeys.push({ key, reason: "requires_super_admin" });
          continue;
        }
        const doc =
          (await PlatformSetting.findOne({ key: "global" })) ||
          (await PlatformSetting.create({ key: "global" }));
        if (key === "cms_super_admin_settings" && parsed && typeof parsed === "object") {
          doc.general = { ...(doc.general || {}), ...(parsed.general || {}) };
          doc.superAdmin = { ...(doc.superAdmin || {}), ...(parsed.superAdmin || {}) };
          doc.theme = { ...(doc.theme || {}), ...(parsed.theme || {}) };
          doc.security = { ...(doc.security || {}), ...(parsed.security || {}) };
          doc.markModified("general");
          doc.markModified("superAdmin");
          doc.markModified("theme");
          doc.markModified("security");
        } else if (key === "cms_platform_lockdown") {
          doc.platformLockdown = parsed === true || parsed === "true";
        } else if (key === "cms_site_availability_status" && parsed && typeof parsed === "object") {
          doc.siteAvailability = { ...(doc.siteAvailability || {}), ...parsed };
          doc.markModified("siteAvailability");
        }
        doc.updatedBy = user._id;
        await doc.save();
        counts.platformSettings = (counts.platformSettings || 0) + 1;
        migratedKeys.push(key);
        continue;
      }

      if (key === "cms_payment_gateway_credentials") {
        if (!isAdmin) {
          skippedKeys.push({ key, reason: "requires_admin" });
          continue;
        }
        if (parsed && typeof parsed === "object") {
          const existing =
            (await PaymentSetting.findOne({ scope: "global" }).select("+secretKeyEncrypted +webhookSecretEncrypted")) ||
            new PaymentSetting({ scope: "global" });
          existing.provider = ["stripe", "razorpay", "cashfree", "custom"].includes(parsed.provider) ? parsed.provider : "stripe";
          existing.environment = ["test", "live"].includes(parsed.environment) ? parsed.environment : "live";
          existing.publishableKey = String(parsed.publishableKey || "");
          existing.enabled = parsed.enabled !== false;
          existing.captureMode = ["automatic", "manual"].includes(parsed.captureMode) ? parsed.captureMode : "automatic";
          if (parsed.secretKey && !String(parsed.secretKey).includes("••••")) {
            existing.secretKeyEncrypted = String(parsed.secretKey);
          }
          if (parsed.webhookSecret && !String(parsed.webhookSecret).includes("••••")) {
            existing.webhookSecretEncrypted = String(parsed.webhookSecret);
          }
          existing.updatedBy = user._id;
          await existing.save();
          counts.paymentSettings = 1;
        }
        migratedKeys.push(key);
        continue;
      }

      if (key === "marqwon_cms_products_registry" && Array.isArray(parsed)) {
        if (!isAdmin) {
          skippedKeys.push({ key, reason: "requires_admin" });
          continue;
        }
        let invCount = 0;
        for (const p of parsed) {
          if (!p || !p.id || !p.websiteId) continue;
          const exists = await Inventory.exists({ externalId: String(p.id) });
          if (!exists) {
            await Inventory.create({
              externalId: String(p.id),
              sku: String(p.sku || p.id),
              name: String(p.name || "Product"),
              category: String(p.category || "General"),
              websiteId: String(p.websiteId),
              websiteName: String(p.websiteName || ""),
              owner: user._id,
              price: Math.max(0, Number(p.price) || 0),
              currency: String(p.currency || "INR"),
              stock: Math.max(0, Number(p.stock) || 0),
              minStock: Math.max(0, Number(p.minStock) || 5),
              image: String(p.image || ""),
              description: String(p.description || ""),
              lastRestocked: String(p.lastRestocked || ""),
            });
            invCount += 1;
          }
        }
        counts.inventory = invCount;
        migratedKeys.push(key);
        continue;
      }

      if (key === "marqwon_cms_websites_registry" && Array.isArray(parsed)) {
        if (!isAdmin) {
          skippedKeys.push({ key, reason: "requires_admin" });
          continue;
        }
        let siteRegCount = 0;
        for (const w of parsed) {
          if (!w || !w.id || !w.domain) continue;
          const exists = await CMSWebsite.exists({ $or: [{ externalId: String(w.id) }, { domain: String(w.domain).toLowerCase() }] });
          if (!exists) {
            await CMSWebsite.create({
              externalId: String(w.id),
              avatarLetter: String(w.avatarLetter || w.name?.[0] || "W"),
              avatarBg: String(w.avatarBg || ""),
              name: String(w.name || "Website"),
              domain: String(w.domain).toLowerCase(),
              websiteType: ["ecommerce", "restaurant_cafe", "other"].includes(w.websiteType) ? w.websiteType : "ecommerce",
              cmsPlatform: String(w.cmsPlatform || "custom"),
              assignedCustomerName: String(w.assignedCustomerName || ""),
              connectionStatus: String(w.connectionStatus || "connected"),
              ordersCount: Number(w.ordersCount || 0),
              enquiriesCount: Number(w.enquiriesCount || 0),
              syncSuccessRate: Number(w.syncSuccessRate || 99),
              description: String(w.description || ""),
              isOperational: w.isOperational !== false,
            });
            siteRegCount += 1;
          }
        }
        counts.cmsWebsites = siteRegCount;
        migratedKeys.push(key);
        continue;
      }

      if (key === "marqwon_cms_orders_registry" && Array.isArray(parsed)) {
        if (!isAdmin) {
          skippedKeys.push({ key, reason: "requires_admin" });
          continue;
        }
        let ordCount = 0;
        for (const o of parsed) {
          if (!o || (!o.id && !o.orderId)) continue;
          const orderId = String(o.orderId || o.id);
          const exists = await CMSOrder.exists({ orderId });
          if (!exists) {
            await CMSOrder.create({
              orderId,
              websiteExternalId: String(o.websiteId || ""),
              websiteName: String(o.websiteName || ""),
              customerName: String(o.customerName || "Customer"),
              customerEmail: String(o.customerEmail || ""),
              customerPhone: String(o.customerPhone || ""),
              totalAmount: Number(o.totalAmount || o.total || 0),
              currency: String(o.currency || "INR"),
              paymentMethod: String(o.paymentMethod || "Online"),
              paymentStatus: ["paid", "pending", "failed", "refunded"].includes(o.paymentStatus) ? o.paymentStatus : "paid",
              fulfillmentStatus: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"].includes(o.fulfillmentStatus || o.status)
                ? (o.fulfillmentStatus || o.status)
                : "processing",
              items: Array.isArray(o.items) ? o.items : [],
              deliveryAddress: String(o.deliveryAddress || ""),
            });
            ordCount += 1;
          }
        }
        counts.cmsOrders = ordCount;
        migratedKeys.push(key);
        continue;
      }

      if (key === "marqwon_cms_enquiries_registry" && Array.isArray(parsed)) {
        let enqCount = 0;
        for (const e of parsed) {
          if (!e || !e.id) continue;
          const exists = await Enquiry.exists({ enquiryId: String(e.id) });
          if (!exists) {
            await Enquiry.create({
              enquiryId: String(e.id),
              referenceId: String(e.referenceId || `ENQ-${Math.floor(1000 + Math.random() * 9000)}`),
              firstName: String(e.firstName || "").slice(0, 60),
              lastName: String(e.lastName || "").slice(0, 60),
              customerName: String(e.customerName || "Website Visitor").slice(0, 100),
              customerEmail: String(e.customerEmail || "inquiry@client.com").slice(0, 140),
              customerPhone: String(e.customerPhone || "N/A").slice(0, 30),
              businessName: String(e.businessName || "").slice(0, 120),
              subject: String(e.subject || "Website & Solutions Inquiry").slice(0, 160),
              message: String(e.message || "").slice(0, 3000),
              type: String(e.type || "general_contact").slice(0, 50),
              status: String(e.status || "New").slice(0, 40),
              adminNotes: String(e.adminNotes || "").slice(0, 1000),
            });
            enqCount += 1;
          }
        }
        counts.enquiries = enqCount;
        migratedKeys.push(key);
        continue;
      }

      if (key === "cms_platform_feedback" && Array.isArray(parsed)) {
        let fbCount = 0;
        for (const f of parsed) {
          if (!f || !f.id) continue;
          const exists = await Feedback.exists({ feedbackId: String(f.id) });
          if (!exists) {
            await Feedback.create({
              feedbackId: String(f.id),
              userName: String(f.userName || "Anonymous").slice(0, 80),
              userEmail: String(f.userEmail || "").slice(0, 120),
              category: String(f.category || "General").slice(0, 60),
              rating: Math.min(5, Math.max(1, Number(f.rating) || 5)),
              title: String(f.title || "User Feedback").slice(0, 140),
              message: String(f.message || "").slice(0, 2000),
              status: ["pending", "in_review", "resolved"].includes(f.status) ? f.status : "pending",
              adminNotes: String(f.adminNotes || ""),
              deviceInfo: String(f.deviceInfo || "Web Browser"),
            });
            fbCount += 1;
          }
        }
        counts.feedbacks = fbCount;
        migratedKeys.push(key);
        continue;
      }

      if (key === "cms_developer_tickets_store_v1" && Array.isArray(parsed)) {
        if (!user) {
          skippedKeys.push({ key, reason: "requires_auth" });
          continue;
        }
        let tkCount = 0;
        for (const t of parsed) {
          if (!t || !t.id) continue;
          const exists = await Ticket.exists({ ticketId: String(t.id) });
          if (!exists) {
            await Ticket.create({
              ticketId: String(t.id),
              fromName: String(t.fromName || user.name || "Reporter"),
              issue: String(t.issue || "Issue"),
              description: String(t.description || t.issue || "Migrated ticket"),
              severity: ["low", "medium", "high", "critical"].includes(t.severity) ? t.severity : "medium",
              status: ["open", "in_progress", "resolved", "closed"].includes(t.status) ? t.status : "open",
              category: String(t.category || "Operations"),
              resolutionNotes: String(t.resolutionNotes || ""),
              history: Array.isArray(t.history) ? t.history : [],
            });
            tkCount += 1;
          }
        }
        counts.tickets = tkCount;
        migratedKeys.push(key);
        continue;
      }

      if (key === "marqwon_referral_rewards_state" && parsed && typeof parsed === "object") {
        if (!isAdmin) {
          skippedKeys.push({ key, reason: "requires_admin" });
          continue;
        }
        const exists = await ReferralProgram.findOne({ key: "global" });
        if (!exists) {
          await ReferralProgram.create({
            key: "global",
            balance: Number(parsed.balance || 0),
            points: Number(parsed.points || 0),
            referralPrefix: String(parsed.referralPrefix || "ZS-"),
            referralHandle: String(parsed.referralHandle || "YOGI"),
            discountEnabled: parsed.discountEnabled !== false,
            discountType: parsed.discountType === "fixed" ? "fixed" : "percent",
            discountValue: Number(parsed.discountValue ?? 15),
            minOrderAmount: Number(parsed.minOrderAmount || 0),
            maxDiscountAmount: Number(parsed.maxDiscountAmount || 2000),
            referrerRewardPoints: Number(parsed.referrerRewardPoints || 25),
            referrerRewardCash: Number(parsed.referrerRewardCash || 25),
            customCoupons: Array.isArray(parsed.customCoupons) ? parsed.customCoupons : [],
            generatedReferrals: Array.isArray(parsed.generatedReferrals) ? parsed.generatedReferrals : [],
            history: Array.isArray(parsed.history) ? parsed.history : [],
          });
        }
        counts.referrals = 1;
        migratedKeys.push(key);
        continue;
      }

      if (key === "websites_prompts_account_session" && user && parsed && typeof parsed === "object") {
        const pref =
          (await UserPreference.findOne({ user: user._id })) ||
          (await UserPreference.create({ user: user._id }));
        pref.ui = { ...(pref.ui || {}), accountPersona: parsed };
        pref.markModified("ui");
        await pref.save();
        counts.accountProfile = 1;
        migratedKeys.push(key);
        continue;
      }

      // E. Everything else authenticated goes via existing idempotent syncService
      if (user) {
        if (key === "sites_clone_recent_sites" && Array.isArray(parsed)) {
          syncBatch.push({ op: "sites", key, recent: { upserts: parsed, order: parsed.map((s) => s.id) } });
        } else if (key === "sites_clone_trash_sites" && Array.isArray(parsed)) {
          syncBatch.push({ op: "sites", key, trash: { upserts: parsed } });
        } else {
          syncBatch.push({ op: "set", key, value: valueStr });
        }
      } else {
        skippedKeys.push({ key, reason: "requires_auth" });
      }
    } catch (err) {
      failedKeys.push({ key, error: err.message });
    }
  }

  if (user && syncBatch.length > 0) {
    const syncRes = await applyChanges(user._id, syncBatch);
    counts.syncedItems = syncRes.applied || 0;
    const errorSet = new Set((syncRes.errors || []).map((e) => e.key));
    for (const item of syncBatch) {
      if (errorSet.has(item.key)) {
        const err = syncRes.errors.find((e) => e.key === item.key);
        failedKeys.push({ key: item.key, error: err?.message || "Sync failed" });
      } else {
        migratedKeys.push(item.key);
      }
    }
  }

  res.json({
    success: failedKeys.length === 0,
    verified: failedKeys.length === 0,
    migratedKeys,
    skippedKeys,
    failedKeys,
    counts,
  });
});

// GET /api/migrate/status
const getMigrationStatus = asyncHandler(async (req, res) => {
  const bootstrapData = req.user ? await buildBootstrap(req.user._id) : { items: {} };
  res.json({
    success: true,
    authenticated: Boolean(req.user),
    serverKeyCount: Object.keys(bootstrapData.items || {}).length,
  });
});

module.exports = { migrateBrowserStorage, getMigrationStatus };

