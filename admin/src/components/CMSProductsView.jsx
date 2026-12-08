import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import {
  Package,
  Search,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Plus,
  Minus,
  RefreshCw,
  Building2,
  ChevronDown,
  Check,
  X,
  Upload,
  Download,
  Trash2,
  Tag,
  Layers,
  Sparkles,
  Star,
  ExternalLink,
  Pencil,
  Flame,
  Rocket,
  Clock,
  Calendar,
  Percent,
} from "lucide-react";
import AdminCategoryManager from "@shared/components/AdminCategoryManager.jsx";
import ProductPricingModal from "@shared/components/ProductPricingModal.jsx";
import DarkDropdown from "@shared/components/DarkDropdown.jsx";
import { fetchCategories, fetchPackageStatus, uploadImageFile } from "@shared/utils/ecommerceApi.js";
import { toast } from "@shared/utils/toast.js";
import {
  validateName,
  validatePrice,
  validateStock,
  validateUrl,
  validateSelection,
} from "@shared/utils/formValidation.js";
import {
  FormFieldError,
  getInputValidationClass,
} from "@shared/components/FormFieldError.jsx";

export default function CMSProductsView({
  products = [],
  websites = [],
  onUpdateStock,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  currentUser,
  darkMode = false,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedWebsite, setSelectedWebsite] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all"); // "all" | "in_stock" | "low_stock" | "out_of_stock"
  const [editingStockId, setEditingStockId] = useState(null);
  const [tempStockValue, setTempStockValue] = useState("");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [activeTab, setActiveTab] = useState("products"); // "products" | "categories"
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [dbCategories, setDbCategories] = useState([]);
  const [packageStatus, setPackageStatus] = useState(null);

  const activeSiteId = selectedWebsite !== "all" ? selectedWebsite : websites[0]?.id || "site_voltix_electronics";

  const reloadPackage = useCallback(async () => {
    try {
      const res = await fetchPackageStatus(activeSiteId);
      if (res?.success) setPackageStatus(res);
    } catch (_) {}
  }, [activeSiteId]);

  useEffect(() => {
    reloadPackage();
  }, [reloadPackage]);

  useEffect(() => {
    let isMounted = true;
    fetchCategories(activeSiteId, true)
      .then((cats) => {
        if (isMounted && Array.isArray(cats)) setDbCategories(cats);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [activeSiteId]);

  const [newProd, setNewProd] = useState({
    name: "",
    brand: "",
    sku: "",
    category: "",
    subcategory: "",
    websiteId: websites[0]?.id || "site_voltix_electronics",
    price: "",
    mrpPrice: "",
    discountPercent: 0,
    stock: "15",
    minStock: "5",
    image: "",
    rating: "4.5",
    status: "active",
    description: "",
    // Product Visibility & Promotions
    dealOfTheDay: false,
    whatsHot: false,
    latestLaunches: false,
    regularProduct: true,
    // Deal Details
    dealDiscount: "",
    dealPrice: "",
    dealStartDate: "",
    dealExpiryDate: "",
    dealBadge: "",
    // Badges & Display Priority
    promotionalBadge: "",
    hotDisplayPriority: "0",
    launchDisplayPriority: "0",
  });
  const fileInputRef = useRef(null);

  const uniqueCategories = useMemo(() => {
    const set = new Set();
    dbCategories.forEach((c) => {
      if (c.name) set.add(c.name);
    });
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }, [dbCategories, products]);

  // Selected category in Add Product Form to derive subcategories
  const activeFormCategory = useMemo(() => {
    return dbCategories.find((c) => c.name?.toLowerCase() === (newProd.category || "").toLowerCase());
  }, [dbCategories, newProd.category]);

  // Infinite Scroll state: initial 4 items (as visible in screenshot)
  const INITIAL_BATCH_SIZE = 4;
  const BATCH_INCREMENT = 4;
  const [displayCount, setDisplayCount] = useState(INITIAL_BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const sentinelRef = useRef(null);
  const tableContainerRef = useRef(null);

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        prod.name.toLowerCase().includes(q) ||
        prod.sku.toLowerCase().includes(q) ||
        prod.category.toLowerCase().includes(q) ||
        prod.websiteName.toLowerCase().includes(q);

      const matchesWebsite =
        selectedWebsite === "all" || prod.websiteId === selectedWebsite;

      const matchesCategory =
        selectedCategory === "all" || prod.category === selectedCategory;

      const matchesStatus =
        selectedStatus === "all" || prod.status === selectedStatus;

      return matchesSearch && matchesWebsite && matchesCategory && matchesStatus;
    });
  }, [products, searchQuery, selectedWebsite, selectedCategory, selectedStatus]);

  // Reset infinite scroll display count on search or filter changes
  useEffect(() => {
    setDisplayCount(INITIAL_BATCH_SIZE);
  }, [searchQuery, selectedWebsite, selectedCategory, selectedStatus]);

  const handleOpenAddModal = () => {
    // Check if store limit has been reached
    if (packageStatus && packageStatus.activeProductsCount >= packageStatus.productLimit) {
      toast.info(`You have reached the ${packageStatus.productLimit}-product limit. Upgrade your store package to add more.`);
      setIsPricingModalOpen(true);
      return;
    }

    setEditingProduct(null);
    const defaultCat = dbCategories[0]?.name || uniqueCategories[0] || "Electronics";
    setNewProd({
      name: "",
      brand: "",
      sku: "",
      category: defaultCat,
      subcategory: "",
      websiteId: selectedWebsite !== "all" ? selectedWebsite : websites[0]?.id || "site_voltix_electronics",
      price: "",
      mrpPrice: "",
      discountPercent: 0,
      stock: "15",
      minStock: "5",
      image: "",
      rating: "4.5",
      status: "active",
      description: "",
      dealOfTheDay: false,
      whatsHot: false,
      latestLaunches: false,
      regularProduct: true,
      dealDiscount: "",
      dealPrice: "",
      dealStartDate: "",
      dealExpiryDate: "",
      dealBadge: "",
      promotionalBadge: "",
      hotDisplayPriority: "0",
      launchDisplayPriority: "0",
    });
    setAddModalOpen(true);
    setProductErrors({});
    setProductTouched({});
  };

  const handleOpenEditModal = (prod) => {
    setEditingProduct(prod);
    setProductErrors({});
    setProductTouched({});
    const pPrice = Number(prod.price || 0);
    const pMrp = Number(prod.mrpPrice || prod.mrp || 0);
    const disc = pMrp > pPrice && pMrp > 0 ? Math.round(((pMrp - pPrice) / pMrp) * 100) : (prod.discountPercent || 0);

    const dealDetails = prod.dealDetails || {};
    const promotions = prod.promotions || {};

    setNewProd({
      name: prod.name || "",
      brand: prod.brand || "",
      sku: prod.sku || "",
      category: prod.category || "",
      subcategory: prod.subcategory || "",
      websiteId: prod.websiteId || websites[0]?.id || "site_voltix_electronics",
      price: String(prod.price ?? ""),
      mrpPrice: prod.mrpPrice ? String(prod.mrpPrice) : "",
      discountPercent: disc,
      stock: String(prod.stock ?? "15"),
      minStock: String(prod.minStock ?? "5"),
      image: prod.image || "",
      rating: String(prod.rating ?? "4.5"),
      status: prod.status || "active",
      description: prod.description || "",
      dealOfTheDay: Boolean(promotions.dealOfTheDay),
      whatsHot: Boolean(promotions.whatsHot),
      latestLaunches: Boolean(promotions.latestLaunches),
      regularProduct: promotions.regularProduct !== undefined ? Boolean(promotions.regularProduct) : true,
      dealDiscount: dealDetails.discountPercentage ? String(dealDetails.discountPercentage) : "",
      dealPrice: dealDetails.dealPrice ? String(dealDetails.dealPrice) : "",
      dealStartDate: dealDetails.startDate ? new Date(dealDetails.startDate).toISOString().slice(0, 10) : "",
      dealExpiryDate: dealDetails.expiryDate ? new Date(dealDetails.expiryDate).toISOString().slice(0, 10) : "",
      dealBadge: dealDetails.dealBadge || "",
      promotionalBadge: prod.promotionalBadge || "",
      hotDisplayPriority: String(prod.displayPriority ?? "0"),
      launchDisplayPriority: String(prod.displayPriority ?? "0"),
    });
    setAddModalOpen(true);
  };

  const handlePriceChange = (val) => {
    const priceNum = parseFloat(val) || 0;
    const mrpNum = parseFloat(newProd.mrpPrice) || 0;
    let disc = 0;
    if (mrpNum > priceNum && mrpNum > 0) {
      disc = Math.round(((mrpNum - priceNum) / mrpNum) * 100);
    }
    let newDealPrice = newProd.dealPrice;
    const dealDiscNum = parseFloat(newProd.dealDiscount) || 0;
    if (newProd.dealOfTheDay && dealDiscNum > 0 && priceNum > 0) {
      newDealPrice = String(Math.round(priceNum * (1 - dealDiscNum / 100)));
    }
    setNewProd((p) => ({ ...p, price: val, discountPercent: disc, dealPrice: newDealPrice }));
  };

  const handleMrpChange = (val) => {
    const mrpNum = parseFloat(val) || 0;
    const priceNum = parseFloat(newProd.price) || 0;
    let disc = 0;
    if (mrpNum > priceNum && mrpNum > 0) {
      disc = Math.round(((mrpNum - priceNum) / mrpNum) * 100);
    }
    setNewProd((p) => ({ ...p, mrpPrice: val, discountPercent: disc }));
  };

  const handleDealDiscountChange = (val) => {
    const discNum = parseFloat(val) || 0;
    const basePrice = parseFloat(newProd.price) || 0;
    let calculatedDealPrice = newProd.dealPrice;
    if (basePrice > 0 && discNum >= 0 && discNum <= 100) {
      calculatedDealPrice = String(Math.round(basePrice * (1 - discNum / 100)));
    }
    setNewProd((p) => ({ ...p, dealDiscount: val, dealPrice: calculatedDealPrice }));
  };

  const handleDealPriceChange = (val) => {
    const dPrice = parseFloat(val) || 0;
    const basePrice = parseFloat(newProd.price) || 0;
    let calculatedDisc = newProd.dealDiscount;
    if (basePrice > 0 && dPrice > 0 && basePrice >= dPrice) {
      calculatedDisc = String(Math.round(((basePrice - dPrice) / basePrice) * 100));
    }
    setNewProd((p) => ({ ...p, dealPrice: val, dealDiscount: calculatedDisc }));
  };

  const [productErrors, setProductErrors] = useState({});
  const [productTouched, setProductTouched] = useState({});
  const productRefs = {
    name: useRef(null),
    category: useRef(null),
    price: useRef(null),
    mrpPrice: useRef(null),
    stock: useRef(null),
    minStock: useRef(null),
    image: useRef(null),
    dealPrice: useRef(null),
  };

  const validateProductField = (field, val, prod = newProd) => {
    switch (field) {
      case "name":
        return validateName(val, "Product Name", 2, 200);
      case "category":
        return validateSelection(val, "Category");
      case "price":
        return validatePrice(val, "Selling Rate", false);
      case "mrpPrice":
        return val ? validatePrice(val, "MRP Price", true) : null;
      case "stock":
        return validateStock(val, "Stock Quantity");
      case "minStock":
        return validateStock(val, "Min Stock");
      case "image":
        return val && val.trim() ? validateUrl(val, false, "Image URL") : null;
      case "dealPrice":
        return prod.dealOfTheDay && val ? validatePrice(val, "Deal Price", false) : null;
      default:
        return null;
    }
  };

  const handleProductChange = (field, val) => {
    setNewProd((prev) => {
      const next = { ...prev, [field]: val };
      if (productTouched[field]) {
        const err = validateProductField(field, val, next);
        setProductErrors((e) => ({ ...e, [field]: err }));
      }
      return next;
    });
  };

  const handleProductBlur = (field) => {
    setProductTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateProductField(field, newProd[field], newProd);
    setProductErrors((prev) => ({ ...prev, [field]: err }));
  };

  const validateProductAll = () => {
    const nextErrors = {};
    const nextTouched = {};
    let firstInvalid = null;

    const nameErr = validateName(newProd.name, "Product Name", 2, 200);
    if (nameErr) { nextErrors.name = nameErr; if (!firstInvalid) firstInvalid = "name"; }
    nextTouched.name = true;

    const catErr = validateSelection(newProd.category, "Category");
    if (catErr) { nextErrors.category = catErr; if (!firstInvalid) firstInvalid = "category"; }
    nextTouched.category = true;

    const priceErr = validatePrice(newProd.price, "Selling Rate", false);
    if (priceErr) { nextErrors.price = priceErr; if (!firstInvalid) firstInvalid = "price"; }
    nextTouched.price = true;

    if (newProd.mrpPrice) {
      const mrpErr = validatePrice(newProd.mrpPrice, "MRP Price", true);
      if (mrpErr) { nextErrors.mrpPrice = mrpErr; if (!firstInvalid) firstInvalid = "mrpPrice"; }
      nextTouched.mrpPrice = true;
    }

    const stockErr = validateStock(newProd.stock, "Stock Quantity");
    if (stockErr) { nextErrors.stock = stockErr; if (!firstInvalid) firstInvalid = "stock"; }
    nextTouched.stock = true;

    const minStockErr = validateStock(newProd.minStock, "Min Stock");
    if (minStockErr) { nextErrors.minStock = minStockErr; if (!firstInvalid) firstInvalid = "minStock"; }
    nextTouched.minStock = true;

    if (newProd.image && newProd.image.trim()) {
      const imgErr = validateUrl(newProd.image, false, "Image URL");
      if (imgErr) { nextErrors.image = imgErr; if (!firstInvalid) firstInvalid = "image"; }
      nextTouched.image = true;
    }

    if (newProd.dealOfTheDay && newProd.dealPrice) {
      const dealErr = validatePrice(newProd.dealPrice, "Deal Price", false);
      if (dealErr) { nextErrors.dealPrice = dealErr; if (!firstInvalid) firstInvalid = "dealPrice"; }
      nextTouched.dealPrice = true;
    }

    setProductTouched((prev) => ({ ...prev, ...nextTouched }));
    setProductErrors(nextErrors);

    if (firstInvalid && productRefs[firstInvalid]?.current) {
      productRefs[firstInvalid].current.scrollIntoView({ behavior: "smooth", block: "center" });
      productRefs[firstInvalid].current.focus();
    }

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmitNewProduct = (e) => {
    e.preventDefault();
    if (!validateProductAll()) return;

    // Guard limit check for new additions
    if (!editingProduct && packageStatus && packageStatus.activeProductsCount >= packageStatus.productLimit) {
      toast.info(`Product limit of ${packageStatus.productLimit} reached. Please upgrade your package.`);
      setAddModalOpen(false);
      setIsPricingModalOpen(true);
      return;
    }

    const siteMatch = websites.find((w) => w.id === newProd.websiteId);
    const numPrice = Number(newProd.price) || 0;
    const numDealPrice = Number(newProd.dealPrice) || numPrice;
    const numDealDiscount = Number(newProd.dealDiscount) || 0;

    const payload = {
      name: newProd.name.trim(),
      brand: newProd.brand.trim(),
      sku: newProd.sku.trim(),
      category: newProd.category.trim() || "General",
      subcategory: newProd.subcategory.trim(),
      websiteId: newProd.websiteId || "site_voltix_electronics",
      websiteName: siteMatch?.name || "ElectroMart (Voltix)",
      price: numPrice,
      mrpPrice: newProd.mrpPrice ? Number(newProd.mrpPrice) : null,
      discountPercent: newProd.discountPercent || 0,
      stock: parseInt(newProd.stock, 10) || 0,
      minStock: parseInt(newProd.minStock, 10) || 5,
      image: newProd.image.trim(),
      rating: parseFloat(newProd.rating) || 4.5,
      status: newProd.status || "active",
      description: newProd.description.trim(),

      // Product Visibility & Promotions
      promotions: {
        dealOfTheDay: newProd.dealOfTheDay,
        whatsHot: newProd.whatsHot,
        latestLaunches: newProd.latestLaunches,
        regularProduct: newProd.regularProduct,
      },
      dealDetails: {
        discountPercentage: newProd.dealOfTheDay ? numDealDiscount : 0,
        dealPrice: newProd.dealOfTheDay ? numDealPrice : numPrice,
        startDate: newProd.dealOfTheDay && newProd.dealStartDate ? new Date(newProd.dealStartDate) : null,
        expiryDate: newProd.dealOfTheDay && newProd.dealExpiryDate ? new Date(newProd.dealExpiryDate) : null,
        dealBadge: newProd.dealOfTheDay ? newProd.dealBadge.trim() : "",
      },
      promotionalBadge: newProd.whatsHot ? newProd.promotionalBadge.trim() : "",
      displayPriority: Number(newProd.whatsHot ? newProd.hotDisplayPriority : newProd.latestLaunches ? newProd.launchDisplayPriority : 0) || 0,
    };

    if (editingProduct) {
      onUpdateProduct?.(editingProduct.id, payload);
    } else {
      onAddProduct?.(payload);
    }

    setAddModalOpen(false);
    setEditingProduct(null);
    reloadPackage();
  };

  const handleExportProducts = () => {
    const headers = ["ID", "SKU", "Product Name", "Store", "Category", "Price (INR)", "MRP (INR)", "Stock", "Status"];
    const rows = filteredProducts.map((p) => [
      p.id,
      p.sku,
      `"${String(p.name || "").replace(/"/g, '""')}"`,
      `"${String(p.websiteName || "").replace(/"/g, '""')}"`,
      `"${String(p.category || "").replace(/"/g, '""')}"`,
      p.price,
      p.mrpPrice || "",
      p.stock,
      p.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `products-inventory-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const hasMore = displayCount < filteredProducts.length;

  // Infinite scroll loader with smooth tactile micro-feedback
  const loadMore = useCallback(() => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setDisplayCount((prev) => Math.min(prev + BATCH_INCREMENT, filteredProducts.length));
      setIsLoadingMore(false);
    }, 380);
  }, [isLoadingMore, hasMore, filteredProducts.length]);

  // IntersectionObserver on the sentinel element at the bottom
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
          loadMore();
        }
      },
      {
        root: null,
        rootMargin: "150px",
        threshold: 0.05,
      }
    );

    observer.observe(sentinel);
    return () => {
      if (sentinel) observer.unobserve(sentinel);
      observer.disconnect();
    };
  }, [hasMore, isLoadingMore, loadMore]);

  // Backup listener on window scroll to ensure smooth experience on any screen height
  useEffect(() => {
    const handleScroll = () => {
      if (!hasMore || isLoadingMore) return;
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      if (documentHeight - (scrollY + windowHeight) < 220) {
        loadMore();
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasMore, isLoadingMore, loadMore]);

  // Sliced products for infinite scroll
  const visibleProducts = useMemo(() => {
    return filteredProducts.slice(0, displayCount);
  }, [filteredProducts, displayCount]);

  // Summary Metrics
  const totalCount = products.length;
  const inStockCount = products.filter((p) => p.status === "in_stock").length;
  const lowStockCount = products.filter((p) => p.status === "low_stock").length;
  const outOfStockCount = products.filter((p) => p.status === "out_of_stock").length;

  const handleStartEdit = (prod) => {
    setEditingStockId(prod.id);
    setTempStockValue(String(prod.stock));
  };

  const handleSaveStock = (prodId) => {
    const val = parseInt(tempStockValue, 10);
    if (!isNaN(val) && val >= 0) {
      onUpdateStock(prodId, val);
    }
    setEditingStockId(null);
  };

  const handleQuickAdjust = (prodId, currentStock, delta) => {
    const nextVal = Math.max(0, currentStock + delta);
    onUpdateStock(prodId, nextVal);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* ── 1. HEADER (Claymorphism & Anti-AI Slop) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-0.5">
            <h1 className="text-lg sm:text-[22px] font-bold tracking-tight text-[#0f172a]">
              Products & Stock Management
            </h1>
            <span className="clay-pill text-[10px] font-semibold text-[#0f172a] uppercase tracking-wider">
              Multi-Store Inventory
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-[#64748b] font-medium">
            Real-time catalog synchronization, category taxonomy, and automated tiered product capacity
          </p>
        </div>

        {/* Action Buttons matching Admin UI */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap shrink-0">
          {onAddProduct && (
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs font-bold text-white bg-emerald-500 hover:bg-emerald-600 shadow-sm active:scale-95 transition-all cursor-pointer"
              title="Add a new product to inventory"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          )}

          {/* Manage Categories Switcher */}
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === "categories" ? "products" : "categories")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold shadow-sm active:scale-95 transition-all cursor-pointer ${
              activeTab === "categories"
                ? "bg-indigo-600 text-white hover:bg-indigo-700"
                : "bg-white border border-[#d8e1ea] text-[#0f172a] hover:bg-[#f1f5f9]"
            }`}
            title="Manage website categories and subcategories"
          >
            <Layers className="w-3.5 h-3.5 text-indigo-500" />
            <span>{activeTab === "categories" ? "View Products" : "Categories"}</span>
          </button>

          {/* Product Limit & Pricing Upgrade Button */}
          <button
            type="button"
            onClick={() => setIsPricingModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-amber-950 bg-amber-400 hover:bg-amber-300 shadow-sm active:scale-95 transition-all cursor-pointer"
            title="Check product tier capacity and purchase upgrades"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-900" />
            <span>
              {packageStatus
                ? `${packageStatus.activeProductsCount || 0}/${packageStatus.productLimit} SKUs (${packageStatus.tierLabel || "Free"})`
                : "Store Quota"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportProducts}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1e3a8a] hover:bg-[#1e40af] shadow-sm active:scale-95 transition-all cursor-pointer"
            title="Export filtered products as CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* ── SUBHEADER TABS ── */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#d8e1ea] pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("products")}
          className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "products"
              ? "bg-[#18181b] text-white shadow-xs"
              : "bg-white/60 text-[#64748b] hover:text-[#0f172a] hover:bg-white"
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>Products & Stock ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("categories")}
          className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "categories"
              ? "bg-[#18181b] text-white shadow-xs"
              : "bg-white/60 text-[#64748b] hover:text-[#0f172a] hover:bg-white"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Categories & Taxonomies ({dbCategories.length})</span>
        </button>
      </div>

      {/* ── IF CATEGORIES TAB IS ACTIVE ── */}
      {activeTab === "categories" ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3.5 clay-card flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#64748b]" />
              <span className="text-xs font-bold text-[#0f172a]">Store Catalog:</span>
              <select
                value={selectedWebsite}
                onChange={(e) => setSelectedWebsite(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl bg-white border border-[#d8e1ea] font-medium text-[#0f172a] outline-none"
              >
                {websites.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
                {websites.length === 0 && (
                  <option value="site_voltix_electronics">ElectroMart (Voltix)</option>
                )}
              </select>
            </div>

            <p className="text-[11px] text-[#64748b]">
              Categories and subcategories dynamically synchronize to the customer storefront navigation.
            </p>
          </div>

          <AdminCategoryManager
            siteId={activeSiteId}
            onClose={() => setActiveTab("products")}
          />
        </div>
      ) : (
        <>
          {/* ── 2. KPI METRICS BAR (Tactile Clay Cards with Dual Bevels) ── */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
            {/* Total Products */}
            <div className="p-3 sm:p-4 lg:p-5 clay-card">
              <div className="flex items-center justify-between text-xs text-[#64748b] mb-1">
                <span className="font-semibold">Total SKUs</span>
                <Package className="w-4 h-4 text-[#64748b]" />
              </div>
              <div className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#0f172a] font-mono-numbers leading-none mt-1.5 sm:mt-2">
                {totalCount}
              </div>
              <div className="text-[11px] text-[#64748b] mt-1.5 sm:mt-2 font-medium">Across all registered stores</div>
            </div>

            {/* In Stock */}
            <div className="p-3 sm:p-4 lg:p-5 clay-card">
              <div className="flex items-center justify-between text-xs text-[#2e7d32] mb-1">
                <span className="font-semibold">Healthy Stock</span>
                <CheckCircle2 className="w-4 h-4 text-[#2e7d32]" />
              </div>
              <div className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#2e7d32] font-mono-numbers leading-none mt-1.5 sm:mt-2">
                {inStockCount}
              </div>
              <div className="text-[11px] text-[#64748b] mt-1.5 sm:mt-2 font-medium">Above reorder minimums</div>
            </div>

            {/* Low Stock Alerts */}
            <div
              onClick={() => setSelectedStatus(selectedStatus === "low_stock" ? "all" : "low_stock")}
              className={`p-3 sm:p-4 lg:p-5 clay-card clay-card-interactive transition-all cursor-pointer ${
                selectedStatus === "low_stock"
                  ? "ring-2 ring-[#92400e]/30 bg-[#fbf3db]/30"
                  : ""
              }`}
            >
              <div className="flex items-center justify-between text-xs text-[#92400e] mb-1">
                <span className="font-semibold">Low Stock Warnings</span>
                <AlertTriangle className="w-4 h-4 text-[#92400e] shrink-0" />
              </div>
              <div className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#92400e] font-mono-numbers leading-none mt-1.5 sm:mt-2">
                {lowStockCount}
              </div>
              <div className="text-[11px] text-[#64748b] mt-1.5 sm:mt-2 font-medium">Needs purchase reorder</div>
            </div>

            {/* Out of Stock */}
            <div
              onClick={() => setSelectedStatus(selectedStatus === "out_of_stock" ? "all" : "out_of_stock")}
              className={`p-3 sm:p-4 lg:p-5 clay-card clay-card-interactive transition-all cursor-pointer ${
                selectedStatus === "out_of_stock"
                  ? "ring-2 ring-[#c4242a]/30 bg-[#fdebec]/30"
                  : ""
              }`}
            >
              <div className="flex items-center justify-between text-xs text-[#c4242a] mb-1">
                <span className="font-semibold">Depleted / Stockout</span>
                <XCircle className="w-4 h-4 text-[#c4242a] shrink-0" />
              </div>
              <div className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#c4242a] font-mono-numbers leading-none mt-1.5 sm:mt-2">
                {outOfStockCount}
              </div>
              <div className="text-[11px] text-[#64748b] mt-1.5 sm:mt-2 font-medium">Currently unavailable</div>
            </div>

            {/* Package Capacity Quota Card */}
            <div
              onClick={() => setIsPricingModalOpen(true)}
              className="col-span-2 lg:col-span-1 p-3 sm:p-4 lg:p-5 clay-card clay-card-interactive transition-all cursor-pointer bg-gradient-to-br from-amber-50/40 to-transparent hover:ring-2 hover:ring-amber-400/50"
              title="Click to manage and upgrade capacity package"
            >
              <div className="flex items-center justify-between text-xs text-amber-900 mb-1">
                <span className="font-semibold">Store Capacity</span>
                <Sparkles className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-xl sm:text-[22px] font-bold tracking-tight text-amber-950 font-mono-numbers leading-none mt-1.5 sm:mt-2">
                {packageStatus?.activeProductsCount || 0} / {packageStatus?.productLimit || 49}
              </div>
              <div className="text-[11px] text-amber-800 mt-1.5 sm:mt-2 font-medium flex items-center justify-between">
                <span>Tier: {packageStatus?.tierLabel || "Free"}</span>
                <span className="underline font-bold text-amber-900">Upgrade</span>
              </div>
            </div>
          </div>

      {/* ── 3. SEARCH & FILTERS BAR (Claymorphic Controls) ── */}
      <div className="p-2.5 sm:p-3.5 clay-card flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products by title, SKU, category..."
            className="w-full pl-9 pr-3.5 py-2 text-xs clay-inset text-[#0f172a] placeholder-[#94a3b8] font-normal transition-all outline-none"
          />
        </div>

        {/* Category, Website & Status Dropdowns */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs px-3 py-2 clay-btn text-[#0f172a] font-semibold outline-none cursor-pointer"
          >
            <option value="all">Category: All</option>
            {uniqueCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Website Filter */}
          <select
            value={selectedWebsite}
            onChange={(e) => setSelectedWebsite(e.target.value)}
            className="text-xs px-3 py-2 clay-btn text-[#0f172a] font-semibold outline-none cursor-pointer"
          >
            <option value="all">All Store Catalogs</option>
            {websites.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs px-3 py-2 clay-btn text-[#0f172a] font-semibold outline-none cursor-pointer"
          >
            <option value="all">All Stock Statuses</option>
            <option value="in_stock">In Stock</option>
            <option value="low_stock">Low Stock (Alert)</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>

          {/* Reset button if filtered */}
          {(searchQuery || selectedWebsite !== "all" || selectedCategory !== "all" || selectedStatus !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedWebsite("all");
                setSelectedCategory("all");
                setSelectedStatus("all");
              }}
              className="text-xs px-3 py-2 clay-btn text-[#64748b] hover:text-[#0f172a] font-semibold transition-all cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* ── 4. PRODUCTS & STOCK LEDGER TABLE WITH INFINITE SCROLL ── */}
      <div className="clay-card overflow-hidden" ref={tableContainerRef}>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#d8e1ea] bg-[#f8fafc] text-[11px] font-semibold text-[#64748b]">
                <th className="py-2.5 sm:py-3 px-2.5 sm:px-4 whitespace-nowrap">Product & SKU</th>
                <th className="py-2.5 sm:py-3 px-2.5 sm:px-4 whitespace-nowrap">Store Catalog</th>
                <th className="py-2.5 sm:py-3 px-2.5 sm:px-4 whitespace-nowrap">Category</th>
                <th className="py-2.5 sm:py-3 px-2.5 sm:px-4 whitespace-nowrap">Unit Price</th>
                <th className="py-2.5 sm:py-3 px-2.5 sm:px-4 whitespace-nowrap">Stock Quantity</th>
                <th className="py-2.5 sm:py-3 px-2.5 sm:px-4 whitespace-nowrap">Inventory Status</th>
                <th className="py-2.5 sm:py-3 px-2.5 sm:px-4 whitespace-nowrap text-right">Quick Restock / Edit</th>
              </tr>
            </thead>
            {visibleProducts.length > 0 && (
              <tbody className="divide-y divide-[#d8e1ea] text-xs">
                {visibleProducts.map((prod) => (
                  <tr
                    key={prod.id}
                    className="transition-colors hover:bg-[#f1f5f9]/60"
                  >
                    {/* Product & SKU */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-10 h-10 rounded-lg object-cover bg-slate-100 border border-[#d8e1ea] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-[#0f172a] truncate max-w-xs">
                            {prod.name}
                          </div>
                          <div className="font-mono text-[10px] text-[#64748b]">
                            SKU: {prod.sku}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Store Catalog */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="clay-pill text-[10px] font-semibold text-[#0f172a] inline-flex items-center gap-1.5">
                        <Building2 className="w-3 h-3 text-[#0f172a]" />
                        <span>{prod.websiteName}</span>
                      </span>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 whitespace-nowrap text-[#64748b] text-xs font-medium">
                      {prod.category}
                    </td>

                    {/* Price */}
                    <td
                      className="py-3 px-4 whitespace-nowrap font-mono-numbers text-xs font-bold text-[#0f172a]"
                      title="Unit selling rate (₹)"
                    >
                      <div>₹{Number(prod.price || 0).toLocaleString("en-IN")}</div>
                      {prod.mrpPrice ? (
                        <div className="text-[10px] font-normal text-slate-400 line-through">
                          MRP: ₹{Number(prod.mrpPrice).toLocaleString("en-IN")}
                        </div>
                      ) : null}
                    </td>

                    {/* Stock Quantity */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {editingStockId === prod.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            value={tempStockValue}
                            onChange={(e) => setTempStockValue(e.target.value)}
                            className="clay-inset w-16 p-1 text-center font-mono-numbers text-xs text-[#0f172a] outline-none"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleSaveStock(prod.id);
                              if (e.key === "Escape") setEditingStockId(null);
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveStock(prod.id)}
                            className="clay-btn-primary px-2.5 py-1 text-[10px] font-semibold"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={() => handleStartEdit(prod)}
                          className="inline-flex items-center gap-1.5 cursor-pointer group"
                          title="Click to edit quantity"
                        >
                          <span
                            className={`font-mono-numbers text-xs ${
                              prod.status === "out_of_stock"
                                ? "text-[#c4242a] font-bold"
                                : prod.status === "low_stock"
                                ? "text-[#92400e] font-bold"
                                : "text-[#0f172a] font-bold"
                            }`}
                          >
                            {prod.stock}
                          </span>
                          <span className="text-[10px] text-[#64748b]">units</span>
                          <span className="text-[9px] text-[#94a3b8] opacity-0 group-hover:opacity-100 transition-opacity">
                            (edit)
                          </span>
                        </div>
                      )}
                      <div className="text-[10px] text-[#64748b] mt-0.5 font-mono-numbers">
                        Min threshold: {prod.minStock}
                      </div>
                    </td>

                    {/* Inventory Status */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {prod.status === "in_stock" && (
                        <span className="clay-pill text-[10px] font-semibold text-emerald-800 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>In Stock</span>
                        </span>
                      )}
                      {prod.status === "low_stock" && (
                        <span className="clay-pill text-[10px] font-semibold text-amber-900 inline-flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          <span>Low Stock ({prod.stock} left)</span>
                        </span>
                      )}
                      {prod.status === "out_of_stock" && (
                        <span className="clay-pill text-[10px] font-semibold text-rose-800 inline-flex items-center gap-1">
                          <XCircle className="w-3 h-3 text-rose-600" />
                          <span>Out of Stock</span>
                        </span>
                      )}
                    </td>

                    {/* Quick Restock / Adjust */}
                    <td className="py-3 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleQuickAdjust(prod.id, prod.stock, -1)}
                          disabled={prod.stock <= 0}
                          className="clay-btn p-1.5 disabled:opacity-40 cursor-pointer text-[#0f172a]"
                          title="Decrease 1 unit"
                        >
                          <Minus className="w-3 h-3 text-[#64748b]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdjust(prod.id, prod.stock, 5)}
                          className="clay-btn px-2.5 py-1 text-[10px] font-semibold text-[#0f172a] cursor-pointer"
                          title="Restock +5 units"
                        >
                          +5
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdjust(prod.id, prod.stock, 10)}
                          className="clay-btn px-2.5 py-1 text-[10px] font-semibold text-[#0f172a] cursor-pointer"
                          title="Restock +10 units"
                        >
                          +10
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(prod)}
                          className="clay-btn p-1.5 text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                          title="Edit product details & promotions"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        {onDeleteProduct && prod.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteProduct(prod.id)}
                            className="clay-btn p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Delete product"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

              {/* Loading State Skeleton Row */}
              {isLoadingMore && (
                <tr className="bg-[#f8fafc]/70">
                  <td colSpan="7" className="py-4 px-4 text-center">
                    <div className="inline-flex items-center gap-2.5 px-4 py-2 clay-pill text-xs font-semibold text-[#0f172a]">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0f172a]" />
                      <span>Loading more inventory items... (Showing {displayCount} of {filteredProducts.length})</span>
                    </div>
                  </td>
                </tr>
              )}

              {/* Sentinel target element for Infinite Scroll */}
              <tr ref={sentinelRef} className="h-4 border-0 opacity-0 pointer-events-none">
                <td colSpan="7" className="p-0 h-4 border-0" />
              </tr>
              </tbody>
            )}
          </table>
        </div>

        {visibleProducts.length === 0 && (
          <div className="py-10 sm:py-12 px-4 text-center text-[#8a8a8a]">
            <Package className="w-9 h-9 sm:w-10 sm:h-10 mx-auto mb-2 opacity-30 text-[#0f172a]" />
            <p className="font-bold text-sm text-[#0f172a]">No products found</p>
            <p className="text-xs text-[#64748b] mt-0.5">
              Try adjusting your search query or filters.
            </p>
          </div>
        )}

        {/* ── 5. INFINITE SCROLL FOOTER STATUS STRIP ── */}
        <div className="p-2.5 sm:p-3.5 border-t border-[#d8e1ea] bg-[#f8fafc]/60 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#64748b]">
            <span className="font-medium">
              Showing <span className="font-bold text-[#0f172a] font-mono-numbers">{visibleProducts.length}</span> of <span className="font-bold text-[#0f172a] font-mono-numbers">{filteredProducts.length}</span> SKUs
            </span>
            {hasMore ? (
              <span className="clay-pill text-[10px] font-mono-numbers font-semibold text-[#0f172a]">
                Scroll down to auto-load
              </span>
            ) : filteredProducts.length > 0 ? (
              <span className="clay-pill text-[10px] font-mono-numbers font-semibold text-emerald-800 inline-flex items-center gap-1">
                <Check className="w-3 h-3 text-emerald-600" />
                <span>All items loaded</span>
              </span>
            ) : null}
          </div>

          {hasMore && (
            <button
              type="button"
              onClick={loadMore}
              disabled={isLoadingMore}
              className="clay-btn px-4 py-1.5 font-semibold text-xs text-[#0f172a] flex items-center gap-1.5 cursor-pointer"
            >
              {isLoadingMore ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0f172a]" />
                  <span>Loading...</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5 text-[#64748b]" />
                  <span>Load More ({filteredProducts.length - visibleProducts.length} remaining)</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
      </>
      )}

      {/* ── 6. ADD PRODUCT MODAL (12 E-COMMERCE FIELDS & DYNAMIC CATEGORIES) ── */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-[200] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddModalOpen(false);
          }}
        >
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
            <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                  {editingProduct ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {editingProduct ? "Edit Product & Promotions" : "Add New Product"}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {editingProduct
                      ? "Update product pricing, inventory details, and storefront promotional visibility"
                      : "Create a new SKU in multi-store inventory with real-time MongoDB sync"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitNewProduct} className="p-5 space-y-3.5 text-xs overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Product Name */}
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">
                    Product Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    ref={productRefs.name}
                    type="text"
                    value={newProd.name}
                    onChange={(e) => handleProductChange("name", e.target.value)}
                    onBlur={() => handleProductBlur("name")}
                    placeholder="e.g. Sony WH-1000XM5 Wireless Headphones"
                    className={`w-full px-3 py-2 border rounded-xl outline-none text-slate-900 transition-all ${getInputValidationClass(
                      productErrors.name,
                      productTouched.name
                    )}`}
                  />
                  <FormFieldError error={productTouched.name && productErrors.name} />
                </div>

                {/* Brand Name */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Brand Name</label>
                  <input
                    type="text"
                    value={newProd.brand}
                    onChange={(e) => setNewProd((p) => ({ ...p, brand: e.target.value }))}
                    placeholder="e.g. Sony, Apple, Samsung"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-emerald-600 text-slate-900"
                  />
                </div>

                {/* Store Catalog */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Store Catalog</label>
                  <select
                    value={newProd.websiteId}
                    onChange={(e) => setNewProd((p) => ({ ...p, websiteId: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-emerald-600 bg-white text-slate-900"
                  >
                    {websites.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                    {websites.length === 0 && (
                      <option value="site_voltix_electronics">ElectroMart (Voltix)</option>
                    )}
                  </select>
                </div>

                {/* Category (Dynamic Dropdown from MongoDB) */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-semibold text-slate-700">
                      Product Category <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAddModalOpen(false);
                        setActiveTab("categories");
                      }}
                      className="text-[10px] text-emerald-600 hover:text-emerald-700 font-bold underline cursor-pointer"
                    >
                      + Manage Categories
                    </button>
                  </div>
                  <div ref={productRefs.category}>
                    <DarkDropdown
                      value={newProd.category}
                      placeholder="-- Select Category --"
                      onChange={(nextCategory) => {
                        handleProductChange("category", nextCategory);
                        setNewProd((p) => ({ ...p, subcategory: "" }));
                      }}
                      onBlur={() => handleProductBlur("category")}
                      buttonClassName={`font-medium ${
                        productTouched.category && productErrors.category
                          ? "ring-2 ring-rose-500 border-rose-500"
                          : ""
                      }`}
                      options={(dbCategories.length > 0
                        ? dbCategories.map((c) => c.name)
                        : uniqueCategories
                      ).map((catName) => ({
                        value: catName,
                        label: catName,
                      }))}
                    />
                  </div>
                  <FormFieldError error={productTouched.category && productErrors.category} />
                </div>

                {/* Subcategory (Dependent on Category) */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Subcategory (Optional)</label>
                  {activeFormCategory && activeFormCategory.subcategories?.length > 0 ? (
                    <DarkDropdown
                      value={newProd.subcategory}
                      placeholder="-- No Subcategory --"
                      onChange={(nextSub) => setNewProd((p) => ({ ...p, subcategory: nextSub }))}
                      options={[
                        {
                          value: "",
                          label: "-- No Subcategory --",
                          dividerAfter: true,
                        },
                        ...activeFormCategory.subcategories.map((sub) => {
                          const subName = typeof sub === "string" ? sub : sub.name;
                          return { value: subName, label: subName };
                        }),
                      ]}
                    />
                  ) : (
                    <input
                      type="text"
                      value={newProd.subcategory}
                      onChange={(e) => setNewProd((p) => ({ ...p, subcategory: e.target.value }))}
                      placeholder="e.g. Wireless, OLED"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-emerald-600 text-slate-900"
                    />
                  )}
                </div>

                {/* Selling Price */}
                <div>
                  <label
                    className="flex items-center gap-1 font-semibold text-slate-700 mb-1"
                    title="Unit selling rate shown to store customers (₹)"
                  >
                    <Tag className="w-3 h-3 text-emerald-600" />
                    <span>Selling Rate (₹) <span className="text-rose-500">*</span></span>
                  </label>
                  <input
                    ref={productRefs.price}
                    type="number"
                    min="1"
                    step="1"
                    value={newProd.price}
                    onChange={(e) => {
                      handlePriceChange(e.target.value);
                      handleProductChange("price", e.target.value);
                    }}
                    onBlur={() => handleProductBlur("price")}
                    title="Enter product selling rate in INR"
                    placeholder="e.g. 24999"
                    className={`w-full px-3 py-2 border rounded-xl outline-none text-slate-900 font-semibold transition-all ${getInputValidationClass(
                      productErrors.price,
                      productTouched.price
                    )}`}
                  />
                  <FormFieldError error={productTouched.price && productErrors.price} />
                </div>

                {/* MRP Price & Live Discount Badge */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-semibold text-slate-700">MRP Price (₹)</label>
                    {newProd.discountPercent > 0 && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md">
                        {newProd.discountPercent}% OFF
                      </span>
                    )}
                  </div>
                  <input
                    ref={productRefs.mrpPrice}
                    type="number"
                    min="0"
                    step="1"
                    value={newProd.mrpPrice}
                    onChange={(e) => {
                      handleMrpChange(e.target.value);
                      handleProductChange("mrpPrice", e.target.value);
                    }}
                    onBlur={() => handleProductBlur("mrpPrice")}
                    placeholder="e.g. 29999"
                    className={`w-full px-3 py-2 border rounded-xl outline-none text-slate-900 transition-all ${getInputValidationClass(
                      productErrors.mrpPrice,
                      productTouched.mrpPrice
                    )}`}
                  />
                  <FormFieldError error={productTouched.mrpPrice && productErrors.mrpPrice} />
                </div>

                {/* Initial Stock */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Stock Quantity <span className="text-rose-500">*</span>
                  </label>
                  <input
                    ref={productRefs.stock}
                    type="number"
                    min="0"
                    value={newProd.stock}
                    onChange={(e) => handleProductChange("stock", e.target.value)}
                    onBlur={() => handleProductBlur("stock")}
                    className={`w-full px-3 py-2 border rounded-xl outline-none text-slate-900 transition-all ${getInputValidationClass(
                      productErrors.stock,
                      productTouched.stock
                    )}`}
                  />
                  <FormFieldError error={productTouched.stock && productErrors.stock} />
                </div>

                {/* Low Stock Warning Threshold */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Min Stock Alert Level</label>
                  <input
                    ref={productRefs.minStock}
                    type="number"
                    min="0"
                    value={newProd.minStock}
                    onChange={(e) => handleProductChange("minStock", e.target.value)}
                    onBlur={() => handleProductBlur("minStock")}
                    className={`w-full px-3 py-2 border rounded-xl outline-none text-slate-900 transition-all ${getInputValidationClass(
                      productErrors.minStock,
                      productTouched.minStock
                    )}`}
                  />
                  <FormFieldError error={productTouched.minStock && productErrors.minStock} />
                </div>

                {/* SKU */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">SKU / Product ID</label>
                  <input
                    type="text"
                    value={newProd.sku}
                    onChange={(e) => setNewProd((p) => ({ ...p, sku: e.target.value }))}
                    placeholder="e.g. SNY-WH-5"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-emerald-600 font-mono text-slate-900 uppercase"
                  />
                </div>

                {/* Rating & Status */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="flex items-center gap-1 font-semibold text-slate-700 mb-1">
                      <Star className="w-3 h-3 text-amber-500 fill-amber-400" />
                      <span>Rating</span>
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="5"
                      value={newProd.rating}
                      onChange={(e) => setNewProd((p) => ({ ...p, rating: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-emerald-600 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Status</label>
                    <select
                      value={newProd.status}
                      onChange={(e) => setNewProd((p) => ({ ...p, status: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-emerald-600 bg-white text-slate-900"
                    >
                      <option value="active">Active</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>

                {/* Product Image */}
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Product Image URL / File</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={productRefs.image}
                      type="url"
                      value={newProd.image}
                      onChange={(e) => handleProductChange("image", e.target.value)}
                      onBlur={() => handleProductBlur("image")}
                      placeholder="https://images.unsplash.com/... or upload"
                      className={`flex-1 min-w-0 px-2.5 py-2 border rounded-xl outline-none text-slate-900 transition-all ${getInputValidationClass(
                        productErrors.image,
                        productTouched.image
                      )}`}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-semibold text-slate-700 flex items-center gap-1 shrink-0 cursor-pointer"
                      title="Upload image"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        try {
                          const uploadedUrl = await uploadImageFile(file, "image");
                          if (uploadedUrl) {
                            setNewProd((p) => ({ ...p, image: uploadedUrl }));
                            toast.success("Product image uploaded");
                          }
                        } catch (err) {
                          toast.error(err?.message || "Failed to upload image");
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Product Description</label>
                  <textarea
                    rows={2}
                    value={newProd.description}
                    onChange={(e) => setNewProd((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Short product highlights and specifications..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-emerald-600 text-slate-900 resize-none"
                  />
                </div>

                {/* ── Product Visibility & Promotions Section ── */}
                <div className="sm:col-span-2 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="p-1 rounded-md bg-amber-50 text-amber-600">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Product Visibility &amp; Promotions</h4>
                      <p className="text-[10px] text-slate-500">
                        Choose which storefront promotional sections this product should appear in.
                      </p>
                    </div>
                  </div>

                  {/* Section Checkboxes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={newProd.dealOfTheDay}
                        onChange={(e) => setNewProd((p) => ({ ...p, dealOfTheDay: e.target.checked }))}
                        className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
                      />
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Display in Deal of the Day</span>
                      </span>
                    </label>

                    <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={newProd.whatsHot}
                        onChange={(e) => setNewProd((p) => ({ ...p, whatsHot: e.target.checked }))}
                        className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-slate-300 cursor-pointer"
                      />
                      <span className="flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-orange-500" />
                        <span>Display in What's Hot</span>
                      </span>
                    </label>

                    <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={newProd.latestLaunches}
                        onChange={(e) => setNewProd((p) => ({ ...p, latestLaunches: e.target.checked }))}
                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                      />
                      <span className="flex items-center gap-1.5">
                        <Rocket className="w-3.5 h-3.5 text-blue-500" />
                        <span>Display in Latest Launches</span>
                      </span>
                    </label>

                    <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={newProd.regularProduct}
                        onChange={(e) => setNewProd((p) => ({ ...p, regularProduct: e.target.checked }))}
                        className="w-4 h-4 rounded text-slate-600 focus:ring-slate-500 border-slate-300 cursor-pointer"
                      />
                      <span className="flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-slate-500" />
                        <span>Regular Product (default)</span>
                      </span>
                    </label>
                  </div>

                  {/* Deal of the Day Extra Fields */}
                  {newProd.dealOfTheDay && (
                    <div className="mt-3 p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-2.5 animate-in fade-in duration-150">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-900">
                        <Clock className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Deal of the Day Settings</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div>
                          <label className="block text-[11px] font-semibold text-emerald-950 mb-0.5">
                            Deal Discount %
                          </label>
                          <div className="relative flex items-center">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={newProd.dealDiscount}
                              onChange={(e) => handleDealDiscountChange(e.target.value)}
                              placeholder="e.g. 25"
                              className="w-full pl-7 pr-2.5 py-1.5 bg-white border border-emerald-200 rounded-lg text-slate-900 font-semibold text-xs outline-none focus:border-emerald-500"
                            />
                            <Percent className="w-3 h-3 text-emerald-600 absolute left-2 pointer-events-none" />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-emerald-950 mb-0.5">
                            Deal Selling Price (₹)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={newProd.dealPrice}
                            onChange={(e) => handleDealPriceChange(e.target.value)}
                            placeholder="e.g. 19999"
                            className="w-full px-2.5 py-1.5 bg-white border border-emerald-200 rounded-lg text-slate-900 font-semibold text-xs outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-emerald-950 mb-0.5">
                            Deal Start Date
                          </label>
                          <div className="relative flex items-center">
                            <input
                              type="date"
                              value={newProd.dealStartDate}
                              onChange={(e) => setNewProd((p) => ({ ...p, dealStartDate: e.target.value }))}
                              className="w-full pl-7 pr-2.5 py-1.5 bg-white border border-emerald-200 rounded-lg text-slate-900 text-xs outline-none focus:border-emerald-500"
                            />
                            <Calendar className="w-3 h-3 text-emerald-600 absolute left-2 pointer-events-none" />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-emerald-950 mb-0.5">
                            Deal Expiry Date *
                          </label>
                          <div className="relative flex items-center">
                            <input
                              type="date"
                              value={newProd.dealExpiryDate}
                              onChange={(e) => setNewProd((p) => ({ ...p, dealExpiryDate: e.target.value }))}
                              className="w-full pl-7 pr-2.5 py-1.5 bg-white border border-emerald-200 rounded-lg text-slate-900 text-xs outline-none focus:border-emerald-500"
                            />
                            <Calendar className="w-3 h-3 text-emerald-600 absolute left-2 pointer-events-none" />
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-emerald-950 mb-0.5">
                            Optional Deal Badge (e.g. "Limited Deal", "Mega Drop")
                          </label>
                          <input
                            type="text"
                            value={newProd.dealBadge}
                            onChange={(e) => setNewProd((p) => ({ ...p, dealBadge: e.target.value }))}
                            placeholder="e.g. Special Deal, 24-Hr Flash"
                            className="w-full px-2.5 py-1.5 bg-white border border-emerald-200 rounded-lg text-slate-900 text-xs outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* What's Hot Extra Fields */}
                  {newProd.whatsHot && (
                    <div className="mt-3 p-3 bg-purple-50/60 border border-purple-200 rounded-xl space-y-2.5 animate-in fade-in duration-150">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-purple-950">
                        <Flame className="w-3.5 h-3.5 text-orange-500" />
                        <span>What's Hot Settings</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div>
                          <label className="block text-[11px] font-semibold text-purple-950 mb-0.5">
                            Promotional Badge
                          </label>
                          <div className="flex gap-1.5 mb-1.5">
                            {["Trending", "Popular", "Best Seller"].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setNewProd((p) => ({ ...p, promotionalBadge: preset }))}
                                className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                                  newProd.promotionalBadge === preset
                                    ? "bg-purple-600 text-white shadow-xs"
                                    : "bg-white border border-purple-200 text-purple-800 hover:bg-purple-100"
                                }`}
                              >
                                {preset}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            value={newProd.promotionalBadge}
                            onChange={(e) => setNewProd((p) => ({ ...p, promotionalBadge: e.target.value }))}
                            placeholder="Or type custom badge..."
                            className="w-full px-2.5 py-1.5 bg-white border border-purple-200 rounded-lg text-slate-900 text-xs outline-none focus:border-purple-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-purple-950 mb-0.5">
                            Display Priority (Higher = First)
                          </label>
                          <input
                            type="number"
                            value={newProd.hotDisplayPriority}
                            onChange={(e) => setNewProd((p) => ({ ...p, hotDisplayPriority: e.target.value }))}
                            placeholder="e.g. 10"
                            className="w-full px-2.5 py-1.5 bg-white border border-purple-200 rounded-lg text-slate-900 text-xs outline-none focus:border-purple-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Latest Launches Extra Fields */}
                  {newProd.latestLaunches && (
                    <div className="mt-3 p-3 bg-blue-50/60 border border-blue-200 rounded-xl space-y-2.5 animate-in fade-in duration-150">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-950">
                        <Rocket className="w-3.5 h-3.5 text-blue-600" />
                        <span>Latest Launches Settings</span>
                      </div>
                      <div className="text-xs">
                        <label className="block text-[11px] font-semibold text-blue-950 mb-0.5">
                          Display Priority (Higher = First)
                        </label>
                        <input
                          type="number"
                          value={newProd.launchDisplayPriority}
                          onChange={(e) => setNewProd((p) => ({ ...p, launchDisplayPriority: e.target.value }))}
                          placeholder="e.g. 10"
                          className="w-full px-2.5 py-1.5 bg-white border border-blue-200 rounded-lg text-slate-900 text-xs outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 shrink-0">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white bg-emerald-500 hover:bg-emerald-600 shadow-sm cursor-pointer flex items-center gap-1.5 active:scale-95 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Save Product</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── 7. PRODUCT PRICING & TIER UPGRADE MODAL ── */}
      <ProductPricingModal
        isOpen={isPricingModalOpen}
        onClose={() => {
          setIsPricingModalOpen(false);
          reloadPackage();
        }}
        siteId={activeSiteId}
        siteTitle={websites.find((w) => w.id === activeSiteId)?.name || "Store"}
        onPackageUpgraded={reloadPackage}
      />
    </div>
  );
}
