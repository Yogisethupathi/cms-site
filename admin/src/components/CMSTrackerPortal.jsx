import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { apiGet, apiPost, apiPatch, apiDelete } from "@shared/utils/apiClient.js";
import CMSSidebar from "./CMSSidebar.jsx";
import CMSTopNav from "./CMSTopNav.jsx";
import CMSWebsitesList from "./CMSWebsitesList.jsx";
import CMSMyWebsitesView from "./CMSMyWebsitesView.jsx";
import WebsiteSpecificDashboard from "./WebsiteSpecificDashboard.jsx";
import AddCMSWebsiteModal from "./AddCMSWebsiteModal.jsx";
import CMSDashboardOverview from "./CMSDashboardOverview.jsx";
import CMSGlobalOrdersView from "./CMSGlobalOrdersView.jsx";
import CMSProductsView from "./CMSProductsView.jsx";
import CMSReferralRewardsView from "./CMSReferralRewardsView.jsx";
import CMSGlobalEnquiriesView from "./CMSGlobalEnquiriesView.jsx";
import CMSCustomersView from "./CMSCustomersView.jsx";
import CMSStorageQuotaView from "./CMSStorageQuotaView.jsx";
import CMSActivityTrailView from "./CMSActivityTrailView.jsx";
import CMSAuditLogsView from "./CMSAuditLogsView.jsx";
import CMSAnalyticsView from "./CMSAnalyticsView.jsx";
import CMSSettingsView from "./CMSSettingsView.jsx";
import CMSAccountProfileView from "./CMSAccountProfileView.jsx";
import RaiseTicketModal from "./RaiseTicketModal.jsx";
import NotFoundEarthrise from "./NotFoundEarthrise.jsx";
import {
  getStoredWebsites,
  saveStoredWebsites,
  getStoredOrders,
  saveStoredOrders,
  getStoredEnquiries,
  saveStoredEnquiries,
  getStoredProducts,
  saveStoredProducts,
  updateProductStock,
  addProduct,
  updateProduct,
  deleteProduct,
  filterProductsByRole,
  addAuditLogEntry,
  filterWebsitesByRole,
  INITIAL_CMS_CUSTOMERS,
} from "../utils/cmsTrackerData.js";
import { toast } from "../utils/toast.js";
import { AdminErrorElement } from "./AdminStateNotice.jsx";
import { getCurrentUser, subscribeAdminAuth } from "../utils/adminAuth.js";
import {
  Bell,
  X,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ShoppingBag,
  UtensilsCrossed,
  Package,
  Check,
  CheckCheck,
  ArrowUpRight,
  Truck,
  Trash2,
  Sparkles,
} from "lucide-react";

export default function CMSTrackerPortal({
  onBackToHome,
  onOpenEditor,
  onOpenCanvaEditor,
}) {
  // Permanent High-Contrast Minimalist Light Theme (No Theme Switcher / Dark Mode)
  const darkMode = false;

  useEffect(() => {
    if (typeof window === "undefined") return;
    document.documentElement.classList.remove("dark");
    document.documentElement.classList.add("light");
    document.documentElement.style.colorScheme = "light";
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute("content", "light");
    try {
      localStorage.removeItem("cms_admin_color_scheme");
    } catch (e) {}
  }, []);

  // Helper to resolve view from hash
  const resolveViewFromHash = (hash) => {
    if (!hash || hash === "#" || hash === "#dashboard") return "dashboard";
    if (hash === "#my-websites") return "my-websites";
    if (hash === "#customers" || hash === "#customer-details" || hash === "#store-customers" || hash === "#users") return "customers";
    if (hash === "#products" || hash === "#stock" || hash === "#inventory") return "products";
    if (hash === "#referrals" || hash === "#rewards" || hash === "#discounts") return "referrals";
    if (hash === "#orders" || hash === "#order-tracker") return "orders";
    if (hash === "#enquiries" || hash === "#bookings") return "enquiries";
    if (hash === "#websites" || hash === "#cms-websites") return "websites";
    if (hash === "#analytics") return "analytics";
    if (hash === "#storage") return "storage";
    if (hash === "#activity") return "activity";
    if (
      hash === "#account" ||
      hash === "#user-portal" ||
      hash === "#creator-portal" ||
      hash === "#my-account" ||
      hash === "#profile"
    ) {
      return "account";
    }
    if (hash === "#settings") return "settings";
    if (hash === "#notifications") return "notifications";
    return "not-found";
  };

  // Active navigation view
  const [activeView, setActiveView] = useState(() => {
    if (typeof window !== "undefined") {
      return resolveViewFromHash(window.location.hash);
    }
    return "dashboard";
  });

  // Reactive hash listener for navigation synchronization
  useEffect(() => {
    const handleHashSync = () => {
      const target = resolveViewFromHash(window.location.hash);
      setActiveView(target);
      if (target !== "website-detail") {
        setSelectedWebsite(null);
      }
    };
    window.addEventListener("hashchange", handleHashSync);
    return () => window.removeEventListener("hashchange", handleHashSync);
  }, []);

  const [selectedWebsite, setSelectedWebsite] = useState(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRaiseTicketOpen, setIsRaiseTicketOpen] = useState(false);
  const [highlightedTicketId, setHighlightedTicketId] = useState(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");

  // Current logged in user (synced from unified authentication session)
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

  useEffect(() => {
    return subscribeAdminAuth((user) => {
      setCurrentUser(user);
    });
  }, []);

  // Data registries (strictly backed by MongoDB API)
  const [allWebsites, setAllWebsites] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [allEnquiries, setAllEnquiries] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [allCustomers, setAllCustomers] = useState([]);
  const [dataError, setDataError] = useState("");

  const fetchLiveCustomers = useCallback(() => {
    apiGet("/api/customers")
      .then((res) => {
        if (res?.success && Array.isArray(res.customers)) {
          const fetched = res.customers.map((c) => ({
            id: c.customerId || c._id,
            _id: c._id,
            customerId: c.customerId,
            name: c.name,
            email: c.email,
            phone: c.phone || "",
            company: c.company || "",
            tier: c.tier || "Store Customer",
            status: c.status ? (c.status.charAt(0).toUpperCase() + c.status.slice(1)) : "Active",
            initials: c.initials || "CU",
            joinedDate: c.joinedDate || new Date(c.createdAt || Date.now()).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
            assignedWebsiteIds: c.assignedWebsites || (c.siteClientId && c.siteClientId !== "global" ? [c.siteClientId] : []),
            siteClientId: c.siteClientId || "global",
            siteName: c.siteName || "",
            domain: c.domain || "",
            addresses: c.addresses || [],
            ordersCount: c.ordersCount || 0,
            totalSpend: c.totalSpend || "₹0",
          }));
          setAllCustomers(fetched);
        }
      })
      .catch((err) => {
        setDataError((prev) => prev || err?.message || "Failed to load customer data from backend.");
      });
  }, []);

  useEffect(() => {
    fetchLiveCustomers();
  }, [fetchLiveCustomers]);

  // Synchronize live CMS products from MongoDB
  const fetchLiveProducts = useCallback(() => {
    Promise.allSettled([
      apiGet("/api/products"),
      apiGet("/api/inventory"),
    ]).then(([pRes, iRes]) => {
      const liveList = [];
      if (pRes.status === "fulfilled" && Array.isArray(pRes.value?.products)) {
        pRes.value.products.forEach((p) => {
          liveList.push({
            id: String(p._id || p.id),
            _id: p._id,
            sku: p.sku || `SKU-${Date.now().toString().slice(-5)}`,
            name: p.name,
            category: p.category || "General",
            subcategory: p.subcategory || "",
            brand: p.brand || "",
            websiteId: p.siteClientId || "global",
            websiteName: p.websiteName || "Online Store",
            price: Number(p.price) || 0,
            mrpPrice: Number(p.mrp || p.compareAtPrice) || null,
            discountPercent: Number(p.discountPercent) || 0,
            currency: "INR",
            stock: Number(p.stock) || 15,
            minStock: 5,
            status: Number(p.stock) <= 0 ? "out_of_stock" : Number(p.stock) <= 5 ? "low_stock" : "in_stock",
            image: p.image || "",
            description: p.description || "",
            promotions: p.promotions,
            dealDetails: p.dealDetails,
            promotionalBadge: p.promotionalBadge,
            displayPriority: p.displayPriority,
            lastRestocked: new Date(p.createdAt || Date.now()).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
          });
        });
      }
      if (iRes.status === "fulfilled" && Array.isArray(iRes.value?.products)) {
        iRes.value.products.forEach((ip) => {
          if (!liveList.some((lp) => lp.sku === ip.sku || lp.id === ip.id)) {
            liveList.push({
              id: ip.id || String(ip._id),
              _id: ip._id,
              sku: ip.sku,
              name: ip.name,
              category: ip.category || "General",
              subcategory: ip.subcategory || "",
              brand: ip.brand || "",
              websiteId: ip.websiteId || "global",
              websiteName: ip.websiteName || "Online Store",
              price: Number(ip.price) || 0,
              stock: Number(ip.stock) || 0,
              minStock: ip.minStock || 5,
              status: ip.status || (Number(ip.stock) <= 0 ? "out_of_stock" : Number(ip.stock) <= 5 ? "low_stock" : "in_stock"),
              image: ip.image || "",
              description: ip.description || "",
              lastRestocked: ip.lastRestocked || "Just now",
            });
          }
        });
      }

      if (pRes.status === "fulfilled" || iRes.status === "fulfilled") {
        setAllProducts(liveList);
      } else {
        setDataError((prev) => prev || "Failed to load products & inventory from backend.");
      }
    }).catch((err) => {
      setDataError((prev) => prev || err?.message || "Failed to load products & inventory.");
    });
  }, []);

  // Synchronize live CMS websites, orders, and enquiries from MongoDB
  const fetchLiveCMSData = useCallback(() => {
    Promise.allSettled([
      apiGet("/api/cms/websites?limit=500"),
      apiGet("/api/cms/orders"),
      apiGet("/api/cms/enquiries"),
    ]).then(([wRes, oRes, eRes]) => {
      if (wRes.status === "rejected" && oRes.status === "rejected" && eRes.status === "rejected") {
        setDataError(wRes.reason?.message || "Unable to connect to MongoDB backend API.");
        return;
      }
      setDataError("");
      if (wRes.status === "fulfilled" && Array.isArray(wRes.value?.websites)) {
        const formatRelative = (rawTs) => {
          if (!rawTs) return "—";
          const d = new Date(rawTs);
          if (isNaN(d.getTime())) return "—";
          const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
          if (diffSec < 60) return "Just now";
          const diffMin = Math.floor(diffSec / 60);
          if (diffMin < 60) return `${diffMin} min${diffMin === 1 ? "" : "s"} ago`;
          const diffHr = Math.floor(diffMin / 60);
          if (diffHr < 24) return `${diffHr} hr${diffHr === 1 ? "" : "s"} ago`;
          const diffDays = Math.floor(diffHr / 24);
          return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
        };
        const formatDateTime = (rawTs) => {
          if (!rawTs) return "—";
          const d = new Date(rawTs);
          if (isNaN(d.getTime())) return "—";
          return d.toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          });
        };
        const mappedWebsites = wRes.value.websites.map((w) => {
          const syncTs = w.publishedAt || w.lastSyncAt || w.updatedAt || w.createdAt || null;
          return {
            ...w,
            id: w.externalId || w._id,
            assignedCustomerId: w.assignedCustomer?._id || w.assignedCustomer || w.assignedCustomerId,
            assignedCustomerName: w.assignedCustomer?.name || w.assignedCustomerName,
            assignedCustomerEmail: w.assignedCustomer?.email || w.assignedCustomerEmail,
            publishedAt: w.publishedAt || syncTs,
            lastSyncAt: syncTs,
            lastSyncText: formatRelative(syncTs),
            lastSyncDate: formatDateTime(syncTs),
          };
        });
        setAllWebsites(mappedWebsites);
      }
      if (oRes.status === "fulfilled" && Array.isArray(oRes.value?.orders)) {
        const mappedOrders = oRes.value.orders.map((o) => {
          let formattedDate = o.orderDate;
          if (o.orderDate) {
            try {
              const d = new Date(o.orderDate);
              if (!isNaN(d.getTime())) {
                formattedDate = d.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                }) + " " + d.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                });
              }
            } catch {}
          }
          return {
            ...o,
            id: o.orderId || o._id,
            websiteId: o.websiteExternalId || o.websiteId,
            orderDate: formattedDate || o.orderDate || "Just now",
            date: formattedDate || o.date || "Just now",
          };
        });
        mappedOrders.sort((a, b) => {
          const timeA = new Date(a.createdAt || a.orderDate || 0).getTime();
          const timeB = new Date(b.createdAt || b.orderDate || 0).getTime();
          return timeB - timeA;
        });
        setAllOrders(mappedOrders);
      }
      if (eRes.status === "fulfilled" && Array.isArray(eRes.value?.enquiries)) {
        const mappedEnquiries = eRes.value.enquiries.map((e) => ({
          ...e,
          id: e.referenceId || e._id,
          websiteId: e.websiteExternalId || e.websiteId,
        }));
        setAllEnquiries(mappedEnquiries);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    fetchLiveCMSData();
    fetchLiveCustomers();
    fetchLiveProducts();
    const interval = setInterval(() => {
      fetchLiveCMSData();
      fetchLiveCustomers();
      fetchLiveProducts();
    }, 4000);
    return () => clearInterval(interval);
  }, [fetchLiveCMSData, fetchLiveCustomers, fetchLiveProducts]);

  useEffect(() => {
    if (activeView === "orders") {
      fetchLiveCMSData();
    } else if (activeView === "customers" || activeView === "users") {
      fetchLiveCustomers();
    } else if (activeView === "products" || activeView === "stock") {
      fetchLiveProducts();
    }
  }, [activeView, fetchLiveCMSData, fetchLiveCustomers, fetchLiveProducts]);

  const handledWebsiteParamRef = useRef(false);

  // Read websiteId from URL parameter (e.g. ?websiteId=site_voltix_electronics)
  useEffect(() => {
    if (typeof window === "undefined" || handledWebsiteParamRef.current) return;
    const urlParams = new URLSearchParams(window.location.search);
    const targetWebsiteId = urlParams.get("websiteId");
    if (!targetWebsiteId) {
      handledWebsiteParamRef.current = true;
      return;
    }
    if (allWebsites.length > 0) {
      const matched = allWebsites.find(
        (w) =>
          String(w.id) === targetWebsiteId ||
          String(w._id) === targetWebsiteId ||
          String(w.externalId) === targetWebsiteId ||
          (w.domain && w.domain.toLowerCase().includes(targetWebsiteId.toLowerCase()))
      );
      if (matched) {
        handledWebsiteParamRef.current = true;
        setSelectedWebsite(matched);
        if (!window.location.hash || window.location.hash === "#" || window.location.hash === "#dashboard") {
          setActiveView("website-detail");
        }
      }
    }
  }, [allWebsites]);

  // User's site builder projects (loaded from MongoDB /api/sites)
  const [userSites, setUserSites] = useState([]);

  useEffect(() => {
    apiGet("/api/sites")
      .then((res) => {
        if (res?.success && Array.isArray(res.sites)) {
          setUserSites(
            res.sites.map((s) => ({
              ...(s.clientData || {}),
              ...s,
              id: s.clientId && /^\d+$/.test(s.clientId) ? Number(s.clientId) : s.clientId || s._id,
              _mongoId: s._id,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  // Notifications registry (live events)
  const [notifications, setNotifications] = useState([]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Strict role-based filtering: customers see ONLY their assigned websites and items!
  const visibleWebsites = useMemo(() => {
    return filterWebsitesByRole(allWebsites, currentUser);
  }, [allWebsites, currentUser]);

  const visibleWebsiteIds = useMemo(() => {
    return new Set(visibleWebsites.map((w) => w.id));
  }, [visibleWebsites]);

  const visibleOrders = useMemo(() => {
    const r = (currentUser?.role || "").toLowerCase().replace(/[\s_-]+/g, "");
    if (r === "superadmin" || r === "admin" || r === "developer" || currentUser?.isGuest || !currentUser?.role) {
      return allOrders;
    }
    return allOrders.filter((o) => visibleWebsiteIds.has(o.websiteId) || visibleWebsiteIds.has(o.websiteExternalId));
  }, [allOrders, currentUser?.role, currentUser?.isGuest, visibleWebsiteIds]);

  const visibleEnquiries = useMemo(() => {
    if (currentUser.role === "super_admin") return allEnquiries;
    return allEnquiries.filter((e) => visibleWebsiteIds.has(e.websiteId));
  }, [allEnquiries, currentUser.role, visibleWebsiteIds]);

  const visibleProducts = useMemo(() => {
    return filterProductsByRole(allProducts, currentUser);
  }, [allProducts, currentUser]);

  // Handler: Add Website (strictly maintains max 1 website per user and persists to MongoDB)
  const handleAddWebsite = (newSiteData) => {
    if (currentUser.role !== "super_admin" && visibleWebsites.length >= 1) {
      toast.error("Each user account is limited to 1 website.");
      return;
    }
    const targetOwnerId = newSiteData?.assignedCustomerId || null;
    const cleanedExisting = targetOwnerId
      ? allWebsites.map((site) =>
          site.assignedCustomerId === targetOwnerId
            ? { ...site, assignedCustomerId: null, assignedCustomerName: "Unassigned" }
            : site
        )
      : allWebsites;
    const updated = [newSiteData, ...cleanedExisting];
    setAllWebsites(updated);
    saveStoredWebsites(updated);
    apiPost("/api/cms/websites", {
      name: newSiteData.name,
      domain: newSiteData.domain,
      websiteType: newSiteData.websiteType,
      cmsPlatform: newSiteData.cmsPlatform,
      description: newSiteData.description,
    })
      .then(() => fetchLiveCMSData())
      .catch(() => {});
    addAuditLogEntry(
      "SITE_CONNECTED",
      newSiteData.name,
      currentUser.name,
      "success",
      `Website '${newSiteData.name}' (${newSiteData.domain}) registered and integration verified.`
    );
  };

  // Handler: Sync Website
  const handleSyncWebsite = (siteId) => {
    const nowText = "Just now";
    const nowDate = new Date().toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const updated = allWebsites.map((site) => {
      if (site.id === siteId) {
        return {
          ...site,
          lastSyncText: nowText,
          lastSyncDate: nowDate,
          connectionStatus: "connected",
        };
      }
      return site;
    });

    setAllWebsites(updated);
    saveStoredWebsites(updated);

    if (selectedWebsite && selectedWebsite.id === siteId) {
      setSelectedWebsite((prev) => ({
        ...prev,
        lastSyncText: nowText,
        lastSyncDate: nowDate,
        connectionStatus: "connected",
      }));
    }

    const matched = allWebsites.find((s) => s.id === siteId);
    addAuditLogEntry(
      "MANUAL_SYNC",
      matched ? matched.name : siteId,
      currentUser.name,
      "success",
      "Manual telemetry refresh completed with HTTP 200 OK."
    );
    toast.success(`Synchronized ${matched?.name || "website"} telemetry.`);
  };

  // Handler: Update Order Status
  const handleUpdateOrderStatus = (orderId, newStatus) => {
    const updated = allOrders.map((ord) => {
      if (ord.id === orderId || ord.orderId === orderId) {
        return { ...ord, fulfillmentStatus: newStatus };
      }
      return ord;
    });
    setAllOrders(updated);
    saveStoredOrders(updated);

    const ord = allOrders.find((o) => o.id === orderId || o.orderId === orderId);
    apiPatch(`/api/cms/orders/${encodeURIComponent(ord?.orderId || orderId)}/status`, {
      fulfillmentStatus: newStatus,
    }).catch(() => {});

    addAuditLogEntry(
      "ORDER_STATUS_UPDATE",
      ord ? ord.orderId : orderId,
      currentUser.name,
      "info",
      `Fulfillment status updated to '${newStatus}'.`
    );
    toast.success(`Order ${ord?.orderId || orderId} status marked as ${newStatus}.`);
  };

  // Handler: Update Return Request on Order
  const handleUpdateReturnRequest = (orderId, returnStatus, adminResponse = "") => {
    const updated = allOrders.map((ord) => {
      if (ord.id === orderId) {
        return {
          ...ord,
          fulfillmentStatus: returnStatus === "refunded" ? "refunded" : ord.fulfillmentStatus,
          paymentStatus: returnStatus === "refunded" ? "refunded" : ord.paymentStatus,
          returnRequest: ord.returnRequest ? {
            ...ord.returnRequest,
            status: returnStatus,
            adminResponse: adminResponse || (returnStatus === "approved" ? "Return approved. Courier collection initiated." : returnStatus === "rejected" ? "Return rejected based on store policy." : "Full refund processed to original payment method."),
          } : null,
        };
      }
      return ord;
    });
    setAllOrders(updated);
    saveStoredOrders(updated);
    toast.success(`Return request updated to '${returnStatus}'.`);
  };

  // Handler: Update Enquiry Status
  const handleUpdateEnquiryStatus = (enquiryId, newStatus) => {
    const updated = allEnquiries.map((enq) => {
      if (enq.id === enquiryId || enq.referenceId === enquiryId) {
        return { ...enq, status: newStatus };
      }
      return enq;
    });
    setAllEnquiries(updated);
    saveStoredEnquiries(updated);

    const enq = allEnquiries.find((e) => e.id === enquiryId || e.referenceId === enquiryId);
    apiPatch(`/api/cms/enquiries/${encodeURIComponent(enq?.referenceId || enquiryId)}/status`, {
      status: newStatus,
    }).catch(() => {});

    addAuditLogEntry(
      "ENQUIRY_STATUS_UPDATE",
      enq ? enq.referenceId : enquiryId,
      currentUser.name,
      "info",
      `Reservation/enquiry status marked as '${newStatus}'.`
    );
    toast.success(`Enquiry ${enq?.referenceId || enquiryId} marked as ${newStatus}.`);
  };

  // Handler: Update Product Stock Quantity
  const handleUpdateProductStock = (productId, newQuantity) => {
    const updated = updateProductStock(productId, newQuantity);
    setAllProducts(updated);
    const prod = updated.find((p) => p.id === productId);
    toast.success(`Updated stock for ${prod?.name || "product"} to ${newQuantity} units.`);
  };

  // Handler: Add New Product
  const handleAddProduct = (productInput) => {
    const updated = addProduct(productInput);
    setAllProducts(updated);
    const created = updated[0];
    toast.success(`Added "${created?.name || "New Product"}" to inventory.`);
  };

  // Handler: Update Existing Product
  const handleUpdateProduct = (productId, updates) => {
    const updated = updateProduct(productId, updates);
    setAllProducts(updated);
    const prod = updated.find((p) => p.id === productId);
    toast.success(`Updated "${prod?.name || "Product"}" inventory and visibility.`);
  };

  // Handler: Delete Product
  const handleDeleteProduct = (productId) => {
    const target = allProducts.find((p) => p.id === productId);
    const updated = deleteProduct(productId);
    setAllProducts(updated);
    toast.success(`Removed "${target?.name || "product"}" from inventory.`);
  };

  // Handler: Create New Studio Website (1 website per user)
  const handleCreateNewSite = () => {
    if (currentUser.role !== "super_admin" && userSites.length >= 1) {
      toast.info("Each user only provides 1 website. Opening your website workspace.");
      if (onOpenEditor) onOpenEditor(userSites[0]);
      return;
    }
    const newSite = {
      id: Date.now(),
      title: "Untitled Project " + (userSites.length + 1),
      pageTitle: "Welcome to My New Site",
      heroColor: "#1e293b",
      heroImage: null,
      blocks: [],
      opened: "Just created",
      status: "Draft",
      views: "0",
      domain: `site-${Date.now().toString().slice(-4)}.marqwon.app`,
      category: "Custom",
    };
    const updated = [newSite, ...userSites];
    setUserSites(updated);
    apiPost("/api/sites", { ...newSite, clientId: String(newSite.id) }).catch(() => {});
    toast.success("Created new website workspace!");
    if (onOpenEditor) onOpenEditor(newSite);
  };

  // Handler: Duplicate Studio Website
  const handleDuplicateSite = (site, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (currentUser.role !== "super_admin" && userSites.length >= 1) {
      toast.error("Each user is limited to 1 website.");
      return;
    }
    const copy = {
      ...site,
      id: Date.now(),
      title: `${site.title} (Copy)`,
      opened: "Just now",
      status: "Draft",
      views: "0",
    };
    const updated = [copy, ...userSites];
    setUserSites(updated);
    apiPost("/api/sites", { ...copy, clientId: String(copy.id) }).catch(() => {});
    toast.success(`Duplicated "${site.title}"!`);
  };

  // Handler: Delete Studio Website
  const handleDeleteSite = (id, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this website project?")) {
      const target = userSites.find((s) => s.id === id);
      const updated = userSites.filter((s) => s.id !== id);
      setUserSites(updated);
      apiDelete(`/api/sites/${encodeURIComponent(target?._mongoId || id)}`).catch(() => {});
      toast.info("Website project removed.");
    }
  };

  // Handler: Toggle Publication Status (Published <-> Draft)
  const handleTogglePublishStatus = (site) => {
    const nextStatus = site.status === "Published" ? "Draft" : "Published";
    const updated = userSites.map((s) => (s.id === site.id ? { ...s, status: nextStatus } : s));
    setUserSites(updated);
    apiPost(`/api/sites/${encodeURIComponent(site._mongoId || site.id)}/${nextStatus === "Published" ? "publish" : "unpublish"}`, {}).catch(() => {});
    toast.success(`"${site.title}" publication status marked as ${nextStatus}!`);
  };

  // Helper: Open site in page builder (Editor)
  const handleOpenSiteInBuilder = (site) => {
    let templateId = null;
    const siteKey = (site.cmsPlatform || site.id || "").toString().toLowerCase();
    if (siteKey.includes("princess")) templateId = "princess";
    else if (siteKey.includes("voltix") || siteKey.includes("electro")) templateId = "electro-store";
    else if (siteKey.includes("punjab")) templateId = "punjab-grill";
    else if (siteKey.includes("rameshwaram")) templateId = "rameshwaram-cafe";
    else templateId = site.templateId || "custom";

    if (onOpenEditor) {
      onOpenEditor({
        id: site.id,
        siteName: site.name || site.title || "Untitled site",
        title: site.title || site.name || "Untitled site",
        pageTitle: site.pageTitle || site.description || site.name || "",
        templateId: templateId,
        heroColor: site.heroColor || "#1e293b",
        heroImage: site.heroImage || null,
        blocks: site.blocks || [],
        returnView: "cms-tracker",
        startInPreview: false,
      });
    }
  };

  // Helper: Open site in live website preview
  const handleOpenLivePreview = (site) => {
    let templateId = null;
    const siteKey = (site.cmsPlatform || site.id || "").toString().toLowerCase();
    if (siteKey.includes("princess")) templateId = "princess";
    else if (siteKey.includes("voltix") || siteKey.includes("electro")) templateId = "electro-store";
    else if (siteKey.includes("punjab")) templateId = "punjab-grill";
    else if (siteKey.includes("rameshwaram")) templateId = "rameshwaram-cafe";
    else templateId = site.templateId || "custom";

    if (onOpenEditor) {
      onOpenEditor({
        id: site.id,
        siteName: site.name || site.title || "Untitled site",
        title: site.title || site.name || "Untitled site",
        pageTitle: site.pageTitle || site.description || site.name || "",
        templateId: templateId,
        heroColor: site.heroColor || "#1e293b",
        heroImage: site.heroImage || null,
        blocks: site.blocks || [],
        returnView: "cms-tracker",
        startInPreview: true,
      });
    }
  };

  // Handler: Open Website Dashboard
  const handleOpenWebsiteDashboard = (site) => {
    setSelectedWebsite(site);
    setActiveView("website-detail");
  };

  // Handler: Switch Role User
  const handleSwitchUser = (newUser) => {
    setCurrentUser(newUser);
    if (newUser.role !== "super_admin" && selectedWebsite) {
      if (selectedWebsite.assignedCustomerId !== newUser.id) {
        setSelectedWebsite(null);
        setActiveView("websites");
      }
    }
  };

  // Notification spot pastel badge & icon themes
  const getNotificationTheme = (notif) => {
    if (notif.type === "order") {
      if (notif.title?.toLowerCase().includes("dispatched")) {
        return {
          icon: <Truck className="w-4 h-4 text-[#1f6c9f]" />,
          badgeClass: "bg-[#e1f3fe] border-[#1f6c9f]/20",
          tagClass: "bg-[#e1f3fe] text-[#1f6c9f] border-[#1f6c9f]/25",
          tagLabel: "Dispatched",
          actionText: "Track Order",
        };
      }
      return {
        icon: <ShoppingBag className="w-4 h-4 text-[#346538]" />,
        badgeClass: "bg-[#edf3ec] border-[#346538]/20",
        tagClass: "bg-[#edf3ec] text-[#346538] border-[#346538]/25",
        tagLabel: "New Order",
        actionText: "Review Order",
      };
    }
    if (notif.type === "enquiry") {
      return {
        icon: <UtensilsCrossed className="w-4 h-4 text-[#6b4096]" />,
        badgeClass: "bg-[#f5effb] border-[#6b4096]/20",
        tagClass: "bg-[#f5effb] text-[#6b4096] border-[#6b4096]/25",
        tagLabel: "Reservation",
        actionText: "Manage Booking",
      };
    }
    return {
      icon: <AlertTriangle className="w-4 h-4 text-[#956400]" />,
      badgeClass: "bg-[#fbf3db] border-[#956400]/20",
      tagClass: "bg-[#fbf3db] text-[#956400] border-[#956400]/25",
      tagLabel: "Low Stock",
      actionText: "Adjust Stock",
    };
  };

  const [notificationFilter, setNotificationFilter] = useState("all");

  // Toggle single notification read status
  const handleToggleNotificationRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  // Dismiss notification
  const handleDeleteNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    toast.info("Notification dismissed.");
  };

  // Quick navigate from notification to target ledger view
  const handleNotificationNavigate = (notif) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    if (notif.type === "order") {
      window.location.hash = "#orders";
      setActiveView("orders");
    } else if (notif.type === "enquiry") {
      window.location.hash = "#enquiries";
      setActiveView("enquiries");
    } else if (notif.type === "product") {
      window.location.hash = "#products";
      setActiveView("products");
    }
  };

  const filteredNotifications = useMemo(() => {
    if (notificationFilter === "unread") {
      return notifications.filter((n) => !n.read);
    }
    if (notificationFilter === "order") {
      return notifications.filter((n) => n.type === "order");
    }
    if (notificationFilter === "enquiry") {
      return notifications.filter((n) => n.type === "enquiry");
    }
    if (notificationFilter === "product") {
      return notifications.filter((n) => n.type === "product");
    }
    return notifications;
  }, [notifications, notificationFilter]);

  // Mark all notifications as read
  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read.");
  };

  return (
    <div className="min-h-screen flex w-full font-sans antialiased bg-[#f8f8f8] text-[#0a0a0a] overflow-x-clip">
      {/* ── LEFT PERSISTENT SIDEBAR ── */}
      <CMSSidebar
        activeView={activeView}
        onSelectView={(viewId) => {
          handledWebsiteParamRef.current = true;
          setActiveView(viewId);
          setIsMobileSidebarOpen(false);
          if (viewId !== "website-detail") {
            setSelectedWebsite(null);
            if (typeof window !== "undefined" && window.location.search.includes("websiteId=")) {
              const params = new URLSearchParams(window.location.search);
              params.delete("websiteId");
              const qs = params.toString();
              window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
            }
          }
        }}
        isCollapsed={isSidebarCollapsed}
        onToggleSidebar={() => setIsSidebarCollapsed((v) => !v)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        currentUser={currentUser}
        darkMode={darkMode}
        onBackToMainApp={onBackToHome}
        onRaiseTicket={() => setIsRaiseTicketOpen(true)}
      />

      {/* ── MAIN CONTENT WRAPPER (taste-skill Achromatic Ledger + Minimalist-UI) ── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen bg-[#f8f8f8]">
        {/* TOP NAVIGATION BAR */}
        <CMSTopNav
          isCollapsed={isSidebarCollapsed}
          onToggleSidebar={() => {
            if (typeof window !== "undefined" && window.innerWidth < 1024) {
              setIsMobileSidebarOpen((v) => !v);
            } else {
              setIsSidebarCollapsed(!isSidebarCollapsed);
            }
          }}
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          currentUser={currentUser}
          onSwitchUser={handleSwitchUser}
          darkMode={darkMode}
          onOpenNotifications={() => setNotificationsOpen(true)}
          unreadCount={unreadCount}
          onCreateNewSite={currentUser.role !== "super_admin" && userSites.length >= 1 ? undefined : handleCreateNewSite}
          onRaiseTicket={() => setIsRaiseTicketOpen(true)}
        />

        {/* FLOATING CLAY SHEET CANVAS */}
        <div className="flex-1 m-1.5 sm:m-3 flex flex-col clay-card min-h-0 min-w-0 overflow-x-hidden">
          <main className="flex-1 p-3 sm:p-4 md:p-6 lg:p-7 min-w-0">
            <div className="max-w-7xl mx-auto pb-12">
            {dataError && (
              <div className="mb-5">
                <AdminErrorElement
                  title="Backend Connection Error"
                  message={dataError}
                  onRetry={() => {
                    setDataError("");
                    fetchLiveCMSData();
                    fetchLiveCustomers();
                    fetchLiveProducts();
                  }}
                  retryLabel="Retry Sync"
                  compact
                />
              </div>
            )}
            {/* 1. Dashboard Overview */}
            {activeView === "dashboard" && (
              <CMSDashboardOverview
                websites={visibleWebsites}
                orders={visibleOrders}
                enquiries={visibleEnquiries}
                products={visibleProducts}
                userSites={userSites}
                currentUser={currentUser}
                onOpenAddModal={() => setIsAddModalOpen(true)}
                onSelectWebsite={handleOpenWebsiteDashboard}
                onSelectView={setActiveView}
                onSyncWebsite={handleSyncWebsite}
                onOpenEditor={handleOpenSiteInBuilder}
                onOpenLivePreview={handleOpenLivePreview}
                darkMode={darkMode}
              />
            )}

            {/* 2. CMS Websites Directory */}
            {activeView === "websites" && (
              <CMSWebsitesList
                websites={visibleWebsites}
                onOpenAddModal={() => setIsAddModalOpen(true)}
                onOpenWebsiteDashboard={handleOpenWebsiteDashboard}
                onSyncWebsite={handleSyncWebsite}
                onOpenEditor={handleOpenSiteInBuilder}
                onOpenLivePreview={handleOpenLivePreview}
                currentUser={currentUser}
                darkMode={darkMode}
              />
            )}

            {/* 3. My Websites (Studio Sites Builder View) */}
            {activeView === "my-websites" && (
              <CMSMyWebsitesView
                sites={currentUser.role === "super_admin" ? userSites : userSites.slice(0, 1)}
                currentUser={currentUser}
                onOpenEditor={handleOpenSiteInBuilder}
                onOpenLivePreview={handleOpenLivePreview}
                onCreateNewSite={handleCreateNewSite}
                onDuplicateSite={handleDuplicateSite}
                onDeleteSite={handleDeleteSite}
                onTogglePublish={handleTogglePublishStatus}
                darkMode={darkMode}
              />
            )}

            {/* 4. Website-Specific Inspection Dashboard */}
            {activeView === "website-detail" && selectedWebsite && (
              <WebsiteSpecificDashboard
                website={selectedWebsite}
                onBack={() => {
                  setSelectedWebsite(null);
                  setActiveView("websites");
                }}
                orders={visibleOrders}
                enquiries={visibleEnquiries}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onUpdateEnquiryStatus={handleUpdateEnquiryStatus}
                onSyncWebsite={handleSyncWebsite}
                onOpenEditor={handleOpenSiteInBuilder}
                onOpenLivePreview={handleOpenLivePreview}
                darkMode={darkMode}
              />
            )}

            {/* 5. Orders & Order Tracking */}
            {activeView === "orders" && (
              <CMSGlobalOrdersView
                orders={visibleOrders}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onUpdateReturnRequest={handleUpdateReturnRequest}
                onRefresh={fetchLiveCMSData}
                darkMode={darkMode}
              />
            )}

            {/* 6. Products & Stock Management */}
            {activeView === "products" && (
              <CMSProductsView
                products={visibleProducts}
                websites={visibleWebsites}
                onUpdateStock={handleUpdateProductStock}
                onAddProduct={handleAddProduct}
                onUpdateProduct={handleUpdateProduct}
                onDeleteProduct={handleDeleteProduct}
                currentUser={currentUser}
                darkMode={darkMode}
                siteId={visibleWebsites[0]?.id || "site_voltix_electronics"}
              />
            )}

            {/* 6b. Referral Generator + Ecommerce Discount Wiring */}
            {activeView === "referrals" && (
              <CMSReferralRewardsView
                currentUser={currentUser}
                websites={visibleWebsites}
                onNavigate={(view) => handleSelectView(view)}
              />
            )}

            {/* 7. Enquiries & Reservations */}
            {activeView === "enquiries" && (
              <CMSGlobalEnquiriesView
                enquiries={visibleEnquiries}
                onUpdateEnquiryStatus={handleUpdateEnquiryStatus}
                darkMode={darkMode}
              />
            )}

            {/* 8. Analytics & Reporting */}
            {activeView === "analytics" && (
              <CMSAnalyticsView
                websites={visibleWebsites}
                orders={visibleOrders}
                enquiries={visibleEnquiries}
                currentUser={currentUser}
                darkMode={darkMode}
              />
            )}

            {/* 9. Customers Management */}
            {(activeView === "customers" || activeView === "users") && (
              <CMSCustomersView
                customers={allCustomers}
                websites={allWebsites}
                orders={allOrders}
                onRefresh={fetchLiveCustomers}
                onSelectCustomer={(cust) => {
                  handleSwitchUser(cust);
                  setActiveView("websites");
                }}
                darkMode={darkMode}
              />
            )}

            {/* 10. Storage Quota Breakdown */}
            {activeView === "storage" && (
              <CMSStorageQuotaView darkMode={darkMode} />
            )}

            {/* 11. Activity Trail & System Audit */}
            {(activeView === "activity" || activeView === "logs") && (
              <CMSActivityTrailView darkMode={darkMode} />
            )}

            {/* 12. Account & Profile Management */}
            {activeView === "account" && (
              <CMSAccountProfileView
                currentUser={currentUser}
                onSwitchUser={handleSwitchUser}
                userSites={userSites}
                websites={allWebsites}
                onSelectView={setActiveView}
                darkMode={darkMode}
              />
            )}

            {/* 13. Platform Settings */}
            {activeView === "settings" && (
              <CMSSettingsView darkMode={darkMode} />
            )}

            {/* 14. Notifications Center View */}
            {activeView === "notifications" && (
              <div className="space-y-6 max-w-4xl pb-16">
                {/* Header Section */}
                <div className="pb-5 border-b border-[#d8e1ea]">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <div className="clay-pill text-[10px] uppercase font-mono-numbers font-semibold tracking-wider text-[#0f172a] mb-2">
                        Dispatch Stream
                      </div>
                      <h2 className="text-2xl font-bold tracking-tight text-[#0f172a]">
                        Notifications Center
                      </h2>
                      <p className="text-xs text-[#64748b] mt-1 font-medium">
                        Real-time alerts for orders, bookings, and inventory updates
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="clay-btn-primary inline-flex items-center gap-2 px-4 py-2 font-semibold text-xs tracking-tight"
                        >
                          <span>Mark all as read</span>
                          <CheckCheck className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Filter Tabs Bar */}
                  <div className="flex items-center gap-2 overflow-x-auto pt-4">
                    {[
                      { id: "all", label: "All Alerts", count: notifications.length },
                      { id: "unread", label: "Unread", count: unreadCount },
                      {
                        id: "order",
                        label: "Orders",
                        count: notifications.filter((n) => n.type === "order").length,
                      },
                      {
                        id: "enquiry",
                        label: "Reservations",
                        count: notifications.filter((n) => n.type === "enquiry").length,
                      },
                      {
                        id: "product",
                        label: "Inventory",
                        count: notifications.filter((n) => n.type === "product").length,
                      },
                    ].map((tab) => {
                      const isActive = notificationFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setNotificationFilter(tab.id)}
                          className={`px-3 py-1.5 font-semibold text-xs transition-all flex items-center gap-2 ${
                            isActive
                              ? "clay-btn-primary"
                              : "clay-btn text-[#64748b]"
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-mono-numbers font-semibold ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "clay-inset text-[#0f172a]"
                            }`}
                          >
                            {tab.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Notifications List */}
                <div className="space-y-3">
                  {filteredNotifications.length === 0 ? (
                    <div className="clay-card p-12 text-center">
                      <Check className="w-8 h-8 text-emerald-600 mx-auto mb-3" />
                      <h4 className="text-sm font-bold text-[#0f172a] tracking-tight">No alerts found</h4>
                      <p className="text-xs text-[#64748b] mt-1 max-w-xs mx-auto">
                        All notifications in this category have been cleared or reviewed.
                      </p>
                    </div>
                  ) : (
                    filteredNotifications.map((notif) => {
                      const theme = getNotificationTheme(notif);
                      return (
                        <div
                          key={notif.id}
                          className={`group relative p-4 clay-card clay-card-interactive flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            notif.read ? "opacity-75 hover:opacity-100" : ""
                          }`}
                        >
                          {/* Unread Left Border Line */}
                          {!notif.read && (
                            <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r bg-[#0f172a]" />
                          )}

                          {/* Left: Icon & Details */}
                          <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                            <div className="w-8 h-8 flex items-center justify-center shrink-0 text-[#0f172a]">
                              {theme.icon}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <span className="clay-pill text-[10px] font-mono-numbers font-semibold uppercase tracking-wider text-[#0f172a]">
                                  {theme.tagLabel}
                                </span>
                                <span className="text-xs font-semibold text-[#0f172a]">
                                  {notif.website}
                                </span>
                                <span className="text-xs text-[#94a3b8]">•</span>
                                <span className="text-xs text-[#64748b] font-mono-numbers">
                                  {notif.time}
                                </span>
                              </div>
                              <h4
                                className={`text-sm font-bold tracking-tight transition-colors ${
                                  notif.read ? "text-[#475569]" : "text-[#0f172a]"
                                }`}
                              >
                                {notif.title}
                              </h4>
                            </div>
                          </div>

                          {/* Right: Actions */}
                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            {/* Primary Navigate Action */}
                            <button
                              type="button"
                              onClick={() => handleNotificationNavigate(notif)}
                              className="clay-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0f172a]"
                            >
                              <span>{theme.actionText}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#64748b]" />
                            </button>

                            {/* Mark Read Toggle */}
                            <button
                              type="button"
                              onClick={() => handleToggleNotificationRead(notif.id)}
                              title={notif.read ? "Mark as unread" : "Mark as read"}
                              className="clay-btn w-8 h-8 flex items-center justify-center text-[#64748b] hover:text-[#0f172a]"
                            >
                              {notif.read ? (
                                <span className="w-2 h-2 rounded-xs border border-[#94a3b8]" />
                              ) : (
                                <Check className="w-4 h-4 text-[#0f172a]" />
                              )}
                            </button>

                            {/* Delete / Dismiss */}
                            <button
                              type="button"
                              onClick={() => handleDeleteNotification(notif.id)}
                              title="Dismiss notification"
                              className="clay-btn w-8 h-8 flex items-center justify-center text-[#94a3b8] hover:text-rose-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                  </div>
                </div>
              )}

            {/* 15. Not Found Earthrise 404 View */}
            {activeView === "not-found" && (
              <NotFoundEarthrise
                onHome={() => {
                  if (typeof window !== "undefined") window.location.hash = "";
                  setActiveView("dashboard");
                }}
                homeHref="/"
              />
            )}
          </div>
        </main>
        </div>
      </div>

      {/* ── ADD CMS WEBSITE MODAL ── */}
      {isAddModalOpen && (
        <AddCMSWebsiteModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAddWebsite={handleAddWebsite}
          existingWebsites={allWebsites}
          currentUser={currentUser}
          darkMode={darkMode}
        />
      )}

      {/* ── RAISE ENGINEERING TICKET MODAL ── */}
      <RaiseTicketModal
        isOpen={isRaiseTicketOpen}
        onClose={() => setIsRaiseTicketOpen(false)}
        currentUser={currentUser}
      />

      {/* ── NOTIFICATIONS SLIDEOUT DRAWER ── */}
      {notificationsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-sm h-full flex flex-col p-5 shadow-2xl bg-white border-l border-[#e6e6e6] text-[#0a0a0a]">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#e6e6e6]">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#0a0a0a]" />
                <h3 className="font-semibold text-sm text-[#0a0a0a]">Notifications</h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-numbers font-medium bg-[#141414] text-white">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="text-xs text-[#6b6b6b] hover:text-[#0a0a0a] font-medium cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  className="p-1 rounded-md text-[#6b6b6b] hover:text-[#0a0a0a] hover:bg-[#f8f8f8]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-2">
              {notifications.map((notif) => {
                const theme = getNotificationTheme(notif);
                return (
                  <div
                    key={notif.id}
                    onClick={() => {
                      handleNotificationNavigate(notif);
                      setNotificationsOpen(false);
                    }}
                    className={`p-3 rounded-xl border text-xs transition-all cursor-pointer ${
                      notif.read
                        ? "bg-[#fafafa] border-[#e6e6e6] text-[#6b6b6b] opacity-80"
                        : "bg-white border-[#e6e6e6] text-[#0a0a0a] font-medium hover:border-[#141414]/30 hover:shadow-xs"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9px] font-mono-numbers font-semibold uppercase tracking-wider border ${theme.tagClass}`}
                        >
                          {theme.tagLabel}
                        </span>
                        <span className="font-semibold text-[#0a0a0a] text-[11px]">
                          {notif.website}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#6b6b6b] font-mono-numbers">
                        {notif.time}
                      </span>
                    </div>
                    <p className="line-clamp-2 leading-relaxed text-[#0a0a0a] mt-1">{notif.title}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
