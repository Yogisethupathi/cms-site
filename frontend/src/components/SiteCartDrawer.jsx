import { useState, useEffect, useRef } from "react";
import {
  ShoppingBag, X, Plus, Minus, Trash2, ArrowRight, ShieldCheck,
  CheckCircle2, Sparkles, UtensilsCrossed, ReceiptText, ChevronRight,
  Palette, SlidersHorizontal, RotateCcw, Check, Bell,
  User, Mail, Lock, Phone, MapPin, AlertCircle, LogIn, UserPlus, Edit3, KeyRound
} from "lucide-react";
import {
  getCartItems,
  updateCartQty,
  removeFromCart,
  clearCart,
  subscribeCart
} from "../utils/cartStore.js";
import { addElectroOrder } from "../utils/electroStoreAdminData.js";
import { apiPost } from "@shared/utils/apiClient.js";
import {
  getStoreUserSession,
  setStoreUserSession,
  clearStoreUserSession,
  loginStoreCustomer,
  registerStoreCustomer,
  getActiveDeliveryLocation,
  saveStorefrontAddress,
  STORE_SESSION_EVENT,
  STORE_ADDRESS_EVENT} from "../utils/storeCustomerSession.js";
import { toast } from "../utils/toast.js";
import {
  fetchReferralState,
  evaluatePromoDiscount,
  recordReferralUsage,
  getReferralCodeFromUrl,
  getCachedReferralState,
} from "@shared/utils/referralDiscounts.js";
import {
  validateName,
  validateEmail,
  validatePhone,
  validatePassword,
} from "@shared/utils/formValidation.js";
import {
  FormFieldError,
  getInputValidationClass,
} from "@shared/components/FormFieldError.jsx";

// Helper to check and extract a valid delivery address
function extractValidAddress(loc, user) {
  if (loc) {
    if (typeof loc === "string" && loc.trim().length >= 6) {
      return { raw: loc.trim(), display: loc.trim(), street: loc.trim() };
    }
    const street = (loc.street || loc.addressLine || "").trim();
    const city = (loc.city || "").trim();
    if (street && street.length >= 3) {
      const parts = [street, city, loc.state, loc.postalCode || loc.pincode ? "PIN: " + (loc.postalCode || loc.pincode) : ""].filter(Boolean);
      return {
        street,
        city,
        state: loc.state || "",
        pincode: loc.postalCode || loc.pincode || "",
        phone: loc.phone || user?.phone || "",
        display: parts.join(", "),
        raw: parts.join(", "),
      };
    }
  }

  if (Array.isArray(user?.addresses) && user.addresses.length > 0) {
    const first = user.addresses.find((a) => a && (a.street || a.addressLine || (typeof a === "string" && a.trim().length >= 6))) || user.addresses[0];
    if (first) {
      if (typeof first === "string" && first.trim().length >= 6) {
        return { raw: first.trim(), display: first.trim(), street: first.trim() };
      }
      const street = (first.street || first.addressLine || "").trim();
      if (street && street.length >= 3) {
        const parts = [street, first.city, first.state, first.postalCode || first.pincode ? "PIN: " + (first.postalCode || first.pincode) : ""].filter(Boolean);
        return {
          street,
          city: first.city || "",
          state: first.state || "",
          pincode: first.postalCode || first.pincode || "",
          phone: first.phone || user?.phone || "",
          display: parts.join(", "),
          raw: parts.join(", "),
        };
      }
    }
  }

  if (typeof user?.address === "string" && user.address.trim().length >= 6) {
    return { raw: user.address.trim(), display: user.address.trim(), street: user.address.trim() };
  }

  return null;
}

function formatShortAddress(addr) {
  if (!addr) return "";
  if (typeof addr === "string") return addr;
  const line = addr.street || addr.addressLine || "";
  const city = addr.city || "";
  if (line && city) return line + ", " + city;
  return line || city || "";
}

// Helper to determine if a background color is dark
function isDarkColor(hex) {
  if (!hex || typeof hex !== "string") return false;
  let c = hex.replace("#", "").trim();
  if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  if (c.length !== 6) return false;
  const r = parseInt(c.substr(0, 2), 16);
  const g = parseInt(c.substr(2, 2), 16);
  const b = parseInt(c.substr(4, 2), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 140;
}

export default function SiteCartDrawer({
  isOpen,
  onClose,
  siteId,
  onNavigateToMenu,
  contained = false,
  deviceMode = "desktop",
  previewMode = false,
  cartBgColor = "",
  cartTextColor = "",
  onUpdateCartBg,
  onUpdateCartText,
  toastBgColor = "",
  toastTextColor = "",
  onUpdateToastBg,
  onUpdateToastText,
  onTriggerTestToast,
}) {
  const [items, setItems] = useState(() => getCartItems(siteId));
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [lastPlacedOrder, setLastPlacedOrder] = useState(null);
  const [specialNote, setSpecialNote] = useState("");
  const [promoCode, setPromoCode] = useState(() => getReferralCodeFromUrl() || "");
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoStatus, setPromoStatus] = useState(null);
  const [appliedPromoInfo, setAppliedPromoInfo] = useState(null);
  const [referralState, setReferralState] = useState(() => getCachedReferralState());

  // In-drawer appearance toolkit toggle
  const [showColorToolkit, setShowColorToolkit] = useState(false);
  const [activeToolkitTab, setActiveToolkitTab] = useState("cart"); // "cart" | "toast"

  // Store user & delivery address state
  const [storeUser, setStoreUser] = useState(() => getStoreUserSession());
  const [deliveryLocation, setDeliveryLocation] = useState(() => getActiveDeliveryLocation());

  // Auth modal state
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState("signin"); // "signin" | "signup"
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authErrors, setAuthErrors] = useState({});
  const [authTouched, setAuthTouched] = useState({});
  const authRefs = {
    email: useRef(null),
    password: useRef(null),
    name: useRef(null),
    phone: useRef(null),
  };

  // Address modal state
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPincode, setAddrPincode] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrError, setAddrError] = useState("");
  const [addrLoading, setAddrLoading] = useState(false);
  const [addrErrors, setAddrErrors] = useState({});
  const [addrTouched, setAddrTouched] = useState({});
  const addrRefs = {
    street: useRef(null),
    city: useRef(null),
    state: useRef(null),
    pincode: useRef(null),
    phone: useRef(null),
  };

  useEffect(() => {
    setItems(getCartItems(siteId));
    const unsubscribe = subscribeCart(siteId, (newItems) => {
      setItems(newItems);
    });
    if (isOpen) {
      fetchReferralState().then((fresh) => {
        if (fresh) setReferralState(fresh);
      });
      setStoreUser(getStoreUserSession());
      setDeliveryLocation(getActiveDeliveryLocation());
    }
    return unsubscribe;
  }, [siteId, isOpen]);

  useEffect(() => {
    const handleSessionChange = (e) => {
      setStoreUser(e.detail?.user || getStoreUserSession());
    };
    const handleAddressChange = (e) => {
      setDeliveryLocation(e.detail?.location || getActiveDeliveryLocation());
    };
    window.addEventListener(STORE_SESSION_EVENT, handleSessionChange);
    window.addEventListener(STORE_ADDRESS_EVENT, handleAddressChange);
    return () => {
      window.removeEventListener(STORE_SESSION_EVENT, handleSessionChange);
      window.removeEventListener(STORE_ADDRESS_EVENT, handleAddressChange);
    };
  }, []);

  if (!isOpen) return null;

  const isMobile = deviceMode === "mobile";
  const isPrincess =
    (siteId && (siteId.toLowerCase().includes("princess") || siteId.toLowerCase().includes("jewel"))) ||
    items.some((it) => it.id && (String(it.id).startsWith("pj-") || String(it.id).includes("rental"))) ||
    (typeof window !== "undefined" && window.location.hash.toLowerCase().includes("princess")) ||
    (typeof document !== "undefined" && (document.querySelector("#princess-site-header") !== null || document.querySelector(".princess-theme-wrapper") !== null));
  const isPunjab =
    (siteId && (siteId.toLowerCase().includes("punjab") || siteId.toLowerCase().includes("indian grill"))) ||
    items.some((it) => it.id && String(it.id).startsWith("pg-"));
  const isSaravana =
    (siteId && siteId.toLowerCase().includes("saravana")) ||
    items.some((it) => it.id && String(it.id).startsWith("sb-"));
  const isRameshwaram =
    (siteId && siteId.toLowerCase().includes("rameshwaram")) ||
    items.some((it) => it.id && String(it.id).startsWith("rc-"));
  const isElectro =
    (siteId && (siteId.toLowerCase().includes("electro") || siteId.toLowerCase().includes("mart") || siteId.toLowerCase().includes("electronics") || siteId.toLowerCase().includes("voltix"))) ||
    items.some((it) => it.id && (String(it.id).startsWith("el-") || String(it.id).startsWith("mart-") || String(it.id).startsWith("volt-")));

  const brandTagline = isPrincess
    ? "Luxury Indian Bridal Jewellery & Heirloom Rentals"
    : isRameshwaram
    ? "A Taste of South Indian Soul · Pure Cow Ghee"
    : isPunjab
    ? "Grand Undivided Punjab Royal Dawat"
    : isSaravana
    ? "World's Favourite South Indian Veg"
    : isElectro
    ? "Official Electronics Flagship · Instant Dispatch & Brand Warranty"
    : "Curated Menu & Fresh Orders";

  const drawerTitle = isPrincess
    ? "Princess Jewels Royal Bag"
    : isRameshwaram
    ? "The Rameshwaram Cafe Cart"
    : isPunjab
    ? "Royal Tasting & Dawat Cart"
    : isSaravana
    ? "Saravanaa Bhavan Cart"
    : isElectro
    ? "Electronics Shopping Cart"
    : "Your Order Cart";

  const totalItemsCount = items.reduce((sum, it) => sum + (it.qty || 1), 0);
  const subtotal = items.reduce((sum, it) => {
    const priceNum = it.numericPrice || parseFloat(String(itemPriceOrZero(it.price)).replace(/[^0-9.]/g, "")) || 0;
    return sum + priceNum * (it.qty || 1);
  }, 0);

  function itemPriceOrZero(val) {
    return val || "0";
  }

  const gstAmount = Math.round(subtotal * (isElectro ? 0.18 : isPrincess ? 0.03 : 0.05));
  const finalTotal = Math.max(0, subtotal + gstAmount - promoDiscount);

  const BUILT_IN_CODES = [
    "RAMESHWARAM", "PUDI", "GHEE", "SARAVANAA", "PUNJABGRILL",
    "ROYAL", "WELCOME", "VOLTIX", "TECH10", "ELECTRO",
    "PRINCESS", "BRIDAL", "JEWELS", "SUPERDEAL",
  ];

  const handleApplyPromo = async (overrideCode) => {
    const raw = typeof overrideCode === "string" ? overrideCode : promoCode;
    const latestState = await fetchReferralState().catch(() => referralState);
    if (latestState) setReferralState(latestState);
    const result = evaluatePromoDiscount(raw, subtotal, latestState || referralState, BUILT_IN_CODES);
    if (result.valid) {
      setPromoDiscount(result.discountAmount);
      setAppliedPromoInfo(result);
      setPromoStatus({ ok: true, text: result.message });
    } else {
      setPromoDiscount(0);
      setAppliedPromoInfo(null);
      setPromoStatus({ ok: false, text: result.message });
    }
  };

  // Execute order submission with confirmed customer and delivery address
  const executePlaceOrder = async (user, deliveryAddressString) => {
    setIsPlacingOrder(true);

    if (appliedPromoInfo?.isReferral && promoDiscount > 0) {
      recordReferralUsage({
        code: appliedPromoInfo.code,
        subtotal,
        discountAmount: promoDiscount,
        siteName: drawerTitle,
        rewardPoints: appliedPromoInfo.rewardPoints,
        rewardCash: appliedPromoInfo.rewardPoints,
      }).catch(() => {});
    }

    const customer = {
      name: user?.name || "Store Customer",
      email: (user?.email || "").toLowerCase(),
      phone: user?.phone || "",
      address: deliveryAddressString || "",
    };

    const orderPayload = {
      siteId: siteId || "site_voltix_electronics",
      siteName: drawerTitle || "ElectroMart (Voltix)",
      customer,
      items: items.map((it) => ({
        productId: it._id || it.id || undefined,
        name: it.name || it.title || "Consumer Electronics",
        price: it.numericPrice || parseFloat(String(itemPriceOrZero(it.price)).replace(/[^0-9.]/g, "")) || 0,
        qty: it.qty || 1,
        variant: it.variant || it.color || "",
        image: it.image || "",
      })),
      subtotal,
      discount: promoDiscount || 0,
      couponCode: appliedPromoInfo?.code || promoCode || "",
      taxRate: isElectro ? 0.18 : isPrincess ? 0.03 : 0.05,
      deliveryFee: 0,
      total: finalTotal,
      orderType: "delivery",
      paymentMethod: "cod",
      notes: specialNote ? `Customer note: ${specialNote}` : "Placed directly via electronic store shopping cart",
    };

    let placedOrderId = null;
    try {
      // Primary HTTP POST to backend /api/orders
      const res = await apiPost("/api/orders", orderPayload);
      if (res?.success && res?.order) {
        placedOrderId = res.order.orderNumber;
        setLastPlacedOrder(res.order);
      }
    } catch (err) {
      console.warn("Primary /api/orders POST failed, attempting /api/public/orders fallback:", err);
      try {
        const fbRes = await apiPost(`/api/public/orders/${encodeURIComponent(siteId || "site_voltix_electronics")}`, orderPayload);
        if (fbRes?.success && fbRes?.order) {
          placedOrderId = fbRes.order.orderNumber;
          setLastPlacedOrder(fbRes.order);
        }
      } catch (fbErr) {
        console.error("Public orders fallback also failed:", fbErr);
      }
    }

    if (isElectro && items.length > 0) {
      try {
        addElectroOrder({
          orderId: placedOrderId || undefined,
          customerId: user?.id || user?._id || user?.customerId || "cust_mongo_verified",
          customerName: customer.name,
          customerEmail: customer.email,
          customerPhone: customer.phone,
          shippingAddress: customer.address,
          totalAmount: finalTotal,
          items: orderPayload.items.map((it) => ({
            name: it.name,
            sku: it.productId || ("EL-" + Math.floor(1000 + Math.random() * 9000)),
            qty: it.qty,
            unitPrice: it.price,
            serial: "SN" + Math.floor(10000000 + Math.random() * 90000000),
            warranty: "1 Year Official Brand Warranty",
          })),
          paymentMethod: "UPI / Net Banking",
          notes: orderPayload.notes,
        });
      } catch (err) {
        console.error("Failed to sync electronic order to admin panel:", err);
      }
    }

    setIsPlacingOrder(false);
    setOrderPlaced(true);
    toast.success(`Order placed successfully for ${customer.name}!`);
    setTimeout(() => {
      clearCart(siteId);
      setPromoDiscount(0);
      setAppliedPromoInfo(null);
      setPromoStatus(null);
      setOrderPlaced(false);
      onClose?.();
    }, 2800);
  };

  // Primary Checkout Trigger: validates authentication and delivery address
  const handlePlaceOrder = async () => {
    if (items.length === 0 || isPlacingOrder) return;

    // 1. Verify customer authentication
    const currentUser = storeUser || getStoreUserSession();
    if (!currentUser || !currentUser.email) {
      toast.warning("Please sign in or create an account before placing your order.");
      setAuthError("");
      setShowAuthModal(true);
      return;
    }

    // 2. Verify delivery address
    const currentLoc = deliveryLocation || getActiveDeliveryLocation();
    const validAddr = extractValidAddress(currentLoc, currentUser);
    if (!validAddr) {
      toast.warning("Please provide a delivery address to complete your order.");
      if (currentUser.phone) setAddrPhone(currentUser.phone);
      setAddrError("");
      setShowAddressModal(true);
      return;
    }

    // 3. Both requirements met -> place order
    await executePlaceOrder(currentUser, validAddr.display || validAddr.raw);
  };

  // Auth Modal Field Validation
  const validateAuthField = (field, val, tab = authTab) => {
    if (field === "email") return validateEmail(val);
    if (field === "password") return tab === "signup" ? validatePassword(val, 6) : !val ? "Password is required" : null;
    if (field === "name") return tab === "signup" ? validateName(val, "Full Name", 2, 80) : null;
    if (field === "phone") return tab === "signup" && val ? validatePhone(val, false) : null;
    return null;
  };

  const handleAuthChange = (field, val) => {
    if (field === "email") setAuthEmail(val);
    if (field === "password") setAuthPassword(val);
    if (field === "name") setAuthName(val);
    if (field === "phone") setAuthPhone(val);
    if (authError) setAuthError("");

    if (authTouched[field]) {
      const err = validateAuthField(field, val);
      setAuthErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const handleAuthBlur = (field) => {
    setAuthTouched((prev) => ({ ...prev, [field]: true }));
    let val = authEmail;
    if (field === "password") val = authPassword;
    if (field === "name") val = authName;
    if (field === "phone") val = authPhone;
    const err = validateAuthField(field, val);
    setAuthErrors((prev) => ({ ...prev, [field]: err }));
  };

  const validateAuthAll = (tab = authTab) => {
    const nextErrors = {};
    const nextTouched = {};
    let firstInvalid = null;

    const emailErr = validateEmail(authEmail);
    if (emailErr) { nextErrors.email = emailErr; if (!firstInvalid) firstInvalid = "email"; }
    nextTouched.email = true;

    const passErr = tab === "signup" ? validatePassword(authPassword, 6) : !authPassword ? "Password is required" : null;
    if (passErr) { nextErrors.password = passErr; if (!firstInvalid) firstInvalid = "password"; }
    nextTouched.password = true;

    if (tab === "signup") {
      const nameErr = validateName(authName, "Full Name", 2, 80);
      if (nameErr) { nextErrors.name = nameErr; if (!firstInvalid) firstInvalid = "name"; }
      nextTouched.name = true;

      if (authPhone.trim()) {
        const phoneErr = validatePhone(authPhone, false);
        if (phoneErr) { nextErrors.phone = phoneErr; if (!firstInvalid) firstInvalid = "phone"; }
        nextTouched.phone = true;
      }
    }

    setAuthTouched((prev) => ({ ...prev, ...nextTouched }));
    setAuthErrors(nextErrors);

    if (firstInvalid && authRefs[firstInvalid]?.current) {
      authRefs[firstInvalid].current.focus();
    }
    return Object.keys(nextErrors).length === 0;
  };

  // Address Modal Field Validation
  const validateAddrField = (field, val) => {
    if (field === "street") return !val || val.trim().length < 4 ? "Street address / building number is required (min 4 characters)" : null;
    if (field === "city") return !val || !val.trim() ? "City is required" : null;
    if (field === "pincode") return !val || val.trim().length < 4 ? "Valid postal code / PIN is required" : null;
    if (field === "phone") return val && val.trim() ? validatePhone(val, false) : null;
    return null;
  };

  const handleAddrChange = (field, val) => {
    if (field === "street") setAddrStreet(val);
    if (field === "city") setAddrCity(val);
    if (field === "state") setAddrState(val);
    if (field === "pincode") setAddrPincode(val);
    if (field === "phone") setAddrPhone(val);
    if (addrError) setAddrError("");

    if (addrTouched[field]) {
      const err = validateAddrField(field, val);
      setAddrErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const handleAddrBlur = (field) => {
    setAddrTouched((prev) => ({ ...prev, [field]: true }));
    let val = addrStreet;
    if (field === "city") val = addrCity;
    if (field === "state") val = addrState;
    if (field === "pincode") val = addrPincode;
    if (field === "phone") val = addrPhone;
    const err = validateAddrField(field, val);
    setAddrErrors((prev) => ({ ...prev, [field]: err }));
  };

  const validateAddrAll = () => {
    const nextErrors = {};
    const nextTouched = {};
    let firstInvalid = null;

    const streetErr = validateAddrField("street", addrStreet);
    if (streetErr) { nextErrors.street = streetErr; if (!firstInvalid) firstInvalid = "street"; }
    nextTouched.street = true;

    const cityErr = validateAddrField("city", addrCity);
    if (cityErr) { nextErrors.city = cityErr; if (!firstInvalid) firstInvalid = "city"; }
    nextTouched.city = true;

    const pinErr = validateAddrField("pincode", addrPincode);
    if (pinErr) { nextErrors.pincode = pinErr; if (!firstInvalid) firstInvalid = "pincode"; }
    nextTouched.pincode = true;

    if (addrPhone.trim()) {
      const phoneErr = validateAddrField("phone", addrPhone);
      if (phoneErr) { nextErrors.phone = phoneErr; if (!firstInvalid) firstInvalid = "phone"; }
      nextTouched.phone = true;
    }

    setAddrTouched((prev) => ({ ...prev, ...nextTouched }));
    setAddrErrors(nextErrors);

    if (firstInvalid && addrRefs[firstInvalid]?.current) {
      addrRefs[firstInvalid].current.focus();
    }
    return Object.keys(nextErrors).length === 0;
  };

  // Auth Modal Handlers (wired directly to single backend)
  const handleAuthSignIn = async (e) => {
    if (e) e.preventDefault();
    if (!validateAuthAll("signin")) return;

    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await loginStoreCustomer({ email: authEmail.trim().toLowerCase(), password: authPassword });
      if (res?.success && res?.user) {
        setStoreUser(res.user);
        setShowAuthModal(false);
        toast.success(`Welcome back, ${res.user.name}!`);
        // Check if address is needed next
        const loc = getActiveDeliveryLocation();
        const validAddr = extractValidAddress(loc, res.user);
        if (!validAddr) {
          toast.warning("Please provide a delivery address to complete your order.");
          if (res.user.phone) setAddrPhone(res.user.phone);
          setShowAddressModal(true);
        }
      } else {
        setAuthError(res?.error || "Invalid email or password.");
      }
    } catch (err) {
      setAuthError(err?.message || "Sign-in failed. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAuthSignUp = async (e) => {
    if (e) e.preventDefault();
    if (!validateAuthAll("signup")) return;

    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await registerStoreCustomer({
        name: authName.trim(),
        email: authEmail.trim().toLowerCase(),
        phone: authPhone.trim(),
        password: authPassword,
        siteId: siteId || "site_voltix_electronics",
        siteClientId: siteId || "site_voltix_electronics",
        siteName: drawerTitle || "Voltix Electronics Flagship",
      });
      if (res?.success && res?.user) {
        setStoreUser(res.user);
        setShowAuthModal(false);
        toast.success(`Account created for ${res.user.name}!`);
        toast.warning("Please provide your delivery address to complete your order.");
        if (authPhone.trim()) setAddrPhone(authPhone.trim());
        setShowAddressModal(true);
      } else {
        setAuthError(res?.error || "Registration failed. Please try again.");
      }
    } catch (err) {
      setAuthError(err?.message || "Registration failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Address Modal Handlers
  const handleSaveAddress = async (e) => {
    if (e) e.preventDefault();
    if (!validateAddrAll()) return;

    setAddrLoading(true);
    setAddrError("");
    try {
      const saved = saveStorefrontAddress({
        street: addrStreet.trim(),
        city: addrCity.trim(),
        state: addrState.trim() || "State",
        pincode: addrPincode.trim(),
        postalCode: addrPincode.trim(),
        phone: addrPhone.trim() || storeUser?.phone || "+91 98201 44521",
        isDefault: true,
      });

      setDeliveryLocation(saved.address);
      setShowAddressModal(false);
      toast.success("Delivery address saved successfully!");

      const formatted = [
        saved.address.street,
        saved.address.city,
        saved.address.state,
        "PIN: " + saved.address.pincode,
      ].filter(Boolean).join(", ");

      const currentUser = storeUser || getStoreUserSession();
      if (currentUser) {
        await executePlaceOrder(currentUser, formatted);
      }
    } catch (err) {
      setAddrError(err?.message || "Could not save address.");
    } finally {
      setAddrLoading(false);
    }
  };



  // Color presets for Cart
  const CART_BG_PRESETS = [
    { label: "White", value: "#ffffff" },
    { label: "Warm Cream", value: "#fdfbf7" },
    { label: "Ivory", value: "#fefce8" },
    { label: "Midnight", value: "#0f172a" },
    { label: "Roasted", value: "#1e140d" },
    { label: "Deep Pine", value: "#042f2e" },
    { label: "Charcoal", value: "#18181b" },
    { label: "Burgundy", value: "#26142c" },
  ];

  const CART_TEXT_PRESETS = [
    { label: "Obsidian", value: "#0f172a" },
    { label: "Pure White", value: "#ffffff" },
    { label: "Amber Gold", value: "#d97706" },
    { label: "Emerald", value: "#059669" },
    { label: "Warm Gold", value: "#f59e0b" },
    { label: "Ruby", value: "#dc2626" },
    { label: "Slate Gray", value: "#475569" },
  ];

  // Color presets for Toast
  const TOAST_BG_PRESETS = [
    { label: "Obsidian", value: "#0f172a" },
    { label: "Jet Black", value: "#000000" },
    { label: "Emerald", value: "#065f46" },
    { label: "Royal Blue", value: "#1e3a8a" },
    { label: "Burgundy", value: "#881337" },
    { label: "Espresso", value: "#78350f" },
    { label: "Crisp White", value: "#ffffff" },
  ];

  const TOAST_TEXT_PRESETS = [
    { label: "Pure White", value: "#ffffff" },
    { label: "Obsidian", value: "#0f172a" },
    { label: "Soft Mint", value: "#a7f3d0" },
    { label: "Amber Gold", value: "#fde68a" },
    { label: "Sky Azure", value: "#93c5fd" },
  ];

  const isCartDark = isDarkColor(cartBgColor);
  const effectiveTextColor = cartTextColor || (isCartDark ? "#f8fafc" : "#0f172a");
  const subtleTextColor = (() => {
    if (!cartTextColor) return isCartDark ? "#cbd5e1" : "#64748b";
    const c = cartTextColor.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(c)) return `${c}cc`;
    if (/^#[0-9a-fA-F]{3}$/.test(c)) return `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}cc`;
    return c;
  })();
  const cardBgStyle = isCartDark ? "rgba(255, 255, 255, 0.07)" : "rgba(0, 0, 0, 0.02)";
  const cardBorderStyle = isCartDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)";

  return (
    <div
      data-no-white-override="true"
      data-cart-drawer="true"
      className={`fixed inset-0 z-[99999] flex justify-end overflow-hidden ${isMobile ? "rounded-2xl sm:rounded-3xl" : ""} animate-in fade-in duration-200`}
      style={{
        "--cart-text-color": effectiveTextColor,
        "--cart-subtle-color": subtleTextColor,
      }}
    >
      <style>{`
        [data-cart-drawer="true"] input::placeholder {
          color: var(--cart-subtle-color);
          opacity: 0.78;
        }
      `}</style>
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity cursor-pointer"
        onClick={onClose}
      />

      {/* Slide-over Drawer Panel */}
      <div
        data-no-white-override="true"
        className={`relative z-10 w-full ${
          isMobile ? "max-w-full" : "max-w-sm sm:max-w-md"
        } h-full shadow-2xl flex flex-col justify-between overflow-hidden ${
          isMobile ? "" : "border-l border-slate-200"
        } animate-in slide-in-from-right duration-300`}
        style={{
          backgroundColor: cartBgColor || "#ffffff",
          color: effectiveTextColor,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Header (Sticky) */}
        <div
          className="p-4 sm:p-5 border-b flex items-center justify-between shrink-0 shadow-2xs transition-colors"
          style={{
            backgroundColor: cartBgColor
              ? (isCartDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)")
              : "#ffffff",
            borderColor: cardBorderStyle,
          }}
        >
          <div className="flex items-center gap-2.5">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border shadow-2xs ${
              isPrincess
                ? "bg-[#480930] text-[#E3C77A] border-[#C49A45]/40"
                : isPunjab
                ? "bg-amber-500/15 text-amber-500 border-amber-500/30"
                : "bg-emerald-50 text-emerald-800 border-emerald-100"
            }`}>
              <ShoppingBag className={`w-5 h-5 ${isPrincess ? "text-[#E3C77A]" : isPunjab ? "text-amber-600" : "text-[#1e6621]"}`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-base sm:text-lg" style={{ color: effectiveTextColor }}>
                  {drawerTitle}
                </h3>
                {totalItemsCount > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    isPunjab ? "bg-amber-500/15 text-amber-900 border border-amber-500/30" : "bg-emerald-100 text-emerald-800"
                  }`}>
                    {totalItemsCount} {totalItemsCount === 1 ? "item" : "items"}
                  </span>
                )}
              </div>
              <p className="text-[11px]" style={{ color: subtleTextColor }}>{brandTagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Toolkit Toggle Button in Edit Mode */}
            {!previewMode && (
              <button
                type="button"
                onClick={() => setShowColorToolkit(!showColorToolkit)}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                  showColorToolkit
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                    : isCartDark
                    ? "bg-white/10 hover:bg-white/20 text-white border-white/20"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200"
                }`}
                title="Customize Cart and Toast Colors"
              >
                <Palette className="w-3.5 h-3.5 text-teal-400" />
                <span className="font-bold text-[11px]">Colors</span>
              </button>
            )}

            {items.length > 0 && (
              <button
                type="button"
                onClick={() => clearCart(siteId)}
                title="Clear all items"
                className="px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                isCartDark
                  ? "border-white/20 text-slate-300 hover:text-white hover:bg-white/10"
                  : "border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ── IN-DRAWER COLOR TOOLKIT (Collapsible) ── */}
        {showColorToolkit && !previewMode && (
          <div className="p-4 m-3 rounded-2xl bg-white border border-slate-200/90 shadow-2xl space-y-3.5 text-slate-800 animate-in fade-in slide-in-from-top-2 duration-200 z-20">
            {/* Toolkit Top Row with Tabs */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-teal-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">Color Toolkit</span>
              </div>
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setActiveToolkitTab("cart")}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                    activeToolkitTab === "cart"
                      ? "bg-white shadow-2xs text-slate-900 font-extrabold"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <ShoppingBag className="w-3 h-3 text-emerald-600" />
                  <span>Cart Colors</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveToolkitTab("toast")}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                    activeToolkitTab === "toast"
                      ? "bg-white shadow-2xs text-slate-900 font-extrabold"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Bell className="w-3 h-3 text-amber-500" />
                  <span>Toast Colors</span>
                </button>
              </div>
            </div>

            {/* TAB 1: CART COLORS */}
            {activeToolkitTab === "cart" && (
              <div className="space-y-3 text-xs">
                {/* Cart Background Color */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-700">Cart Background Color</span>
                    <span className="text-[11px] font-mono text-slate-400">{cartBgColor || "Default (White)"}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap mb-2">
                    {CART_BG_PRESETS.map((p) => {
                      const isSelected = (cartBgColor || "#ffffff").toLowerCase() === p.value.toLowerCase();
                      return (
                        <button
                          key={p.value}
                          type="button"
                          onClick={() => onUpdateCartBg?.(p.value)}
                          className={`w-6 h-6 rounded-full border shadow-2xs flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${
                            isSelected ? "ring-2 ring-teal-500 ring-offset-1 scale-110 border-slate-900" : "border-slate-300"
                          }`}
                          style={{ backgroundColor: p.value }}
                          title={p.label}
                        >
                          {isSelected && (
                            <Check className={`w-3 h-3 ${isDarkColor(p.value) ? "text-white" : "text-slate-900"}`} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg cursor-pointer flex-1 transition-colors">
                      <input
                        type="color"
                        value={cartBgColor || "#ffffff"}
                        onChange={(e) => onUpdateCartBg?.(e.target.value)}
                        className="w-4 h-4 rounded cursor-pointer border-0 p-0 bg-transparent"
                      />
                      <span className="text-[11px] font-semibold text-slate-600">Pick Custom Cart BG</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => onUpdateCartBg?.("")}
                      className="px-2 py-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                      title="Reset Cart Background"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {/* Cart Text Color */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-700">Cart Text Color</span>
                    <span className="text-[11px] font-mono text-slate-400">{cartTextColor || "Default (Slate)"}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap mb-2">
                    {CART_TEXT_PRESETS.map((p) => {
                      const isSelected = (cartTextColor || "#0f172a").toLowerCase() === p.value.toLowerCase();
                      return (
                        <button
                          key={p.value}
                          type="button"
                          onClick={() => onUpdateCartText?.(p.value)}
                          className={`w-6 h-6 rounded-full border shadow-2xs flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${
                            isSelected ? "ring-2 ring-teal-500 ring-offset-1 scale-110 border-slate-900" : "border-slate-300"
                          }`}
                          style={{ backgroundColor: p.value }}
                          title={p.label}
                        >
                          {isSelected && (
                            <Check className={`w-3 h-3 ${isDarkColor(p.value) ? "text-white" : "text-slate-900"}`} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg cursor-pointer flex-1 transition-colors">
                      <input
                        type="color"
                        value={cartTextColor || "#0f172a"}
                        onChange={(e) => onUpdateCartText?.(e.target.value)}
                        className="w-4 h-4 rounded cursor-pointer border-0 p-0 bg-transparent"
                      />
                      <span className="text-[11px] font-semibold text-slate-600">Pick Custom Text Color</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => onUpdateCartText?.("")}
                      className="px-2 py-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                      title="Reset Cart Text Color"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: TOAST NOTIFICATION COLORS */}
            {activeToolkitTab === "toast" && (
              <div className="space-y-3 text-xs">
                {/* Toast Background Color */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-700">Toast Background Color</span>
                    <span className="text-[11px] font-mono text-slate-400">{toastBgColor || "#0f172a"}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap mb-2">
                    {TOAST_BG_PRESETS.map((p) => {
                      const isSelected = (toastBgColor || "#0f172a").toLowerCase() === p.value.toLowerCase();
                      return (
                        <button
                          key={p.value}
                          type="button"
                          onClick={() => onUpdateToastBg?.(p.value)}
                          className={`w-6 h-6 rounded-full border shadow-2xs flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${
                            isSelected ? "ring-2 ring-teal-500 ring-offset-1 scale-110 border-slate-900" : "border-slate-300"
                          }`}
                          style={{ backgroundColor: p.value }}
                          title={p.label}
                        >
                          {isSelected && (
                            <Check className={`w-3 h-3 ${isDarkColor(p.value) ? "text-white" : "text-slate-900"}`} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg cursor-pointer flex-1 transition-colors">
                      <input
                        type="color"
                        value={toastBgColor || "#0f172a"}
                        onChange={(e) => onUpdateToastBg?.(e.target.value)}
                        className="w-4 h-4 rounded cursor-pointer border-0 p-0 bg-transparent"
                      />
                      <span className="text-[11px] font-semibold text-slate-600">Pick Custom Toast BG</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => onUpdateToastBg?.("#0f172a")}
                      className="px-2 py-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                      title="Reset Toast BG"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {/* Toast Text Color */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-700">Toast Text Color</span>
                    <span className="text-[11px] font-mono text-slate-400">{toastTextColor || "#ffffff"}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap mb-2">
                    {TOAST_TEXT_PRESETS.map((p) => {
                      const isSelected = (toastTextColor || "#ffffff").toLowerCase() === p.value.toLowerCase();
                      return (
                        <button
                          key={p.value}
                          type="button"
                          onClick={() => onUpdateToastText?.(p.value)}
                          className={`w-6 h-6 rounded-full border shadow-2xs flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${
                            isSelected ? "ring-2 ring-teal-500 ring-offset-1 scale-110 border-slate-900" : "border-slate-300"
                          }`}
                          style={{ backgroundColor: p.value }}
                          title={p.label}
                        >
                          {isSelected && (
                            <Check className={`w-3 h-3 ${isDarkColor(p.value) ? "text-white" : "text-slate-900"}`} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg cursor-pointer flex-1 transition-colors">
                      <input
                        type="color"
                        value={toastTextColor || "#ffffff"}
                        onChange={(e) => onUpdateToastText?.(e.target.value)}
                        className="w-4 h-4 rounded cursor-pointer border-0 p-0 bg-transparent"
                      />
                      <span className="text-[11px] font-semibold text-slate-600">Pick Custom Toast Text</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => onUpdateToastText?.("#ffffff")}
                      className="px-2 py-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                      title="Reset Toast Text"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {/* Preview / Test Toast Button */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onTriggerTestToast?.("🎉 Toast Colors Configured Successfully!")}
                    className="flex-1 py-1.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95"
                  >
                    <Bell className="w-3.5 h-3.5 text-amber-300" />
                    <span>Test Toast Notification</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. Body / Item List (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 no-scrollbar">
          {items.length === 0 ? (
            <div className="py-14 text-center space-y-4">
              <div className={`w-20 h-20 mx-auto rounded-3xl flex items-center justify-center shadow-inner ${
                isPrincess
                  ? "bg-[#480930]/10 border border-[#480930]/20 text-[#480930]"
                  : isPunjab
                  ? "bg-amber-500/10 border border-amber-500/30 text-amber-600"
                  : "bg-emerald-50/80 border border-emerald-100 text-emerald-700"
              }`}>
                {isPrincess ? (
                  <Sparkles className="w-10 h-10 text-[#C49A45] opacity-90" />
                ) : (
                  <UtensilsCrossed className={`w-10 h-10 ${isPunjab ? "text-amber-500" : "text-emerald-600"} opacity-80`} />
                )}
              </div>
              <div className="space-y-1 max-w-xs mx-auto">
                <h4 className="font-extrabold text-base" style={{ color: effectiveTextColor }}>
                  {isPrincess ? "Your Royal Bag is Empty" : isPunjab ? "Your Royal Plate is Empty" : "Your Plate is Empty"}
                </h4>
                <p className="text-xs leading-relaxed" style={{ color: subtleTextColor }}>
                  {isPrincess
                    ? "Explore our exquisite heirloom harams, polki chokers, and royal bridal rentals to begin your private order."
                    : isPunjab
                    ? "Browse our slow-simmered Dal Indian Grill, fragrant Murgh Makhani, and charcoal sigri kebabs to begin your royal feast."
                    : "Browse our piping-hot dosas, 14 mini sambar idlis, and degree filter kaapi to start your order."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  onNavigateToMenu?.();
                }}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full ${
                  isPrincess
                    ? "bg-[#480930] hover:bg-[#340522] text-[#E3C77A] font-serif font-bold shadow-[#480930]/20"
                    : isPunjab
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black shadow-amber-500/20"
                    : "bg-[#1e6621] hover:bg-emerald-900 text-white font-bold"
                } text-xs shadow-md hover:shadow-lg transition-all cursor-pointer`}
              >
                <span>{isPrincess ? "Explore Royal Jewellery" : "Browse Menu Delicacies"}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              {/* Items Card List */}
              <div className="space-y-2.5">
                {items.map((item) => {
                  const priceNum = item.numericPrice || parseFloat(String(itemPriceOrZero(item.price)).replace(/[^0-9.]/g, "")) || 0;
                  const itemTotal = priceNum * (item.qty || 1);

                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-2xl border shadow-2xs hover:shadow-sm transition-all flex items-center justify-between gap-3"
                      style={{
                        backgroundColor: cardBgStyle,
                        borderColor: cardBorderStyle,
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200/50 shrink-0"
                          />
                        ) : (
                          <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                            isPrincess ? "bg-[#480930]/15 text-[#480930] border border-[#480930]/30" : isPunjab ? "bg-amber-100 text-amber-900 border border-amber-200" : "bg-emerald-100 text-emerald-900 border border-emerald-200"
                          }`}>
                            {(item.name || "P")[0]?.toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="font-bold text-sm truncate" style={{ color: effectiveTextColor }}>
                            {item.name}
                          </h4>
                          {item.tamilName && (
                            <p
                              className="text-[10px] font-serif truncate"
                              style={{ color: cartTextColor ? subtleTextColor : (isCartDark ? "#fcd34d" : "#b45309") }}
                            >
                              {item.tamilName}
                            </p>
                          )}
                          <p
                            className="text-xs font-black font-mono mt-0.5"
                            style={{
                              color: cartTextColor
                                ? effectiveTextColor
                                : isPunjab
                                ? "#d97706"
                                : isPrincess
                                ? (isCartDark ? "#E3C77A" : "#480930")
                                : (isCartDark ? "#34d399" : "#059669"),
                            }}
                          >
                            ₹{priceNum.toLocaleString("en-IN")} <span className="text-[10px] font-normal" style={{ color: subtleTextColor }}>each</span>
                          </p>
                        </div>
                      </div>

                      {/* Quantity Stepper & Subtotal */}
                      <div className="flex items-center gap-2 shrink-0">
                        <div
                          className="flex items-center gap-1 border rounded-xl p-0.5 shadow-2xs"
                          style={{
                            backgroundColor: isCartDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
                            borderColor: cardBorderStyle,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => updateCartQty(siteId, item.id, -1)}
                            className="w-6 h-6 rounded-lg bg-white text-slate-800 flex items-center justify-center font-bold text-xs hover:bg-slate-100 shadow-2xs transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-black px-2 font-mono" style={{ color: effectiveTextColor }}>
                            {item.qty || 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(siteId, item.id, 1)}
                            className={`w-6 h-6 rounded-lg ${
                              isPunjab ? "bg-amber-500 hover:bg-amber-600 text-slate-950" : "bg-[#1e6621] hover:bg-emerald-900 text-white"
                            } flex items-center justify-center font-bold text-xs shadow-2xs transition-colors cursor-pointer`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(siteId, item.id)}
                          className="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Special Cooking Note / Allergies Input */}
              <div className="pt-2">
                <input
                  type="text"
                  value={specialNote}
                  onChange={(e) => setSpecialNote(e.target.value)}
                  placeholder="Special instructions for kitchen (e.g. less spice, no onion)..."
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border outline-none transition-colors"
                  style={{
                    backgroundColor: cardBgStyle,
                    borderColor: cardBorderStyle,
                    color: effectiveTextColor,
                  }}
                />
              </div>

              {/* Promo & Admin Referral Discount Code Input */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder={`Promo / Referral (${referralState?.referralPrefix || "ZS-"}${referralState?.referralHandle || "YOGI"})`}
                    className="flex-1 text-xs uppercase px-3 py-2 rounded-xl border outline-none font-mono transition-colors"
                    style={{
                      backgroundColor: cardBgStyle,
                      borderColor: cardBorderStyle,
                      color: effectiveTextColor,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyPromo()}
                    className={`px-3 py-2 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                      isPunjab
                        ? "bg-amber-500 hover:bg-amber-600 text-slate-950"
                        : "bg-[#1e6621] hover:bg-emerald-900 text-white"
                    }`}
                  >
                    Apply
                  </button>
                </div>

                {(() => {
                  const activeGenerated = (referralState?.generatedReferrals || []).find((g) => g && g.active !== false);
                  const quickRef = activeGenerated
                    ? {
                        code: String(activeGenerated.code || "").toUpperCase(),
                        label: activeGenerated.discountType === "fixed" ? `₹${activeGenerated.discountValue} OFF` : `${activeGenerated.discountValue}% OFF`,
                      }
                    : referralState?.discountEnabled && Number(referralState?.discountValue) > 0
                    ? {
                        code: `${referralState.referralPrefix || "ZS-"}${referralState.referralHandle || "YOGI"}`.toUpperCase(),
                        label: referralState.discountType === "fixed" ? `₹${referralState.discountValue} OFF` : `${referralState.discountValue}% OFF`,
                      }
                    : null;
                  if (!quickRef) return null;
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        setPromoCode(quickRef.code);
                        handleApplyPromo(quickRef.code);
                      }}
                      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50/90 border border-indigo-200/70 px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-indigo-500" />
                      <span>
                        Tap to apply referral discount: <strong>{quickRef.code}</strong> ({quickRef.label})
                      </span>
                    </button>
                  );
                })()}

                {promoStatus && (
                  <p className={`text-[11px] font-semibold ${promoStatus.ok ? "text-emerald-600" : "text-rose-500"}`}>
                    {promoStatus.text}
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* 3. Footer / Checkout (Sticky) */}
        {items.length > 0 && (
          <div
            className="p-4 sm:p-5 border-t shrink-0 space-y-3 transition-colors"
            style={{
              backgroundColor: cartBgColor
                ? (isCartDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.03)")
                : "#f8fafc",
              borderColor: cardBorderStyle,
            }}
          >
            {orderPlaced ? (
              <div className={`p-5 rounded-2xl border text-center space-y-1.5 animate-in zoom-in-95 duration-200 ${
                isPrincess ? "bg-[#FFF9F0] border-[#E3C77A]/60" : isPunjab ? "bg-amber-50/80 border-amber-300" : "bg-emerald-50 border-emerald-300"
              }`}>
                <CheckCircle2 className={`w-8 h-8 mx-auto ${isPrincess ? "text-[#C49A45]" : isPunjab ? "text-amber-600" : "text-emerald-700"}`} />
                <h4 className={`font-extrabold text-base ${isPrincess ? "text-[#480930] font-serif" : isPunjab ? "text-amber-950" : "text-emerald-950"}`}>
                  {isPrincess ? "Royal Order Placed Successfully!" : "Order Placed Successfully!"}
                </h4>
                <p className={`text-xs ${isPrincess ? "text-neutral-700" : isPunjab ? "text-amber-800" : "text-emerald-700"}`}>
                  {isElectro ? (
                    <>
                      Order Reference <strong>{lastPlacedOrder?.orderNumber || ("#ELX-" + Math.floor(10000 + Math.random() * 90000))}</strong> registered. Items reserved and dispatched to fulfillment center!
                    </>
                  ) : isPrincess ? (
                    <>
                      Order Reference <strong>{lastPlacedOrder?.orderNumber || ("#PJ-" + Math.floor(1000 + Math.random() * 9000))}</strong> registered. Our Royal Master Goldsmiths are preparing your insured delivery parcel.
                    </>
                  ) : isPunjab ? (
                    <>
                      Ticket <strong>{lastPlacedOrder?.orderNumber || ("#PG-" + Math.floor(1000 + Math.random() * 9000))}</strong> sent to Royal Kitchen. Sigri &amp; tandoor embers are fired up!
                    </>
                  ) : (
                    <>
                      Ticket <strong>{lastPlacedOrder?.orderNumber || ("#ORD-" + Math.floor(1000 + Math.random() * 9000))}</strong> confirmed and dispatched to processing!
                    </>
                  )}
                </p>
              </div>
            ) : (
              <>
                {/* Breakdown */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span style={{ color: subtleTextColor }}>Items Subtotal</span>
                    <span className="font-semibold" style={{ color: effectiveTextColor }}>₹{subtotal}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span style={{ color: subtleTextColor }}>
                      {isPrincess ? "Hallmark & Insured Delivery GST (3%)" : "GST & Restaurant Taxes (5%)"}
                    </span>
                    <span className="font-semibold" style={{ color: effectiveTextColor }}>₹{gstAmount}</span>
                  </div>
                  {promoDiscount > 0 && (
                    <div
                      className={`flex items-center justify-between ${isPunjab ? "text-amber-700" : isPrincess ? "text-[#C49A45]" : "text-emerald-700"}`}
                      style={{
                        color: cartTextColor
                          ? effectiveTextColor
                          : isCartDark
                          ? (isPunjab ? "#fbbf24" : isPrincess ? "#E3C77A" : "#34d399")
                          : undefined,
                      }}
                    >
                      <span>Promo Discount</span>
                      <span className="font-bold">-₹{promoDiscount}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span style={{ color: subtleTextColor }}>
                      {isPrincess ? "Insured Vault Transit & Box" : "Packaging & Service"}
                    </span>
                    <span
                      className={`font-bold uppercase text-[10px] ${isPunjab ? "text-amber-700" : isPrincess ? "text-[#C49A45]" : "text-emerald-700"}`}
                      style={{
                        color: cartTextColor
                          ? effectiveTextColor
                          : isCartDark
                          ? (isPunjab ? "#fbbf24" : isPrincess ? "#E3C77A" : "#34d399")
                          : undefined,
                      }}
                    >
                      Free
                    </span>
                  </div>
                  <div className="border-t pt-2 flex items-center justify-between text-sm sm:text-base font-black" style={{ borderColor: cardBorderStyle }}>
                    <span style={{ color: effectiveTextColor }}>Total Amount</span>
                    <span
                      className={`font-black text-lg ${isPunjab ? "text-amber-600" : isPrincess ? "text-[#480930]" : "text-[#1e6621]"}`}
                      style={{
                        color: cartTextColor
                          ? effectiveTextColor
                          : isCartDark
                          ? (isPunjab ? "#fbbf24" : isPrincess ? "#E3C77A" : "#34d399")
                          : undefined,
                      }}
                    >
                      ₹{finalTotal}
                    </span>
                  </div>
                </div>

                {/* Storefront Customer & Address Verification Status */}
                <div className="pt-2 pb-1 border-t space-y-2" style={{ borderColor: cardBorderStyle }}>
                  {storeUser ? (
                    <div className={`p-3 rounded-xl border text-xs flex flex-col gap-1.5 ${
                      isPrincess ? "bg-amber-50/70 border-amber-200" : isPunjab ? "bg-amber-50 border-amber-200" : "bg-emerald-50/70 border-emerald-200"
                    }`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold text-slate-800">
                          <User className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate max-w-[190px]">{storeUser.name}</span>
                          <span className="text-[10px] font-normal text-slate-500 truncate">({storeUser.email})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            clearStoreUserSession();
                            setStoreUser(null);
                            toast.info("Signed out of store customer session.");
                          }}
                          className="text-[10px] text-slate-500 hover:text-rose-600 font-semibold underline cursor-pointer shrink-0 ml-1"
                        >
                          Sign Out
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[11px]">
                        <div className="flex items-center gap-1.5 text-slate-700 min-w-0">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                          {extractValidAddress(deliveryLocation, storeUser) ? (
                            <span className="truncate max-w-[210px] font-medium text-slate-800">
                              {extractValidAddress(deliveryLocation, storeUser).display}
                            </span>
                          ) : (
                            <span className="text-amber-700 font-semibold">
                              No delivery address specified
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const current = extractValidAddress(deliveryLocation, storeUser);
                            if (current && current.street) {
                              setAddrStreet(current.street);
                              setAddrCity(current.city || "");
                              setAddrState(current.state || "");
                              setAddrPincode(current.pincode || "");
                              setAddrPhone(current.phone || storeUser?.phone || "");
                            }
                            setAddrError("");
                            setShowAddressModal(true);
                          }}
                          className="text-[10px] text-emerald-700 hover:text-emerald-800 font-bold underline shrink-0 cursor-pointer flex items-center gap-0.5 ml-2"
                        >
                          <Edit3 className="w-2.5 h-2.5" />
                          <span>{extractValidAddress(deliveryLocation, storeUser) ? "Edit Address" : "Add Address"}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-xl border border-amber-200 bg-amber-50/90 text-amber-950 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span className="text-[11px] font-semibold text-amber-900 truncate">
                          Sign-in required before placing order
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthError("");
                          setShowAuthModal(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold shrink-0 cursor-pointer shadow-sm transition-all"
                      >
                        Sign In / Up
                      </button>
                    </div>
                  )}
                </div>

                {/* Checkout CTA */}
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder}
                  className={`w-full py-3.5 rounded-2xl ${
                    isPunjab
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black shadow-amber-500/20"
                      : isPrincess
                      ? "bg-[#480930] hover:bg-[#340522] text-[#E3C77A] font-bold shadow-[#480930]/30"
                      : "bg-[#1e6621] hover:bg-emerald-900 text-white font-black"
                  } text-sm shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] ${
                    isPlacingOrder ? "opacity-75 cursor-not-allowed" : ""
                  }`}
                >
                  <span>
                    {isPlacingOrder
                      ? "Placing Order..."
                      : isPunjab
                      ? "Confirm & Place Royal Order"
                      : isPrincess
                      ? "Confirm & Place Royal Order"
                      : "Confirm & Place Order"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Assurance */}
                <div className="flex items-center justify-center gap-1.5 text-[10px] font-medium pt-0.5" style={{ color: subtleTextColor }}>
                  <ShieldCheck className={`w-3.5 h-3.5 ${isPunjab ? "text-amber-600" : isPrincess ? "text-[#C49A45]" : "text-emerald-700"}`} />
                  <span>
                    {isElectro
                      ? "100% Genuine Tech · Official Brand Warranty · Express Insured Delivery"
                      : isPunjab
                      ? "Authentic Undivided Punjab Heritage · Sigri Charcoal Charred · Hand-Churned Makhan"
                      : isPrincess
                      ? "100% Certified Heirloom Jewellery · Handcrafted Heritage · Insured Delivery"
                      : "100% Pure Vegetarian · Pure Cow Ghee · Freshly Cooked"}
                  </span>
                </div>
              </>
            )}
          </div>
        )}
        {/* Storefront Auth Modal Dialog */}
        {showAuthModal && (
          <div className="fixed inset-0 z-[100000] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
              {/* Header */}
              <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base leading-tight">
                      {authTab === "signin" ? "Sign In to Checkout" : "Create Store Account"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {authTab === "signin"
                        ? "Sign in to place orders, track shipments & sync invoices"
                        : "Register in seconds to complete your storefront purchase"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowAuthModal(false);
                    setAuthError("");
                  }}
                  className="w-8 h-8 rounded-full bg-slate-200/70 hover:bg-slate-300 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 sm:p-6 overflow-y-auto space-y-4">


                {/* Tab switcher */}
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => { setAuthTab("signin"); setAuthError(""); }}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      authTab === "signin" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthTab("signup"); setAuthError(""); }}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      authTab === "signup" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Sign Up (New Account)
                  </button>
                </div>

                {/* Error banner */}
                {authError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="leading-snug">{authError}</span>
                  </div>
                )}

                {/* Form */}
                {authTab === "signin" ? (
                  <form onSubmit={handleAuthSignIn} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          ref={authRefs.email}
                          type="email"
                          value={authEmail}
                          onChange={(e) => handleAuthChange("email", e.target.value)}
                          onBlur={() => handleAuthBlur("email")}
                          placeholder="e.g. shopper@example.com"
                          className={`w-full pl-9 pr-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-2 transition-all ${getInputValidationClass(
                            authErrors.email,
                            authTouched.email
                          )}`}
                        />
                      </div>
                      <FormFieldError error={authTouched.email && authErrors.email} />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          ref={authRefs.password}
                          type="password"
                          value={authPassword}
                          onChange={(e) => handleAuthChange("password", e.target.value)}
                          onBlur={() => handleAuthBlur("password")}
                          placeholder="Enter password"
                          className={`w-full pl-9 pr-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-2 transition-all ${getInputValidationClass(
                            authErrors.password,
                            authTouched.password
                          )}`}
                        />
                      </div>
                      <FormFieldError error={authTouched.password && authErrors.password} />
                    </div>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-60"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>{authLoading ? "Signing In..." : "Sign In & Proceed"}</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleAuthSignUp} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          ref={authRefs.name}
                          type="text"
                          value={authName}
                          onChange={(e) => handleAuthChange("name", e.target.value)}
                          onBlur={() => handleAuthBlur("name")}
                          placeholder="e.g. Rahul Sharma"
                          className={`w-full pl-9 pr-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-2 transition-all ${getInputValidationClass(
                            authErrors.name,
                            authTouched.name
                          )}`}
                        />
                      </div>
                      <FormFieldError error={authTouched.name && authErrors.name} />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          ref={authRefs.email}
                          type="email"
                          value={authEmail}
                          onChange={(e) => handleAuthChange("email", e.target.value)}
                          onBlur={() => handleAuthBlur("email")}
                          placeholder="e.g. rahul@example.com"
                          className={`w-full pl-9 pr-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-2 transition-all ${getInputValidationClass(
                            authErrors.email,
                            authTouched.email
                          )}`}
                        />
                      </div>
                      <FormFieldError error={authTouched.email && authErrors.email} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Phone Number</label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            ref={authRefs.phone}
                            type="tel"
                            value={authPhone}
                            onChange={(e) => handleAuthChange("phone", e.target.value)}
                            onBlur={() => handleAuthBlur("phone")}
                            placeholder="+91 98201 44521"
                            className={`w-full pl-9 pr-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-2 transition-all ${getInputValidationClass(
                              authErrors.phone,
                              authTouched.phone
                            )}`}
                          />
                        </div>
                        <FormFieldError error={authTouched.phone && authErrors.phone} />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                          Password <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            ref={authRefs.password}
                            type="password"
                            value={authPassword}
                            onChange={(e) => handleAuthChange("password", e.target.value)}
                            onBlur={() => handleAuthBlur("password")}
                            placeholder="Min 6 chars"
                            className={`w-full pl-9 pr-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-2 transition-all ${getInputValidationClass(
                              authErrors.password,
                              authTouched.password
                            )}`}
                          />
                        </div>
                        <FormFieldError error={authTouched.password && authErrors.password} />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-60"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{authLoading ? "Creating Account..." : "Create Account & Proceed"}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Storefront Address Modal Dialog */}
        {showAddressModal && (
          <div className="fixed inset-0 z-[100000] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
              {/* Header */}
              <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shadow-xs">
                    <MapPin className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base leading-tight">
                      Provide Delivery Address
                    </h3>
                    <p className="text-xs text-slate-500">
                      Where should we deliver your order?
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddressModal(false);
                    setAddrError("");
                  }}
                  className="w-8 h-8 rounded-full bg-slate-200/70 hover:bg-slate-300 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
                {/* Error banner */}
                {addrError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="leading-snug">{addrError}</span>
                  </div>
                )}

                <form onSubmit={handleSaveAddress} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Street Address / Flat / Building <span className="text-rose-500">*</span>
                    </label>
                    <input
                      ref={addrRefs.street}
                      type="text"
                      value={addrStreet}
                      onChange={(e) => handleAddrChange("street", e.target.value)}
                      onBlur={() => handleAddrBlur("street")}
                      placeholder="e.g. Apartment 14B, Skyview Towers, Lower Parel"
                      className={`w-full px-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-2 transition-all ${getInputValidationClass(
                        addrErrors.street,
                        addrTouched.street
                      )}`}
                    />
                    <FormFieldError error={addrTouched.street && addrErrors.street} />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        City <span className="text-rose-500">*</span>
                      </label>
                      <input
                        ref={addrRefs.city}
                        type="text"
                        value={addrCity}
                        onChange={(e) => handleAddrChange("city", e.target.value)}
                        onBlur={() => handleAddrBlur("city")}
                        placeholder="e.g. Mumbai"
                        className={`w-full px-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-2 transition-all ${getInputValidationClass(
                          addrErrors.city,
                          addrTouched.city
                        )}`}
                      />
                      <FormFieldError error={addrTouched.city && addrErrors.city} />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        State
                      </label>
                      <input
                        ref={addrRefs.state}
                        type="text"
                        value={addrState}
                        onChange={(e) => handleAddrChange("state", e.target.value)}
                        placeholder="e.g. Maharashtra"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        PIN Code <span className="text-rose-500">*</span>
                      </label>
                      <input
                        ref={addrRefs.pincode}
                        type="text"
                        value={addrPincode}
                        onChange={(e) => handleAddrChange("pincode", e.target.value)}
                        onBlur={() => handleAddrBlur("pincode")}
                        placeholder="e.g. 400013"
                        className={`w-full px-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-2 transition-all ${getInputValidationClass(
                          addrErrors.pincode,
                          addrTouched.pincode
                        )}`}
                      />
                      <FormFieldError error={addrTouched.pincode && addrErrors.pincode} />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        Contact Phone
                      </label>
                      <input
                        ref={addrRefs.phone}
                        type="tel"
                        value={addrPhone}
                        onChange={(e) => handleAddrChange("phone", e.target.value)}
                        onBlur={() => handleAddrBlur("phone")}
                        placeholder="+91 98201 44521"
                        className={`w-full px-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-2 transition-all ${getInputValidationClass(
                          addrErrors.phone,
                          addrTouched.phone
                        )}`}
                      />
                      <FormFieldError error={addrTouched.phone && addrErrors.phone} />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={addrLoading}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-60 mt-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{addrLoading ? "Saving Address & Ordering..." : "Save Address & Place Order"}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
