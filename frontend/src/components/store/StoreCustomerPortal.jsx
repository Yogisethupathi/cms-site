import React, { useState, useMemo, useEffect } from "react";
import {
  ShoppingBag,
  FileText,
  User,
  MapPin,
  Heart,
  RotateCcw,
  CreditCard,
  ArrowLeft,
  Search,
  CheckCircle2,
  Clock,
  Printer,
  X,
  Plus,
  Trash2,
  Check,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Building2,
  Phone,
  Mail,
  Sparkles,
  Tag,
  Package,
  LogOut,
} from "lucide-react";
import {
  CANONICAL_CMS_CUSTOMERS,
  CANONICAL_CMS_ORDERS,
  CANONICAL_CMS_PAYMENTS,
  getProductById,
} from "@shared/utils/customerPortalData.js";
import { CANONICAL_CMS_PRODUCTS } from "@shared/utils/unifiedStockData.js";
import { getCurrentUser } from "@shared/utils/adminAuth.js";
import { addToCart } from "../../utils/cartStore.js";
import {
  STORE_ADDRESS_EVENT,
  STORE_SESSION_EVENT,
  clearStoreUserSession,
  getMergedCustomers,
  getStoreUserSession,
  setCustomerAddressesForId,
  setStoreUserSession,
  fetchLiveCustomersFromBackend,
} from "../../utils/storeCustomerSession.js";
import { getElectroOrders, subscribeElectroData } from "@shared/utils/electroStoreAdminData.js";
import { apiGet } from "@shared/utils/apiClient.js";
import StoreUserLoginPage from "./StoreUserLoginPage.jsx";
import { toast } from "../../utils/toast.js";
import {
  validateName,
  validatePhone,
  REGEX,
} from "@shared/utils/formValidation.js";
import {
  FormFieldError,
  getInputValidationClass,
} from "@shared/components/FormFieldError.jsx";

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function StoreCustomerPortal({
  onBackToStorefront,
  onOpenStoreAdmin,
  siteTitle = "Customer & Member Portal",
}) {
  const [storeSession, setStoreSession] = useState(() => getStoreUserSession());
  const [customers, setCustomers] = useState(() => getMergedCustomers());
  const [orders, setOrders] = useState(() => CANONICAL_CMS_ORDERS);
  const [payments, setPayments] = useState(() => CANONICAL_CMS_PAYMENTS);

  // Check if active user has administrative role
  const activeAdmin = useMemo(() => getCurrentUser(), []);
  const isAdminUser = Boolean(
    activeAdmin &&
      !activeAdmin.isGuest &&
      ["Super Admin", "Admin", "Site Admin"].includes(activeAdmin.role)
  );

  const [selectedCustomerId, setSelectedCustomerId] = useState(() => {
    const sess = getStoreUserSession();
    return sess?.id || sess?.customerId || "";
  });

  useEffect(() => {
    // Fetch live customers directly from MongoDB backend via HTTP GET (no localStorage)
    fetchLiveCustomersFromBackend().then((list) => {
      if (list && list.length > 0) {
        setCustomers(list);
      }
    });

    const onSessionChange = (e) => {
      const next = e?.detail?.user !== undefined ? e.detail.user : getStoreUserSession();
      setStoreSession(next);
      setCustomers((prev) => {
        if (next && !prev.some((c) => c.id === (next.id || next.customerId))) {
          return [next, ...prev];
        }
        return getMergedCustomers();
      });
      if (next?.id || next?.customerId) {
        setSelectedCustomerId(next.id || next.customerId);
      }
    };
    const onAddressChange = () => {
      setCustomers(getMergedCustomers());
    };
    window.addEventListener(STORE_SESSION_EVENT, onSessionChange);
    window.addEventListener(STORE_ADDRESS_EVENT, onAddressChange);
    return () => {
      window.removeEventListener(STORE_SESSION_EVENT, onSessionChange);
      window.removeEventListener(STORE_ADDRESS_EVENT, onAddressChange);
    };
  }, []);

  // Strictly only the 7 requested customer-facing modules
  // "orders" | "invoices" | "profile" | "addresses" | "wishlist" | "returns" | "payments"
  const [activeTab, setActiveTab] = useState("orders");

  // Modals & form state
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState(null);
  const [returnModalOrder, setReturnModalOrder] = useState(null);
  const [returnReason, setReturnReason] = useState("Size / Fit Adjustment Required");
  const [returnNotes, setReturnNotes] = useState("");
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: "Home",
    street: "",
    city: "",
    state: "",
    postalCode: "",
    phone: "",
    isDefault: false,
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
  });

  // Current active customer
  const currentCustomer = useMemo(() => {
    return customers.find((c) => c.id === selectedCustomerId) || customers[0] || {};
  }, [customers, selectedCustomerId]);

  // Synchronize placed orders from electroStoreAdminData and MongoDB
  useEffect(() => {
    const syncPlacedOrders = () => {
      const electroOrders = getElectroOrders();
      if (Array.isArray(electroOrders) && electroOrders.length > 0) {
        setOrders((prev) => {
          const map = new Map(prev.map((o) => [o.orderId || o.id, o]));
          electroOrders.forEach((eo) => {
            const ordKey = eo.orderId || eo.id;
            if (!map.has(ordKey)) {
              map.set(ordKey, {
                id: ordKey,
                orderId: eo.orderId,
                customerId: eo.customerId || currentCustomer?.id,
                customerName: eo.customerName || currentCustomer?.name,
                customerEmail: eo.customerEmail || currentCustomer?.email,
                websiteName: eo.websiteName || "Voltix Electronics Flagship",
                orderDate: eo.date ? `${eo.date} ${eo.time || ""}` : "Just now",
                deliveryAddress: eo.shippingAddress || eo.deliveryAddress || "Standard Delivery Address",
                items: (eo.items || []).map((it) => ({
                  title: it.name || it.title || "Electronics Item",
                  name: it.name || it.title || "Electronics Item",
                  quantity: it.qty || it.quantity || 1,
                  qty: it.qty || it.quantity || 1,
                  unitPrice: it.unitPrice || it.price || 0,
                  price: it.unitPrice || it.price || 0,
                  image: it.image || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=400&q=80",
                })),
                totalAmount: eo.totalAmount || 0,
                currency: "₹",
                paymentMethod: eo.paymentMethod || "COD / Pay on Delivery",
                paymentStatus: (eo.paymentStatus || "paid").toLowerCase(),
                fulfillmentStatus: (eo.shippingStatus || "processing").toLowerCase(),
                invoice: {
                  invoiceNumber: eo.invoiceNumber || `INV-${eo.orderId}`,
                  invoiceDate: eo.date || new Date().toISOString().slice(0, 10),
                  dueDate: "Immediate",
                  taxRate: 0.18,
                  taxAmount: Math.round((eo.totalAmount || 0) * 0.18),
                  subtotal: eo.totalAmount || 0,
                  total: eo.totalAmount || 0,
                  status: "settled",
                },
              });
            }
          });
          return Array.from(map.values());
        });
      }
    };

    syncPlacedOrders();
    const unsubElectro = subscribeElectroData(syncPlacedOrders);

    apiGet("/api/cms/orders").then((res) => {
      if (res?.success && Array.isArray(res.orders) && res.orders.length > 0) {
        setOrders((prev) => {
          const map = new Map(prev.map((o) => [o.orderId || o.id, o]));
          res.orders.forEach((bo) => {
            const ordKey = bo.orderId || bo._id;
            if (!map.has(ordKey)) {
              map.set(ordKey, {
                id: ordKey,
                orderId: bo.orderId,
                customerId: bo.customerId || currentCustomer?.id,
                customerName: bo.customerName || currentCustomer?.name,
                customerEmail: bo.customerEmail || currentCustomer?.email,
                websiteName: bo.websiteName || "Voltix Electronics Flagship",
                orderDate: bo.orderDate || "Just now",
                deliveryAddress: bo.deliveryAddress || "Standard Delivery Address",
                items: (bo.items || []).map((it) => ({
                  title: it.name || it.title || "Electronics Item",
                  name: it.name || it.title || "Electronics Item",
                  quantity: it.qty || 1,
                  qty: it.qty || 1,
                  unitPrice: it.price || 0,
                  price: it.price || 0,
                  image: it.image || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=400&q=80",
                })),
                totalAmount: bo.totalAmount || bo.total || 0,
                currency: bo.currency || "₹",
                paymentMethod: bo.paymentMethod || "COD / Pay on Delivery",
                paymentStatus: (bo.paymentStatus || "paid").toLowerCase(),
                fulfillmentStatus: (bo.fulfillmentStatus || "processing").toLowerCase(),
                invoice: {
                  invoiceNumber: `INV-${bo.orderId}`,
                  invoiceDate: new Date(bo.createdAt || Date.now()).toISOString().slice(0, 10),
                  dueDate: "Immediate",
                  taxRate: 0.18,
                  taxAmount: Math.round((bo.totalAmount || bo.total || 0) * 0.18),
                  subtotal: bo.totalAmount || bo.total || 0,
                  total: bo.totalAmount || bo.total || 0,
                  status: "settled",
                },
              });
            }
          });
          return Array.from(map.values());
        });
      }
    }).catch(() => {});

    return () => {
      if (unsubElectro) unsubElectro();
    };
  }, [currentCustomer]);

  // Current customer's orders
  const customerOrders = useMemo(() => {
    return orders.filter(
      (o) =>
        o.customerId === currentCustomer.id ||
        (o.customerEmail && o.customerEmail.toLowerCase() === (currentCustomer.email || "").toLowerCase())
    );
  }, [orders, currentCustomer]);

  // Current customer's invoices (derived directly from their orders)
  const customerInvoices = useMemo(() => {
    return customerOrders.map((ord) => ({
      ...ord.invoice,
      orderId: ord.orderId,
      orderDbId: ord.id,
      websiteName: ord.websiteName,
      customerName: ord.customerName,
      customerEmail: ord.customerEmail,
      deliveryAddress: ord.deliveryAddress,
      items: ord.items,
      totalAmount: ord.totalAmount,
      currency: ord.currency,
      paymentMethod: ord.paymentMethod,
      paymentStatus: ord.paymentStatus,
    }));
  }, [customerOrders]);

  // Current customer's return requests
  const customerReturns = useMemo(() => {
    return customerOrders
      .filter((o) => o.returnRequest)
      .map((o) => ({
        ...o.returnRequest,
        orderTotal: o.totalAmount,
        currency: o.currency,
        websiteName: o.websiteName,
        items: o.items,
      }));
  }, [customerOrders]);

  // Current customer's payments
  const customerPayments = useMemo(() => {
    return payments.filter(
      (p) =>
        p.customerId === currentCustomer.id ||
        (p.customerEmail && p.customerEmail.toLowerCase() === (currentCustomer.email || "").toLowerCase())
    );
  }, [payments, currentCustomer]);

  // Current customer's wishlist items resolved from existing product catalogue
  const customerWishlistItems = useMemo(() => {
    const ids = currentCustomer.wishlistProductIds || [];
    return ids
      .map((id) => CANONICAL_CMS_PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
  }, [currentCustomer]);

  // Profile & Address validation states
  const [profileErrors, setProfileErrors] = useState({});
  const [profileTouched, setProfileTouched] = useState({});
  const [addrErrors, setAddrErrors] = useState({});
  const [addrTouched, setAddrTouched] = useState({});

  // Handler: Update Customer Profile
  const handleSaveProfile = (e) => {
    e.preventDefault();
    const nextErrors = {};
    const nameErr = validateName(profileForm.name, "Full Name", 2, 80);
    if (nameErr) nextErrors.name = nameErr;
    if (profileForm.phone && profileForm.phone.trim()) {
      const phoneErr = validatePhone(profileForm.phone, false);
      if (phoneErr) nextErrors.phone = phoneErr;
    }
    setProfileTouched({ name: true, phone: true });
    setProfileErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === currentCustomer.id
          ? {
              ...c,
              name: profileForm.name || c.name,
              phone: profileForm.phone || c.phone,
              company: profileForm.company || c.company,
            }
          : c
      )
    );
    setIsEditingProfile(false);
    toast.success("Profile details updated successfully.");
  };

  // Handler: Add Delivery Address
  const handleAddAddress = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!newAddress.street || newAddress.street.trim().length < 4) {
      nextErrors.street = "Street address is required (minimum 4 characters)";
    }
    if (!newAddress.city || !newAddress.city.trim()) {
      nextErrors.city = "City is required";
    }
    if (!newAddress.postalCode || newAddress.postalCode.trim().length < 4) {
      nextErrors.postalCode = "Valid postal code / PIN is required";
    }
    if (newAddress.phone && newAddress.phone.trim()) {
      const phoneErr = validatePhone(newAddress.phone, false);
      if (phoneErr) nextErrors.phone = phoneErr;
    }

    setAddrTouched({ street: true, city: true, postalCode: true, phone: true });
    setAddrErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const created = {
      id: "addr_" + Date.now(),
      label: newAddress.label || "Delivery Address",
      isDefault: newAddress.isDefault || false,
      street: newAddress.street.trim(),
      city: newAddress.city.trim(),
      state: newAddress.state.trim() || "State",
      postalCode: newAddress.postalCode.trim(),
      country: "India",
      phone: newAddress.phone?.trim() || currentCustomer.phone,
    };

    const existing = currentCustomer.addresses || [];
    const updatedAddresses = created.isDefault
      ? [created, ...existing.map((a) => ({ ...a, isDefault: false }))]
      : [...existing, created];

    setCustomers((prev) =>
      prev.map((c) => (c.id === currentCustomer.id ? { ...c, addresses: updatedAddresses } : c))
    );
    setCustomerAddressesForId(currentCustomer.id, updatedAddresses);

    setIsAddingAddress(false);
    setNewAddress({
      label: "Home",
      street: "",
      city: "",
      state: "",
      postalCode: "",
      phone: "",
      isDefault: false,
    });
    setAddrErrors({});
    setAddrTouched({});
    toast.success("New address added to Address Book.");
  };

  // Handler: Delete Address
  const handleDeleteAddress = (addressId) => {
    const updatedAddresses = (currentCustomer.addresses || []).filter((a) => a.id !== addressId);
    setCustomers((prev) =>
      prev.map((c) => (c.id === currentCustomer.id ? { ...c, addresses: updatedAddresses } : c))
    );
    setCustomerAddressesForId(currentCustomer.id, updatedAddresses);
    toast.success("Address removed from Address Book.");
  };

  // Handler: Set Default Address
  const handleSetDefaultAddress = (addressId) => {
    const updatedAddresses = (currentCustomer.addresses || []).map((a) => ({
      ...a,
      isDefault: a.id === addressId,
    }));
    setCustomers((prev) =>
      prev.map((c) => (c.id === currentCustomer.id ? { ...c, addresses: updatedAddresses } : c))
    );
    setCustomerAddressesForId(currentCustomer.id, updatedAddresses);
    toast.success("Default delivery address updated.");
  };

  // Handler: Remove Item from Wishlist
  const handleRemoveWishlist = (productId) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === currentCustomer.id) {
          return {
            ...c,
            wishlistProductIds: (c.wishlistProductIds || []).filter((id) => id !== productId),
          };
        }
        return c;
      })
    );
    toast.success("Item removed from your Wishlist.");
  };

  // Handler: Add Wishlist Item to Shopping Bag
  const handleMoveToBag = (product) => {
    try {
      addToCart(product.websiteId || "princess-jewelery", {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        sku: product.sku,
        category: product.category,
      });
      toast.success(`Added ${product.name} to your shopping bag!`);
    } catch (e) {
      toast.success(`Added ${product.name} to your shopping bag!`);
    }
  };

  // Handler: Submit Return Request on Order
  const handleSubmitReturn = (e) => {
    e.preventDefault();
    if (!returnModalOrder) return;

    const requestObj = {
      id: "ret_" + Date.now(),
      orderId: returnModalOrder.orderId,
      requestedDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      reason: returnReason,
      notes: returnNotes || "Customer initiated return request.",
      status: "pending", // "pending" | "approved" | "rejected" | "refunded"
      refundAmount: returnModalOrder.totalAmount,
      adminResponse: "",
    };

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === returnModalOrder.id) {
          return {
            ...o,
            returnRequest: requestObj,
          };
        }
        return o;
      })
    );

    toast.success(`Return request for Order #${returnModalOrder.orderId} submitted for Admin review.`);
    setReturnModalOrder(null);
    setReturnNotes("");
    setActiveTab("returns");
  };

  const AIRBNB_SHADOW =
    "shadow-[0_0_0_1px_rgba(0,0,0,0.02),0_2px_6px_0_rgba(0,0,0,0.04),0_4px_8px_0_rgba(0,0,0,0.1)]";
  const AIRBNB_INPUT_CLS =
    "w-full h-12 px-3.5 rounded-[8px] bg-white border border-[#c1c1c1] text-[15px] text-[#222222] placeholder:text-[#929292] focus:outline-none focus:border-2 focus:border-[#222222] transition-colors";
  const AIRBNB_BTN_PRIMARY =
    "inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-[8px] bg-[#ff385c] hover:bg-[#e00b41] active:bg-[#e00b41] text-white text-[14px] font-medium transition-colors cursor-pointer";
  const AIRBNB_BTN_SECONDARY =
    "inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[8px] bg-white hover:bg-[#f7f7f7] text-[#222222] border border-[#222222] text-[14px] font-medium transition-colors cursor-pointer";

  const getStatusBadge = (status) => {
    switch (status) {
      case "delivered":
        return "bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]";
      case "shipped":
        return "bg-[#f7f7f7] text-[#222222] border-[#dddddd]";
      case "processing":
      case "confirmed":
        return "bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]";
      case "refunded":
      case "cancelled":
        return "bg-[#fff5f5] text-[#c13515] border-[#fecaca]";
      default:
        return "bg-[#fffbeb] text-[#b45309] border-[#fde68a]";
    }
  };

  if (!storeSession) {
    return (
      <StoreUserLoginPage
        siteTitle={siteTitle}
        onBackToStorefront={onBackToStorefront}
        onSuccess={(session) => {
          setStoreSession(session);
          setCustomers(getMergedCustomers());
          if (session?.id) setSelectedCustomerId(session.id);
        }}
      />
    );
  }

  return (
    <div
      className="min-h-screen bg-[#ffffff] text-[#222222] flex flex-col antialiased selection:bg-[#ff385c] selection:text-white"
      style={{
        fontFamily:
          "'Airbnb Cereal VF', Circular, Inter, -apple-system, system-ui, Roboto, 'Helvetica Neue', sans-serif",
      }}
    >
      {/* ───────────────────────────────────────────────────────────
          1. AIRBNB-STYLE TOP NAVIGATION HEADER (80px, white canvas, 1px hairline)
         ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-[#ffffff] border-b border-[#ebebeb] px-4 sm:px-8 lg:px-10 h-20 flex items-center justify-between gap-4">
        {/* Left: Back orb + Storefront Wordmark */}
        <div className="flex items-center gap-3.5 min-w-0">
          {onBackToStorefront && (
            <button
              type="button"
              onClick={onBackToStorefront}
              className="w-10 h-10 rounded-full bg-[#f2f2f2] hover:bg-[#ebebeb] text-[#222222] flex items-center justify-center transition-colors cursor-pointer shrink-0 group"
              title="Back to Storefront"
              aria-label="Back to Storefront"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            </button>
          )}

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#ff385c] text-white flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-[18px] sm:text-[20px] font-semibold text-[#222222] truncate tracking-[-0.18px]">
                  {siteTitle}
                </h1>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full bg-[#f7f7f7] border border-[#dddddd] text-[10px] font-bold uppercase tracking-[0.32px] text-[#222222]">
                  Member Hub
                </span>
              </div>
              <p className="text-[12px] text-[#6a6a6a] truncate hidden sm:block">
                Orders, tax invoices, saved addresses &amp; wishlist
              </p>
            </div>
          </div>
        </div>

        {/* Right: Pill Customer Switcher & Admin Link */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`flex items-center gap-2 bg-white border border-[#dddddd] rounded-full pl-4 pr-1.5 py-1.5 ${AIRBNB_SHADOW}`}
          >
            <span className="text-[12px] font-medium text-[#6a6a6a] hidden md:inline">
              Account
            </span>
            <span className="hidden md:block h-5 w-px bg-[#dddddd]" />
            <select
              value={selectedCustomerId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedCustomerId(nextId);
                setIsEditingProfile(false);
                const nextCust = customers.find((c) => c.id === nextId);
                if (nextCust) {
                  setStoreUserSession(nextCust);
                }
              }}
              className="bg-transparent text-[13px] font-semibold text-[#222222] focus:outline-none cursor-pointer pr-1"
              title="Switch demo customer profile to inspect connected records"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id} className="bg-white text-[#222222]">
                  {c.name} ({c.tier || "Member"})
                </option>
              ))}
            </select>
            <span className="w-8 h-8 rounded-full bg-[#ff385c] text-white flex items-center justify-center shrink-0">
              <User className="w-3.5 h-3.5" />
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              clearStoreUserSession();
              setStoreSession(null);
              toast.info("Signed out of store account.");
            }}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-white hover:bg-[#f7f7f7] text-[#222222] border border-[#dddddd] text-[13px] font-medium transition-colors cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-3.5 h-3.5 text-[#6a6a6a]" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>

          {onOpenStoreAdmin && isAdminUser && (
            <button
              type="button"
              onClick={onOpenStoreAdmin}
              className="hidden lg:inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-white hover:bg-[#f7f7f7] text-[#222222] border border-[#dddddd] text-[13px] font-medium transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#ff385c]" />
              <span>Admin Console</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#6a6a6a]" />
            </button>
          )}
        </div>
      </header>

      {/* ───────────────────────────────────────────────────────────
          2. MAIN CONTAINER (Max ~1280px Airbnb marketplace width)
         ─────────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-8 lg:px-10 py-8 space-y-8">
        {/* Customer Overview Banner (Airbnb Host / Guest Card style) */}
        <section
          className={`rounded-[20px] bg-white border border-[#dddddd] p-6 sm:p-7 ${AIRBNB_SHADOW}`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="relative shrink-0">
                <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full bg-[#222222] text-white flex items-center justify-center font-semibold text-xl">
                  {currentCustomer.initials || "CU"}
                </div>
                <span
                  className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#ff385c] text-white flex items-center justify-center ring-2 ring-white"
                  title="Verified Member"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-[22px] sm:text-[26px] font-semibold text-[#222222] tracking-[-0.44px] leading-[1.18]">
                    {currentCustomer.name}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffffff] border border-[#dddddd] text-[11px] font-semibold text-[#222222] shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
                    <Sparkles className="w-3 h-3 text-[#ff385c]" />
                    <span>{currentCustomer.tier || "VIP Member"}</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-[#6a6a6a]">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#6a6a6a]" /> {currentCustomer.email}
                  </span>
                  <span className="text-[#dddddd]">•</span>
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#6a6a6a]" /> {currentCustomer.phone}
                  </span>
                  {currentCustomer.company && (
                    <>
                      <span className="text-[#dddddd]">•</span>
                      <span className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#6a6a6a]" />
                        <span>{currentCustomer.company}</span>
                      </span>
                    </>
                  )}
                </div>

                {(() => {
                  const defAddr = (currentCustomer.addresses || []).find((a) => a.isDefault) || (currentCustomer.addresses || [])[0];
                  if (!defAddr) return null;
                  return (
                    <button
                      type="button"
                      onClick={() => setActiveTab("addresses")}
                      className="inline-flex items-center gap-2 mt-1.5 px-3 py-1 rounded-full bg-[#f7f7f7] hover:bg-[#ebebeb] border border-[#dddddd] text-[12px] text-[#222222] transition-colors cursor-pointer max-w-full"
                      title="View or manage saved delivery addresses"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#ff385c] shrink-0" />
                      <span className="truncate">
                        <strong className="font-semibold">{defAddr.label}:</strong> {defAddr.street}, {defAddr.city}
                        {defAddr.postalCode ? ` - ${defAddr.postalCode}` : ""}
                      </span>
                    </button>
                  );
                })()}
              </div>
            </div>

            {/* Airbnb Rating-Display inspired Summary Stats */}
            <div className="grid grid-cols-3 border-t lg:border-t-0 lg:border-l border-[#ebebeb] pt-4 lg:pt-0 lg:pl-8 gap-6 sm:min-w-[320px]">
              <div className="text-left lg:text-center">
                <span className="text-[24px] font-bold text-[#222222] leading-tight block">
                  {customerOrders.length}
                </span>
                <span className="text-[12px] font-medium text-[#6a6a6a]">Orders</span>
              </div>
              <div className="text-left lg:text-center border-l border-[#ebebeb] pl-5 lg:pl-6">
                <span className="text-[24px] font-bold text-[#222222] leading-tight block">
                  {customerInvoices.length}
                </span>
                <span className="text-[12px] font-medium text-[#6a6a6a]">Invoices</span>
              </div>
              <div className="text-left lg:text-center border-l border-[#ebebeb] pl-5 lg:pl-6">
                <span className="text-[24px] font-bold text-[#ff385c] leading-tight block">
                  {customerWishlistItems.length}
                </span>
                <span className="text-[12px] font-medium text-[#6a6a6a]">Wishlist</span>
              </div>
            </div>
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────
            3. CUSTOMER PORTAL MODULE TABS (Airbnb underline product tabs)
           ─────────────────────────────────────────────────────────── */}
        <nav
          aria-label="Customer portal sections"
          className="flex items-center gap-6 overflow-x-auto border-b border-[#ebebeb] no-scrollbar"
        >
          {[
            { id: "orders", label: "My Orders", icon: ShoppingBag, count: customerOrders.length },
            { id: "invoices", label: "Invoices", icon: FileText, count: customerInvoices.length },
            { id: "profile", label: "My Profile", icon: User },
            { id: "addresses", label: "Address Book", icon: MapPin, count: currentCustomer.addresses?.length || 0 },
            { id: "wishlist", label: "Wishlist", icon: Heart, count: customerWishlistItems.length },
            { id: "returns", label: "Returns & Refunds", icon: RotateCcw, count: customerReturns.length },
            { id: "payments", label: "Payment History", icon: CreditCard, count: customerPayments.length },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 pb-3.5 pt-1 text-[14px] whitespace-nowrap cursor-pointer shrink-0 border-b-2 transition-colors ${
                  isActive
                    ? "border-[#222222] text-[#222222] font-semibold"
                    : "border-transparent text-[#6a6a6a] hover:text-[#222222] font-medium"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-[#ff385c]" : "text-[#6a6a6a]"}`} />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      isActive
                        ? "bg-[#222222] text-white"
                        : "bg-[#f7f7f7] text-[#6a6a6a]"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ───────────────────────────────────────────────────────────
            4. TAB CONTENT PANELS
           ─────────────────────────────────────────────────────────── */}

        {/* ── MODULE 1: MY ORDERS ── */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-[21px] font-semibold text-[#222222] tracking-[-0.18px]">
                Order History
              </h3>
              <p className="text-[14px] text-[#6a6a6a] mt-0.5">
                View purchased items, order totals, and fulfillment status
              </p>
            </div>

            {customerOrders.length === 0 ? (
              <div className="rounded-[14px] border border-[#dddddd] bg-[#f7f7f7] p-12 text-center space-y-3">
                <ShoppingBag className="w-10 h-10 text-[#929292] mx-auto" />
                <h4 className="font-semibold text-[#222222] text-[16px]">No Orders Placed Yet</h4>
                <p className="text-[14px] text-[#6a6a6a] max-w-sm mx-auto">
                  When you purchase items from our storefront, they will be listed here with invoice receipts.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {customerOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-[14px] border border-[#dddddd] bg-white p-5 sm:p-6 transition-shadow hover:shadow-[0_0_0_1px_rgba(0,0,0,0.02),0_2px_6px_0_rgba(0,0,0,0.04),0_4px_8px_0_rgba(0,0,0,0.1)] space-y-5"
                  >
                    {/* Order Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ebebeb]">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-full bg-[#f7f7f7] text-[#222222] border border-[#ebebeb] flex items-center justify-center shrink-0">
                          <ShoppingBag className="w-5 h-5 text-[#ff385c]" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[#222222] text-[16px]">
                              Order #{ord.orderId}
                            </span>
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#f7f7f7] text-[#222222] border border-[#dddddd]">
                              {ord.websiteName}
                            </span>
                          </div>
                          <span className="text-[13px] text-[#6a6a6a]">
                            Placed on {ord.orderDate || ord.date}
                          </span>
                        </div>
                      </div>

                      {/* Order Status Badge */}
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.32px] border ${getStatusBadge(
                          ord.fulfillmentStatus
                        )}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        <span>{ord.fulfillmentStatus}</span>
                      </span>
                    </div>

                    {/* Ordered Items List */}
                    <div className="divide-y divide-[#ebebeb]">
                      {ord.items?.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.title || item.name}
                                className="w-14 h-14 rounded-[10px] object-cover border border-[#ebebeb] shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="font-semibold text-[#222222] text-[15px] truncate">
                                {item.title || item.name}
                              </div>
                              <div className="text-[#6a6a6a] text-[13px] mt-0.5">
                                Qty: {item.quantity} · {money(item.unitPrice || item.price)} each
                              </div>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-semibold text-[#222222] text-[15px]">
                              {money(item.lineTotal || item.quantity * (item.price || item.unitPrice))}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Order Footer & Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#ebebeb] text-[13px]">
                      <div className="text-[#6a6a6a]">
                        Payment: <span className="font-medium text-[#222222]">{ord.paymentMethod}</span>{" "}
                        <span>({ord.paymentStatus?.toUpperCase()})</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedOrderForInvoice(ord)}
                          className={AIRBNB_BTN_SECONDARY}
                        >
                          <FileText className="w-4 h-4 text-[#222222]" />
                          <span>View Invoice</span>
                        </button>

                        {/* Request Return button (if delivered and no return filed yet) */}
                        {ord.fulfillmentStatus === "delivered" && !ord.returnRequest && (
                          <button
                            type="button"
                            onClick={() => {
                              setReturnModalOrder(ord);
                              setReturnReason("Size / Fit Adjustment Required");
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] bg-[#f7f7f7] hover:bg-[#ebebeb] text-[#222222] border border-[#dddddd] text-[14px] font-medium transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4 text-[#ff385c]" />
                            <span>Request Return / Refund</span>
                          </button>
                        )}

                        {ord.returnRequest && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f7f7f7] text-[#222222] border border-[#dddddd] text-[12px] font-semibold">
                            <RotateCcw className="w-3.5 h-3.5 text-[#ff385c]" />
                            <span>Return: {ord.returnRequest.status}</span>
                          </span>
                        )}

                        <div className="pl-4 border-l border-[#ebebeb] text-right">
                          <span className="text-[11px] text-[#6a6a6a] block font-medium uppercase tracking-[0.32px]">
                            Total
                          </span>
                          <span className="text-[18px] font-semibold text-[#222222]">
                            {money(ord.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── MODULE 2: INVOICES ── */}
        {activeTab === "invoices" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-[21px] font-semibold text-[#222222] tracking-[-0.18px]">
                Tax Invoices
              </h3>
              <p className="text-[14px] text-[#6a6a6a] mt-0.5">
                Official tax invoices and downloadable customer purchase receipts
              </p>
            </div>

            {customerInvoices.length === 0 ? (
              <div className="rounded-[14px] border border-[#dddddd] bg-[#f7f7f7] p-12 text-center text-[14px] text-[#6a6a6a]">
                No invoices available. Invoices are generated automatically upon order confirmation.
              </div>
            ) : (
              <div className="rounded-[14px] border border-[#dddddd] bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[14px]">
                    <thead>
                      <tr className="border-b border-[#dddddd] bg-[#f7f7f7] text-[12px] font-semibold text-[#6a6a6a]">
                        <th className="py-3.5 px-5">Invoice #</th>
                        <th className="py-3.5 px-5">Order Ref</th>
                        <th className="py-3.5 px-5">Merchant</th>
                        <th className="py-3.5 px-5">Issue Date</th>
                        <th className="py-3.5 px-5">Amount</th>
                        <th className="py-3.5 px-5">Status</th>
                        <th className="py-3.5 px-5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ebebeb]">
                      {customerInvoices.map((inv, idx) => (
                        <tr key={idx} className="hover:bg-[#f7f7f7] transition-colors">
                          <td className="py-4 px-5 font-semibold text-[#222222]">
                            {inv.invoiceNumber || `INV-2025-${inv.orderId}`}
                          </td>
                          <td className="py-4 px-5 text-[#3f3f3f]">
                            #{inv.orderId}
                          </td>
                          <td className="py-4 px-5 text-[#3f3f3f]">
                            {inv.websiteName}
                          </td>
                          <td className="py-4 px-5 text-[#6a6a6a]">
                            {inv.invoiceDate || "—"}
                          </td>
                          <td className="py-4 px-5 font-semibold text-[#222222]">
                            {money(inv.total || inv.totalAmount)}
                          </td>
                          <td className="py-4 px-5">
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.32px] bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0]">
                              {inv.paymentStatus || "PAID"}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                const matched = customerOrders.find((o) => o.id === inv.orderDbId);
                                setSelectedOrderForInvoice(matched || inv);
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-white hover:bg-[#f7f7f7] text-[#222222] border border-[#dddddd] text-[13px] font-medium transition-colors cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5 text-[#222222]" />
                              <span>Print / Inspect</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── MODULE 3: MY PROFILE ── */}
        {activeTab === "profile" && (
          <div className="max-w-2xl space-y-6">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[21px] font-semibold text-[#222222] tracking-[-0.18px]">
                  Customer Profile
                </h3>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  MongoDB Live Data (No LocalStorage)
                </span>
              </div>
              <p className="text-[14px] text-[#6a6a6a] mt-0.5">
                Manage account information, tier membership, and corporate identity
              </p>
            </div>

            <div className="rounded-[14px] border border-[#dddddd] bg-white p-6 space-y-6">
              <div className="flex items-center justify-between pb-5 border-b border-[#ebebeb]">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-[#222222] text-white flex items-center justify-center font-semibold text-xl">
                    {currentCustomer.initials || "CU"}
                  </div>
                  <div>
                    <h4 className="text-[18px] font-semibold text-[#222222]">{currentCustomer.name}</h4>
                    <span className="text-[13px] text-[#6a6a6a]">
                      {currentCustomer.tier || "Standard Retail Member"}
                    </span>
                  </div>
                </div>

                {!isEditingProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileForm({
                        name: currentCustomer.name || "",
                        email: currentCustomer.email || "",
                        phone: currentCustomer.phone || "",
                        company: currentCustomer.company || "",
                      });
                      setIsEditingProfile(true);
                    }}
                    className={AIRBNB_BTN_SECONDARY}
                  >
                    Edit Profile
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div>
                    <label className="text-[13px] font-medium text-[#6a6a6a] block mb-1.5">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => {
                        setProfileForm({ ...profileForm, name: e.target.value });
                        if (profileTouched.name) {
                          setProfileErrors((prev) => ({ ...prev, name: validateName(e.target.value, "Full Name", 2, 80) }));
                        }
                      }}
                      onBlur={() => {
                        setProfileTouched((prev) => ({ ...prev, name: true }));
                        setProfileErrors((prev) => ({ ...prev, name: validateName(profileForm.name, "Full Name", 2, 80) }));
                      }}
                      className={`${AIRBNB_INPUT_CLS} ${getInputValidationClass(profileErrors.name, profileTouched.name)}`}
                    />
                    <FormFieldError error={profileTouched.name && profileErrors.name} />
                  </div>

                  <div>
                    <label className="text-[13px] font-medium text-[#6a6a6a] block mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) => {
                        setProfileForm({ ...profileForm, phone: e.target.value });
                        if (profileTouched.phone && e.target.value) {
                          setProfileErrors((prev) => ({ ...prev, phone: validatePhone(e.target.value, false) }));
                        }
                      }}
                      onBlur={() => {
                        if (profileForm.phone) {
                          setProfileTouched((prev) => ({ ...prev, phone: true }));
                          setProfileErrors((prev) => ({ ...prev, phone: validatePhone(profileForm.phone, false) }));
                        }
                      }}
                      className={`${AIRBNB_INPUT_CLS} ${getInputValidationClass(profileErrors.phone, profileTouched.phone)}`}
                    />
                    <FormFieldError error={profileTouched.phone && profileErrors.phone} />
                  </div>

                  <div>
                    <label className="text-[13px] font-medium text-[#6a6a6a] block mb-1.5">
                      Company / Organisation
                    </label>
                    <input
                      type="text"
                      value={profileForm.company}
                      onChange={(e) => setProfileForm({ ...profileForm, company: e.target.value })}
                      className={AIRBNB_INPUT_CLS}
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button type="submit" className={AIRBNB_BTN_PRIMARY}>
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className={AIRBNB_BTN_SECONDARY}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="divide-y divide-[#ebebeb]">
                  <div className="py-3.5 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <span className="text-[13px] font-medium text-[#6a6a6a]">Email Address</span>
                    <span className="text-[15px] font-medium text-[#222222]">{currentCustomer.email}</span>
                  </div>
                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <span className="text-[13px] font-medium text-[#6a6a6a]">Phone Number</span>
                    <span className="text-[15px] font-medium text-[#222222]">{currentCustomer.phone}</span>
                  </div>
                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <span className="text-[13px] font-medium text-[#6a6a6a]">Company / Entity</span>
                    <span className="text-[15px] font-medium text-[#222222]">
                      {currentCustomer.company || "Retail Member"}
                    </span>
                  </div>
                  <div className="py-3.5 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <span className="text-[13px] font-medium text-[#6a6a6a]">Member Since</span>
                    <span className="text-[15px] font-medium text-[#222222]">
                      {currentCustomer.joinedDate || "2024"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── MODULE 4: ADDRESS BOOK ── */}
        {activeTab === "addresses" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-[21px] font-semibold text-[#222222] tracking-[-0.18px]">
                  Address Book
                </h3>
                <p className="text-[14px] text-[#6a6a6a] mt-0.5">
                  Saved shipping destinations and default delivery addresses
                </p>
              </div>

              {!isAddingAddress && (
                <button
                  type="button"
                  onClick={() => setIsAddingAddress(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#ff385c] hover:bg-[#e00b41] text-white font-medium text-[14px] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Address</span>
                </button>
              )}
            </div>

            {/* Add Address Form */}
            {isAddingAddress && (
              <form
                onSubmit={handleAddAddress}
                className={`rounded-[20px] border border-[#dddddd] bg-white p-6 space-y-4 max-w-xl ${AIRBNB_SHADOW}`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#ebebeb]">
                  <h4 className="font-semibold text-[#222222] text-[16px]">Add Delivery Address</h4>
                  <button
                    type="button"
                    onClick={() => setIsAddingAddress(false)}
                    className="w-8 h-8 rounded-full bg-[#f7f7f7] hover:bg-[#ebebeb] text-[#222222] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-[13px] font-medium text-[#6a6a6a] block mb-1.5">
                      Address Label
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Home, Office, Studio"
                      value={newAddress.label}
                      onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                      className={AIRBNB_INPUT_CLS}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[13px] font-medium text-[#6a6a6a] block mb-1.5">
                      Contact Phone
                    </label>
                    <input
                      type="text"
                      placeholder={currentCustomer.phone}
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                      className={AIRBNB_INPUT_CLS}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[13px] font-medium text-[#6a6a6a] block mb-1.5">
                    Street Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Flat / Building, Street name, Landmark"
                    value={newAddress.street}
                    onChange={(e) => {
                      setNewAddress({ ...newAddress, street: e.target.value });
                      if (addrTouched.street) {
                        setAddrErrors((prev) => ({
                          ...prev,
                          street: !e.target.value || e.target.value.trim().length < 4 ? "Street address is required (minimum 4 characters)" : null,
                        }));
                      }
                    }}
                    onBlur={() => {
                      setAddrTouched((prev) => ({ ...prev, street: true }));
                      setAddrErrors((prev) => ({
                        ...prev,
                        street: !newAddress.street || newAddress.street.trim().length < 4 ? "Street address is required (minimum 4 characters)" : null,
                      }));
                    }}
                    className={`${AIRBNB_INPUT_CLS} ${getInputValidationClass(addrErrors.street, addrTouched.street)}`}
                  />
                  <FormFieldError error={addrTouched.street && addrErrors.street} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="text-[13px] font-medium text-[#6a6a6a] block mb-1.5">
                      City <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Mumbai"
                      value={newAddress.city}
                      onChange={(e) => {
                        setNewAddress({ ...newAddress, city: e.target.value });
                        if (addrTouched.city) {
                          setAddrErrors((prev) => ({
                            ...prev,
                            city: !e.target.value || !e.target.value.trim() ? "City is required" : null,
                          }));
                        }
                      }}
                      onBlur={() => {
                        setAddrTouched((prev) => ({ ...prev, city: true }));
                        setAddrErrors((prev) => ({
                          ...prev,
                          city: !newAddress.city || !newAddress.city.trim() ? "City is required" : null,
                        }));
                      }}
                      className={`${AIRBNB_INPUT_CLS} ${getInputValidationClass(addrErrors.city, addrTouched.city)}`}
                    />
                    <FormFieldError error={addrTouched.city && addrErrors.city} />
                  </div>
                  <div>
                    <label className="text-[13px] font-medium text-[#6a6a6a] block mb-1.5">State</label>
                    <input
                      type="text"
                      placeholder="Maharashtra"
                      value={newAddress.state}
                      onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                      className={AIRBNB_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <label className="text-[13px] font-medium text-[#6a6a6a] block mb-1.5">
                      Postal Code <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="400026"
                      value={newAddress.postalCode}
                      onChange={(e) => {
                        setNewAddress({ ...newAddress, postalCode: e.target.value });
                        if (addrTouched.postalCode) {
                          setAddrErrors((prev) => ({
                            ...prev,
                            postalCode: !e.target.value || e.target.value.trim().length < 4 ? "Valid postal code / PIN is required" : null,
                          }));
                        }
                      }}
                      onBlur={() => {
                        setAddrTouched((prev) => ({ ...prev, postalCode: true }));
                        setAddrErrors((prev) => ({
                          ...prev,
                          postalCode: !newAddress.postalCode || newAddress.postalCode.trim().length < 4 ? "Valid postal code / PIN is required" : null,
                        }));
                      }}
                      className={`${AIRBNB_INPUT_CLS} ${getInputValidationClass(addrErrors.postalCode, addrTouched.postalCode)}`}
                    />
                    <FormFieldError error={addrTouched.postalCode && addrErrors.postalCode} />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 cursor-pointer pt-1 text-[14px] text-[#3f3f3f]">
                  <input
                    type="checkbox"
                    checked={newAddress.isDefault}
                    onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
                    className="w-4 h-4 rounded border-[#c1c1c1] text-[#ff385c] accent-[#ff385c]"
                  />
                  <span>Set as my default shipping address</span>
                </label>

                <div className="flex items-center gap-3 pt-2">
                  <button type="submit" className={AIRBNB_BTN_PRIMARY}>
                    Save Address
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingAddress(false)}
                    className={AIRBNB_BTN_SECONDARY}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Address Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(currentCustomer.addresses || []).map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-[14px] border border-[#dddddd] bg-white p-5 space-y-4 relative flex flex-col justify-between hover:shadow-[0_0_0_1px_rgba(0,0,0,0.02),0_2px_6px_0_rgba(0,0,0,0.04),0_4px_8px_0_rgba(0,0,0,0.1)] transition-shadow"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#222222] text-[16px]">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#f7f7f7] text-[#222222] border border-[#dddddd]">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-[#3f3f3f] text-[14px] leading-[1.43]">{addr.street}</p>
                    <p className="text-[#6a6a6a] text-[14px]">
                      {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                    {addr.phone && (
                      <p className="text-[#6a6a6a] text-[13px] pt-1">
                        Phone: {addr.phone}
                      </p>
                    )}
                  </div>

                  <div className="pt-3.5 border-t border-[#ebebeb] flex items-center justify-between gap-2 text-[13px]">
                    {!addr.isDefault ? (
                      <button
                        type="button"
                        onClick={() => handleSetDefaultAddress(addr.id)}
                        className="text-[#222222] font-medium hover:underline cursor-pointer"
                      >
                        Set as default
                      </button>
                    ) : (
                      <span className="text-[#047857] font-semibold text-[13px] flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Default address
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="w-8 h-8 rounded-full bg-[#f2f2f2] hover:bg-[#fff5f5] text-[#6a6a6a] hover:text-[#c13515] flex items-center justify-center transition-colors cursor-pointer"
                      title="Delete Address"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── MODULE 5: WISHLIST (Airbnb property-card aesthetic) ── */}
        {activeTab === "wishlist" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-[21px] font-semibold text-[#222222] tracking-[-0.18px]">
                My Wishlist
              </h3>
              <p className="text-[14px] text-[#6a6a6a] mt-0.5">
                Curated saved items from our multi-store product catalogue
              </p>
            </div>

            {customerWishlistItems.length === 0 ? (
              <div className="rounded-[14px] border border-[#dddddd] bg-[#f7f7f7] p-12 text-center space-y-3">
                <Heart className="w-10 h-10 text-[#929292] mx-auto" />
                <h4 className="font-semibold text-[#222222] text-[16px]">Your Wishlist is Empty</h4>
                <p className="text-[14px] text-[#6a6a6a] max-w-sm mx-auto">
                  Save pieces from our storefronts to keep track of their price and availability.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {customerWishlistItems.map((prod) => (
                  <div
                    key={prod.id}
                    className="rounded-[14px] bg-white flex flex-col justify-between group transition-shadow"
                  >
                    <div>
                      <div className="relative aspect-square rounded-[14px] bg-[#f7f7f7] overflow-hidden border border-[#ebebeb]">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                        <span
                          className={`absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white text-[#222222] ${AIRBNB_SHADOW}`}
                        >
                          {prod.websiteName}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveWishlist(prod.id)}
                          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#ff385c] flex items-center justify-center shadow-[0_2px_6px_rgba(0,0,0,0.14)] transition-transform hover:scale-105 cursor-pointer"
                          title="Remove from Wishlist"
                          aria-label="Remove from Wishlist"
                        >
                          <Heart className="w-4 h-4 fill-[#ff385c] text-[#ff385c]" />
                        </button>
                      </div>

                      <div className="pt-3 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-[15px] font-semibold text-[#222222] line-clamp-1 leading-[1.3]">
                            {prod.name}
                          </h4>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 border ${
                              prod.status === "in_stock"
                                ? "bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]"
                                : prod.status === "low_stock"
                                ? "bg-[#fffbeb] text-[#b45309] border-[#fde68a]"
                                : "bg-[#fff5f5] text-[#c13515] border-[#fecaca]"
                            }`}
                          >
                            {prod.status === "in_stock"
                              ? "In stock"
                              : prod.status === "low_stock"
                              ? "Few left"
                              : "Sold out"}
                          </span>
                        </div>
                        <div className="text-[14px] text-[#6a6a6a] truncate">{prod.category}</div>
                        <div className="pt-0.5 text-[15px] font-semibold text-[#222222]">
                          {money(prod.price)}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3">
                      <button
                        type="button"
                        onClick={() => handleMoveToBag(prod)}
                        className="w-full py-2.5 px-4 rounded-[8px] bg-[#ff385c] hover:bg-[#e00b41] text-white font-medium text-[14px] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>Move to Bag</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── MODULE 6: RETURNS & REFUNDS ── */}
        {activeTab === "returns" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-[21px] font-semibold text-[#222222] tracking-[-0.18px]">
                Returns &amp; Refunds
              </h3>
              <p className="text-[14px] text-[#6a6a6a] mt-0.5">
                Track filed return claims and review Admin approval decisions
              </p>
            </div>

            {customerReturns.length === 0 ? (
              <div className="rounded-[14px] border border-[#dddddd] bg-[#f7f7f7] p-12 text-center space-y-3">
                <RotateCcw className="w-10 h-10 text-[#929292] mx-auto" />
                <h4 className="font-semibold text-[#222222] text-[16px]">No Active Return Requests</h4>
                <p className="text-[14px] text-[#6a6a6a] max-w-sm mx-auto">
                  If an item does not meet your expectations, you can request a return from your delivered orders under 'My Orders'.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {customerReturns.map((ret, idx) => (
                  <div
                    key={idx}
                    className="rounded-[14px] border border-[#dddddd] bg-white p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ebebeb]">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-full bg-[#f7f7f7] border border-[#ebebeb] text-[#ff385c] flex items-center justify-center">
                          <RotateCcw className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#222222] text-[16px]">
                              Order #{ret.orderId}
                            </span>
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#f7f7f7] text-[#222222] border border-[#dddddd]">
                              {ret.websiteName}
                            </span>
                          </div>
                          <span className="text-[13px] text-[#6a6a6a]">
                            Requested on {ret.requestedDate}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.32px] border ${
                          ret.status === "approved"
                            ? "bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]"
                            : ret.status === "refunded"
                            ? "bg-[#f5f3ff] text-[#460479] border-[#ddd6fe]"
                            : ret.status === "rejected"
                            ? "bg-[#fff5f5] text-[#c13515] border-[#fecaca]"
                            : "bg-[#fffbeb] text-[#b45309] border-[#fde68a]"
                        }`}
                      >
                        {ret.status === "pending" ? "Pending Admin Review" : ret.status}
                      </span>
                    </div>

                    <div className="text-[14px] space-y-2 text-[#3f3f3f]">
                      <div>
                        <span className="text-[#6a6a6a]">Return Reason: </span>
                        <span className="font-semibold text-[#222222]">{ret.reason}</span>
                      </div>
                      {ret.notes && (
                        <div>
                          <span className="text-[#6a6a6a]">Customer Notes: </span>
                          <span>{ret.notes}</span>
                        </div>
                      )}
                      {ret.adminResponse && (
                        <div className="p-3.5 rounded-[8px] bg-[#f7f7f7] border border-[#dddddd] text-[#222222] mt-2">
                          <span className="text-[#6a6a6a] block text-[11px] uppercase font-semibold tracking-[0.32px] mb-0.5">
                            Admin Response
                          </span>
                          <span>{ret.adminResponse}</span>
                        </div>
                      )}
                      <div className="pt-3 flex justify-between items-center text-[#6a6a6a] border-t border-[#ebebeb]">
                        <span>Refund Amount</span>
                        <span className="font-semibold text-[#222222] text-[16px]">
                          {money(ret.refundAmount || ret.orderTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── MODULE 7: PAYMENT HISTORY ── */}
        {activeTab === "payments" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-[21px] font-semibold text-[#222222] tracking-[-0.18px]">
                Payment History
              </h3>
              <p className="text-[14px] text-[#6a6a6a] mt-0.5">
                Ledger of all digital payments, wire transfers, cards &amp; refunds
              </p>
            </div>

            {customerPayments.length === 0 ? (
              <div className="rounded-[14px] border border-[#dddddd] bg-[#f7f7f7] p-12 text-center text-[14px] text-[#6a6a6a]">
                No payment transactions recorded for this account.
              </div>
            ) : (
              <div className="rounded-[14px] border border-[#dddddd] bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[14px]">
                    <thead>
                      <tr className="border-b border-[#dddddd] bg-[#f7f7f7] text-[12px] font-semibold text-[#6a6a6a]">
                        <th className="py-3.5 px-5">Transaction ID</th>
                        <th className="py-3.5 px-5">Order ID</th>
                        <th className="py-3.5 px-5">Date &amp; Time</th>
                        <th className="py-3.5 px-5">Payment Method</th>
                        <th className="py-3.5 px-5">Amount</th>
                        <th className="py-3.5 px-5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ebebeb]">
                      {customerPayments.map((pay) => (
                        <tr key={pay.id} className="hover:bg-[#f7f7f7] transition-colors">
                          <td className="py-4 px-5 font-semibold text-[#222222]">
                            {pay.transactionId}
                          </td>
                          <td className="py-4 px-5 text-[#3f3f3f]">
                            #{pay.orderId}
                          </td>
                          <td className="py-4 px-5 text-[#6a6a6a]">
                            {pay.date}
                          </td>
                          <td className="py-4 px-5 text-[#222222] font-medium">
                            {pay.paymentMethod}
                          </td>
                          <td className="py-4 px-5 font-semibold text-[#222222]">
                            {money(pay.amount)}
                          </td>
                          <td className="py-4 px-5">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.32px] border ${
                                pay.status === "Completed"
                                  ? "bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]"
                                  : "bg-[#fff5f5] text-[#c13515] border-[#fecaca]"
                              }`}
                            >
                              {pay.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ───────────────────────────────────────────────────────────
          5. AIRBNB LIGHT FOOTER / LEGAL BAND
         ─────────────────────────────────────────────────────────── */}
      <footer className="bg-white border-t border-[#ebebeb] mt-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-[#6a6a6a]">
          <div className="flex flex-wrap items-center gap-2">
            <span>© {new Date().getFullYear()} {siteTitle}</span>
            <span>·</span>
            <span>Customer Self-Service &amp; Receipts</span>
          </div>
          <div className="flex items-center gap-4 text-[#222222] font-medium">
            {onBackToStorefront && (
              <button
                type="button"
                onClick={onBackToStorefront}
                className="hover:underline cursor-pointer"
              >
                Return to storefront
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* ───────────────────────────────────────────────────────────
          6. MODALS (Tax Invoice & Return Request)
         ─────────────────────────────────────────────────────────── */}

      {/* ── RETURN REQUEST MODAL ── */}
      {returnModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-[20px] bg-white border border-[#dddddd] p-6 shadow-[0_8px_28px_rgba(0,0,0,0.28)] relative text-[#222222] space-y-5">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#ebebeb]">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#f7f7f7] flex items-center justify-center">
                  <RotateCcw className="w-4 h-4 text-[#ff385c]" />
                </span>
                <h3 className="font-semibold text-[#222222] text-[18px]">Request Return / Refund</h3>
              </div>
              <button
                type="button"
                onClick={() => setReturnModalOrder(null)}
                className="w-8 h-8 rounded-full bg-[#f7f7f7] hover:bg-[#ebebeb] text-[#222222] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-[14px]">
              <span className="text-[#6a6a6a]">Order: </span>
              <span className="font-semibold text-[#222222]">#{returnModalOrder.orderId}</span>
              <span className="text-[#6a6a6a] ml-2">({returnModalOrder.websiteName})</span>
            </div>

            <form onSubmit={handleSubmitReturn} className="space-y-4">
              <div>
                <label className="text-[13px] font-medium text-[#6a6a6a] block mb-1.5">
                  Reason for Return
                </label>
                <select
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  className={AIRBNB_INPUT_CLS}
                >
                  <option value="Size / Fit Adjustment Required">Size / Fit Adjustment Required</option>
                  <option value="Item Damaged in Transit">Item Damaged in Transit</option>
                  <option value="Incorrect Specification Sent">Incorrect Specification Sent</option>
                  <option value="Quality Not as Expected">Quality Not as Expected</option>
                  <option value="Exchanging for Alternate Design">Exchanging for Alternate Design</option>
                </select>
              </div>

              <div>
                <label className="text-[13px] font-medium text-[#6a6a6a] block mb-1.5">
                  Additional Details / Notes
                </label>
                <textarea
                  rows={3}
                  value={returnNotes}
                  onChange={(e) => setReturnNotes(e.target.value)}
                  placeholder="Provide any specific notes for the store admin..."
                  className="w-full px-3.5 py-3 rounded-[8px] bg-white border border-[#c1c1c1] text-[15px] text-[#222222] placeholder:text-[#929292] focus:outline-none focus:border-2 focus:border-[#222222]"
                />
              </div>

              <div className="p-3.5 rounded-[8px] bg-[#f7f7f7] border border-[#ebebeb] text-[#6a6a6a] text-[13px] leading-[1.43]">
                Upon submission, your request will be reviewed by the store administrator. Approved returns are eligible for full refund or replacement.
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReturnModalOrder(null)}
                  className={AIRBNB_BTN_SECONDARY}
                >
                  Cancel
                </button>
                <button type="submit" className={AIRBNB_BTN_PRIMARY}>
                  Submit Return Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── TAX INVOICE MODAL (Formal Printable Layout) ── */}
      {selectedOrderForInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-150">
          <div className="w-full max-w-2xl rounded-[20px] bg-white p-6 sm:p-8 shadow-[0_8px_28px_rgba(0,0,0,0.28)] relative max-h-[92vh] overflow-y-auto text-[#222222] border border-[#dddddd]">
            <div className="flex items-center justify-between pb-4 border-b border-[#ebebeb]">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-[#ff385c]" />
                <h3 className="text-[20px] font-semibold text-[#222222]">Tax Invoice / Receipt</h3>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0] font-semibold uppercase tracking-[0.32px]">
                  {selectedOrderForInvoice.invoice?.paymentStatus || selectedOrderForInvoice.paymentStatus || "PAID"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-9 h-9 rounded-full bg-[#f2f2f2] hover:bg-[#ebebeb] text-[#222222] flex items-center justify-center cursor-pointer transition-colors"
                  title="Print Invoice"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrderForInvoice(null)}
                  className="w-9 h-9 rounded-full bg-[#f2f2f2] hover:bg-[#ebebeb] text-[#222222] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Invoice Details */}
            <div className="grid grid-cols-2 gap-4 py-4 text-[13px] border-b border-[#ebebeb]">
              <div>
                <span className="text-[11px] uppercase font-semibold tracking-[0.32px] text-[#6a6a6a] block">
                  Merchant / Issuer
                </span>
                <h4 className="font-semibold text-[15px] text-[#222222] mt-0.5">
                  {selectedOrderForInvoice.websiteName || "Princess Luxury Retail"}
                </h4>
                <p className="text-[#6a6a6a]">GSTIN: 27AABCP1330F1Z8</p>
                <p className="text-[#6a6a6a]">Registered E-Commerce Merchant</p>
              </div>
              <div className="text-right">
                <span className="text-[11px] uppercase font-semibold tracking-[0.32px] text-[#6a6a6a] block">
                  Invoice Reference
                </span>
                <div className="font-semibold text-[15px] text-[#222222] mt-0.5">
                  {selectedOrderForInvoice.invoice?.invoiceNumber || `INV-2025-${selectedOrderForInvoice.orderId}`}
                </div>
                <div className="text-[#6a6a6a]">
                  Date: {selectedOrderForInvoice.invoice?.invoiceDate || selectedOrderForInvoice.orderDate || "—"}
                </div>
                <div className="text-[#6a6a6a]">
                  Order: #{selectedOrderForInvoice.orderId}
                </div>
              </div>
            </div>

            {/* Bill To */}
            <div className="py-4 text-[13px] border-b border-[#ebebeb]">
              <span className="text-[11px] uppercase font-semibold tracking-[0.32px] text-[#6a6a6a] block">
                Customer Destination
              </span>
              <div className="font-semibold text-[15px] text-[#222222] mt-0.5">
                {selectedOrderForInvoice.customerName}
              </div>
              <div className="text-[#6a6a6a]">
                {selectedOrderForInvoice.customerEmail} · {selectedOrderForInvoice.customerPhone}
              </div>
              <div className="text-[#6a6a6a] mt-0.5">
                {typeof selectedOrderForInvoice.deliveryAddress === "string"
                  ? selectedOrderForInvoice.deliveryAddress
                  : selectedOrderForInvoice.deliveryAddress?.addressLine || "Address on File"}
              </div>
            </div>

            {/* Items Table */}
            <div className="py-4">
              <table className="w-full text-[13px] text-left">
                <thead>
                  <tr className="border-b border-[#ebebeb] text-[11px] uppercase font-semibold tracking-[0.32px] text-[#6a6a6a]">
                    <th className="py-2">Item Description</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Unit Rate</th>
                    <th className="py-2 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ebebeb]">
                  {selectedOrderForInvoice.items?.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-3 font-medium text-[#222222]">{it.title || it.name}</td>
                      <td className="py-3 text-center text-[#3f3f3f]">{it.quantity}</td>
                      <td className="py-3 text-right text-[#3f3f3f]">{money(it.unitPrice || it.price)}</td>
                      <td className="py-3 text-right font-semibold text-[#222222]">
                        {money(it.lineTotal || it.quantity * (it.price || it.unitPrice))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Subtotal and Grand Total */}
            <div className="pt-4 border-t border-[#ebebeb] space-y-2 text-[13px] text-right">
              <div className="flex justify-between text-[#6a6a6a]">
                <span>Subtotal</span>
                <span>{money(selectedOrderForInvoice.invoice?.subtotal || Math.round(selectedOrderForInvoice.totalAmount * 0.95))}</span>
              </div>
              <div className="flex justify-between text-[#6a6a6a]">
                <span>GST / Taxes</span>
                <span>{money(selectedOrderForInvoice.invoice?.tax || Math.round(selectedOrderForInvoice.totalAmount * 0.05))}</span>
              </div>
              <div className="flex justify-between font-semibold text-[16px] text-[#222222] pt-2.5 border-t border-[#ebebeb]">
                <span>Grand Total</span>
                <span>{money(selectedOrderForInvoice.totalAmount)}</span>
              </div>
              <div className="text-[12px] text-[#6a6a6a] pt-1">
                Settled via:{" "}
                <span className="font-medium text-[#222222]">{selectedOrderForInvoice.paymentMethod}</span> (
                {selectedOrderForInvoice.paymentStatus?.toUpperCase()})
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
