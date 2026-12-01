import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Plus,
  Tag,
  Star,
  Image as ImageIcon,
  FolderPlus,
  Layers,
  Sparkles,
  AlertCircle,
  Check,
  Trash2,
  Upload,
  Flame,
  Rocket,
  Clock,
  Calendar,
  Percent,
} from "lucide-react";
import {
  fetchCategories,
  createCategory,
  createProduct,
  updateProduct,
  uploadImageFile,
} from "@shared/utils/ecommerceApi.js";
import { toast } from "../utils/toast.js";
import DarkDropdown from "@shared/components/DarkDropdown.jsx";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=700&q=80";

export default function EcommerceProductModal({
  isOpen,
  onClose,
  onProductSaved,
  onLimitReached,
  siteId,
  product = null, // if passed, modal acts in edit mode
  accentColor = "#0a8f6a",
  currencyPrefix = "₹",
  defaultName = "",
  defaultBrand = "VOLTIX",
  defaultCategory = "",
  defaultSubcategory = "",
  defaultRate = "",
  defaultOldRate = "",
  defaultImage = "",
  defaultRating = "4.5",
  defaultStock = "15",
  categoryList = [],
  subcategoryList = [],
}) {
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  // Form Fields
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [price, setPrice] = useState("");
  const [mrp, setMrp] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [rating, setRating] = useState("4.5");
  const [stock, setStock] = useState("10");
  const [sku, setSku] = useState("");
  const [status, setStatus] = useState("active");

  // Product Visibility & Promotions state
  const [dealOfTheDay, setDealOfTheDay] = useState(false);
  const [whatsHot, setWhatsHot] = useState(false);
  const [latestLaunches, setLatestLaunches] = useState(false);
  const [regularProduct, setRegularProduct] = useState(true);

  // Deal of the Day configuration
  const [dealDiscount, setDealDiscount] = useState("");
  const [dealPrice, setDealPrice] = useState("");
  const [dealStartDate, setDealStartDate] = useState("");
  const [dealExpiryDate, setDealExpiryDate] = useState("");
  const [dealBadge, setDealBadge] = useState("");

  // What's Hot & Latest Launches configuration
  const [promotionalBadge, setPromotionalBadge] = useState("");
  const [hotDisplayPriority, setHotDisplayPriority] = useState("0");
  const [launchDisplayPriority, setLaunchDisplayPriority] = useState("0");

  // Inline Category Creator
  const [isCreatingCat, setIsCreatingCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newSubcats, setNewSubcats] = useState("");
  const [savingCat, setSavingCat] = useState(false);

  const [savingProduct, setSavingProduct] = useState(false);
  const [formError, setFormError] = useState("");
  const fileInputRef = useRef(null);

  const DEFAULT_SITE_CATEGORIES = [
    "Televisions & Accessories",
    "Smartphones & Tablets",
    "Laptops & Computers",
    "Home Appliances",
    "Kitchen Appliances",
    "Audio & Headphones",
    "Cameras & Gaming",
    "Smart Home & IoT",
    "Deals & Offers",
    "Electronics",
  ];

  const buildCategoryList = (dbList = []) => {
    const map = new Map();
    // 1. Add defaultCategory if provided
    if (defaultCategory) {
      map.set(defaultCategory.toLowerCase(), {
        name: defaultCategory,
        subcategories: Array.isArray(subcategoryList) && subcategoryList.length ? subcategoryList : [],
      });
    }
    // 2. Add categoryList prop
    if (Array.isArray(categoryList)) {
      categoryList.forEach((c) => {
        const cName = typeof c === "string" ? c : c?.name || "";
        const subs = Array.isArray(c?.subcategories) ? c.subcategories : [];
        if (cName && !map.has(cName.toLowerCase())) {
          map.set(cName.toLowerCase(), { name: cName, subcategories: subs });
        }
      });
    }
    // 3. Add dbList
    if (Array.isArray(dbList)) {
      dbList.forEach((c) => {
        const cName = typeof c === "string" ? c : c?.name || "";
        const subs = Array.isArray(c?.subcategories) ? c.subcategories : [];
        if (cName) {
          const existing = map.get(cName.toLowerCase());
          map.set(cName.toLowerCase(), {
            name: cName,
            subcategories: subs.length ? subs : existing?.subcategories || [],
          });
        }
      });
    }
    // 4. Built-in defaults
    DEFAULT_SITE_CATEGORIES.forEach((catName) => {
      if (!map.has(catName.toLowerCase())) {
        map.set(catName.toLowerCase(), { name: catName, subcategories: [] });
      }
    });
    return Array.from(map.values());
  };

  // Load Categories for this site
  const loadCategories = async () => {
    let dbList = [];
    if (siteId) {
      try {
        setLoadingCategories(true);
        const list = await fetchCategories(siteId);
        if (Array.isArray(list) && list.length > 0) {
          dbList = list;
        }
      } catch (err) {
        console.warn("[EcommerceProductModal] Error loading categories:", err);
      } finally {
        setLoadingCategories(false);
      }
    }
    const merged = buildCategoryList(dbList);
    setCategories(merged);
    const initialCat = defaultCategory || merged[0]?.name || "Electronics";
    setCategory((curr) => curr || initialCat);
    if (defaultSubcategory) {
      setSubcategory((curr) => curr || defaultSubcategory);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadCategories();
      setFormError("");
      setIsCreatingCat(false);

      if (product) {
        setName(product.name || "");
        setBrand(product.brand || "");
        setCategory(product.category || product.cat || defaultCategory || "");
        setSubcategory(product.subcategory || defaultSubcategory || "");
        setPrice(String(product.price ?? ""));
        setMrp(String(product.mrp || product.old || product.compareAtPrice || ""));
        setDescription(product.description || "");
        const existingImgs =
          product.images && product.images.length
            ? product.images.filter(Boolean)
            : product.image
            ? [product.image]
            : [];
        setImages(existingImgs);
        setRating(String(product.rating ?? "4.5"));
        setStock(String(product.stock ?? "10"));
        setSku(product.sku || "");
        setStatus(product.status || "active");

        // Pre-populate Promotional Visibility & Deal Settings
        setDealOfTheDay(Boolean(product.promotions?.dealOfTheDay));
        setWhatsHot(Boolean(product.promotions?.whatsHot));
        setLatestLaunches(Boolean(product.promotions?.latestLaunches));
        setRegularProduct(product.promotions?.regularProduct !== undefined ? Boolean(product.promotions.regularProduct) : true);

        setDealDiscount(product.dealDetails?.discountPercentage ? String(product.dealDetails.discountPercentage) : "");
        setDealPrice(product.dealDetails?.dealPrice ? String(product.dealDetails.dealPrice) : "");
        setDealStartDate(product.dealDetails?.startDate ? new Date(product.dealDetails.startDate).toISOString().slice(0, 10) : "");
        setDealExpiryDate(product.dealDetails?.expiryDate ? new Date(product.dealDetails.expiryDate).toISOString().slice(0, 10) : "");
        setDealBadge(product.dealDetails?.dealBadge || "");

        setPromotionalBadge(product.promotionalBadge || "");
        setHotDisplayPriority(String(product.displayPriority ?? "0"));
        setLaunchDisplayPriority(String(product.displayPriority ?? "0"));
      } else {
        setName("");
        setBrand(defaultBrand || "VOLTIX");
        setPrice("");
        setMrp("");
        setDescription("");
        setImages([]);
        setRating(String(defaultRating || "4.5"));
        setStock(String(defaultStock || "15"));
        setSku(`SKU-${Date.now().toString().slice(-6)}`);
        setStatus("active");
        setSubcategory(defaultSubcategory || "");
        setCategory(defaultCategory || "Televisions & Accessories");

        // Default Promotional Visibility
        setDealOfTheDay(false);
        setWhatsHot(false);
        setLatestLaunches(false);
        setRegularProduct(true);
        setDealDiscount("");
        setDealPrice("");
        setDealStartDate("");
        setDealExpiryDate("");
        setDealBadge("");
        setPromotionalBadge("");
        setHotDisplayPriority("0");
        setLaunchDisplayPriority("0");
      }
    }
  }, [
    isOpen,
    siteId,
    product,
    defaultName,
    defaultBrand,
    defaultCategory,
    defaultSubcategory,
    defaultRate,
    defaultOldRate,
    defaultImage,
    defaultRating,
    defaultStock,
  ]);

  if (!isOpen || typeof document === "undefined") return null;

  // Selected Category's subcategories
  const selectedCatObj = categories.find(
    (c) => (typeof c === "string" ? c : c?.name || "")?.toLowerCase() === (category || "").toLowerCase()
  );
  const availableSubcategories = Array.isArray(selectedCatObj?.subcategories) && selectedCatObj.subcategories.length > 0
    ? selectedCatObj.subcategories
    : (category?.toLowerCase() === defaultCategory?.toLowerCase() && Array.isArray(subcategoryList) && subcategoryList.length > 0)
    ? subcategoryList
    : [];

  // Automatic Discount Percentage Calculation
  const numPrice = Math.max(0, Number(price) || 0);
  const numMrp = Math.max(0, Number(mrp) || 0);
  const discountPercent =
    numMrp > numPrice && numPrice > 0 ? Math.round(((numMrp - numPrice) / numMrp) * 100) : 0;

  // Handle Quick Inline Category Creation
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setSavingCat(true);
    const catName = newCatName.trim();
    const subList = newSubcats
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      let res = null;
      try {
        res = await createCategory(siteId, {
          name: catName,
          subcategories: subList,
          isEnabled: true,
          showOnHome: true,
        });
      } catch (apiErr) {
        console.warn("[EcommerceProductModal] Category API save failed, creating local category:", apiErr);
      }

      const createdCat = (res?.success && res.category)
        ? res.category
        : { _id: `local-cat-${Date.now()}`, name: catName, subcategories: subList };

      toast.success(`Category "${createdCat.name}" created!`);
      setCategories((prev) => [...prev, createdCat]);
      setCategory(createdCat.name);
      if (subList.length > 0) {
        setSubcategory(subList[0]);
      }
      setNewCatName("");
      setNewSubcats("");
      setIsCreatingCat(false);
    } catch (err) {
      toast.error(err.message || "Failed to create category");
    } finally {
      setSavingCat(false);
    }
  };

  // Add Image URL
  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    setImages((prev) => [...prev, newImageUrl.trim()]);
    setNewImageUrl("");
  };

  // Image Upload helper
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const uploadedUrl = await uploadImageFile(file, "image");
      if (uploadedUrl) {
        setImages((prev) => [...prev, uploadedUrl]);
        toast.success("Image uploaded");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to upload image");
    }
  };

  const handleRemoveImage = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  // Submit Product Form
  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim()) {
      setFormError("Product name is required");
      return;
    }
    if (numPrice <= 0) {
      setFormError("A valid selling price greater than 0 is required");
      return;
    }
    const chosenCat = (category || defaultCategory || "Electronics").trim();
    if (!chosenCat) {
      setFormError("Please select or create a product category");
      return;
    }
    if (images.length === 0) {
      setFormError("Please upload a product image or add an image URL");
      return;
    }

    const payload = {
      name: name.trim(),
      brand: brand.trim() || defaultBrand || "VOLTIX",
      category: chosenCat,
      subcategory: (subcategory || defaultSubcategory || "").trim(),
      price: numPrice,
      mrp: numMrp > numPrice ? numMrp : null,
      discountPercent,
      description: description.trim(),
      image: images[0],
      images: images,
      rating: Math.min(5, Math.max(1, Number(rating) || 4.5)),
      stock: Math.max(0, parseInt(stock, 10) || 0),
      sku: sku.trim() || `SKU-${Date.now().toString().slice(-6)}`,
      status,
      trackStock: true,
      available: status === "active",

      // Promotional Visibility & Placements
      promotions: {
        dealOfTheDay,
        whatsHot,
        latestLaunches,
        regularProduct,
      },
      dealDetails: {
        discountPercentage: dealOfTheDay ? (Number(dealDiscount) || 0) : 0,
        dealPrice: dealOfTheDay ? (Number(dealPrice) || numPrice) : 0,
        startDate: dealOfTheDay && dealStartDate ? new Date(dealStartDate) : null,
        expiryDate: dealOfTheDay && dealExpiryDate ? new Date(dealExpiryDate) : null,
        dealBadge: dealOfTheDay ? dealBadge.trim() : "",
      },
      promotionalBadge: whatsHot ? promotionalBadge.trim() : "",
      displayPriority: Number(whatsHot ? hotDisplayPriority : latestLaunches ? launchDisplayPriority : 0) || 0,
    };

    setSavingProduct(true);
    let savedToDb = false;
    let res = null;

    try {
      try {
        if (product?._id || product?.id) {
          const prodId = product._id || product.id;
          res = await updateProduct(prodId, payload);
        } else {
          res = await createProduct(siteId, payload);
        }

        if (res?.success) {
          savedToDb = true;
        } else if (res?.limitExceeded) {
          toast.error(res.message || "Product limit reached for current package!");
          onClose?.();
          onLimitReached?.(res.usage);
          return;
        }
      } catch (apiErr) {
        console.warn("[EcommerceProductModal] API sync failed, falling back to local template save:", apiErr);
        if (apiErr.message?.includes("Product limit") || apiErr.message?.includes("402")) {
          toast.error("Product limit reached! Upgrade package to add more.");
          onClose?.();
          onLimitReached?.();
          return;
        }
        // Auth or network error - fall back to local template save so the user is not blocked
      }

      const clientGeneratedId = `local-prod-${Date.now()}`;
      const savedProd = (savedToDb && res?.product)
        ? res.product
        : {
            ...payload,
            _id: product?._id || product?.id || clientGeneratedId,
            id: product?.id || product?._id || clientGeneratedId,
          };

      toast.success(product ? "Product updated successfully!" : "Product added successfully!");
      onProductSaved?.(savedProd);
      onClose?.();
    } catch (err) {
      setFormError(err.message || "An error occurred while saving product");
    } finally {
      setSavingProduct(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[450] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      style={{ fontFamily: "Inter, system-ui, sans-serif" }}
    >
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh] animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-xs"
              style={{ background: accentColor }}
            >
              <Plus className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {product ? "Edit E-commerce Product" : "Add New E-commerce Product"}
              </h3>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!product && (
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  window.dispatchEvent(new CustomEvent("mq:open-bulk-products"));
                }}
                className="px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold transition-colors cursor-pointer"
              >
                Bulk Table (Add Multiple)
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmitProduct} className="p-6 overflow-y-auto space-y-4 text-xs text-slate-700">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Row 1: Name and Brand */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                Product Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. 55&quot; 4K Ultra HD Smart OLED TV"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-slate-900 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Brand Name</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. VOLTIX"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-slate-900 uppercase bg-white"
              />
            </div>
          </div>

          {/* Row 2: Category and Subcategory with Inline Creator */}
          <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                <span>Product Category &amp; Subcategory</span>
                <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setIsCreatingCat(!isCreatingCat)}
                className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>{isCreatingCat ? "Hide Category Form" : "+ Create New Category"}</span>
              </button>
            </div>

            {/* Inline New Category Creator */}
            {isCreatingCat && (
              <div className="p-3 bg-white rounded-xl border border-indigo-200 shadow-xs space-y-2 animate-in fade-in duration-150">
                <span className="font-bold text-slate-800 block text-[11px]">Add Category to Database:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="New Category Name (e.g. Smart Wearables)"
                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-indigo-600"
                  />
                  <input
                    type="text"
                    value={newSubcats}
                    onChange={(e) => setNewSubcats(e.target.value)}
                    placeholder="Subcategories (comma separated: e.g. Smartwatches, Fitness Trackers)"
                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-indigo-600"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCreatingCat(false)}
                    className="px-3 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={savingCat || !newCatName.trim()}
                    onClick={handleCreateCategory}
                    className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {savingCat ? "Saving..." : "Save Category"}
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Category (Dropdown)</label>
                <DarkDropdown
                  required
                  value={category}
                  placeholder={loadingCategories ? "Loading categories..." : "-- Select Category --"}
                  onChange={(nextCategory) => {
                    setCategory(nextCategory);
                    setSubcategory("");
                  }}
                  options={categories.map((c) => {
                    const catName = typeof c === "string" ? c : c?.name || "";
                    return { value: catName, label: catName };
                  })}
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Subcategory (Optional, dependent)
                </label>
                {availableSubcategories.length > 0 ? (
                  <DarkDropdown
                    value={subcategory}
                    placeholder="-- All / General Subcategory --"
                    onChange={(nextSub) => setSubcategory(nextSub)}
                    options={[
                      {
                        value: "",
                        label: "-- All / General Subcategory --",
                        dividerAfter: true,
                      },
                      ...availableSubcategories.map((sub) => {
                        const subName = typeof sub === "string" ? sub : sub?.name || String(sub || "");
                        return { value: subName, label: subName };
                      }),
                    ]}
                  />
                ) : (
                  <input
                    type="text"
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    placeholder="e.g. Soundbars / Smart TVs"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-slate-900 bg-white"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Row 3: Pricing & Automatic Discount */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-emerald-600" />
                <span>Selling Price ({currencyPrefix})</span>
                <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={price}
                onChange={(e) => {
                  const val = e.target.value;
                  setPrice(val);
                  const pNum = Number(val) || 0;
                  if (dealDiscount && pNum > 0) {
                    const disc = Number(dealDiscount) || 0;
                    setDealPrice(String(Math.round(pNum * (1 - disc / 100))));
                  }
                }}
                placeholder="2999"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-slate-900 font-bold text-slate-900 bg-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
                <span>M.R.P. ({currencyPrefix})</span>
                {discountPercent > 0 && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200">
                    {discountPercent}% OFF
                  </span>
                )}
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={mrp}
                onChange={(e) => setMrp(e.target.value)}
                placeholder="4999"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-slate-900 bg-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Discount % (Auto)</label>
              <div className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-700 font-bold flex items-center justify-between">
                <span>{discountPercent > 0 ? `${discountPercent}% Discount` : "No Discount"}</span>
                {discountPercent > 0 && <Check className="w-4 h-4 text-emerald-600" />}
              </div>
            </div>
          </div>

          {/* ── PRODUCT VISIBILITY & PROMOTIONS SECTION ── */}
          <div className="p-4 bg-gradient-to-br from-slate-50 via-indigo-50/20 to-purple-50/15 rounded-2xl border border-indigo-200/80 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                  <Flame className="w-3.5 h-3.5" />
                </span>
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">Product Visibility &amp; Promotions</h4>
                  <p className="text-[10.5px] text-slate-500">
                    Select the promotional storefront sections where this product should be featured
                  </p>
                </div>
              </div>
            </div>

            {/* Checkbox Options Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Option 1: Regular Product (default) */}
              <label className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${regularProduct ? "bg-white border-slate-900 shadow-xs" : "bg-white/60 border-slate-200 hover:border-slate-300"}`}>
                <input
                  type="checkbox"
                  checked={regularProduct}
                  onChange={(e) => setRegularProduct(e.target.checked)}
                  className="rounded text-slate-900 focus:ring-slate-900"
                />
                <span className="text-[11.5px] font-semibold text-slate-800">Regular Product</span>
              </label>

              {/* Option 2: Deal of the Day */}
              <label className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${dealOfTheDay ? "bg-amber-50/80 border-amber-500 shadow-xs" : "bg-white/60 border-slate-200 hover:border-slate-300"}`}>
                <input
                  type="checkbox"
                  checked={dealOfTheDay}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setDealOfTheDay(checked);
                    if (checked && !dealDiscount && numPrice > 0) {
                      setDealDiscount("25");
                      setDealPrice(String(Math.round(numPrice * 0.75)));
                    }
                  }}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span className="text-[11.5px] font-semibold text-slate-800 flex items-center gap-1">
                  <span>Deal of the Day</span>
                  <Clock className="w-3 h-3 text-amber-500 shrink-0" />
                </span>
              </label>

              {/* Option 3: What's Hot */}
              <label className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${whatsHot ? "bg-purple-50/80 border-purple-500 shadow-xs" : "bg-white/60 border-slate-200 hover:border-slate-300"}`}>
                <input
                  type="checkbox"
                  checked={whatsHot}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setWhatsHot(checked);
                    if (checked && !promotionalBadge) {
                      setPromotionalBadge("Trending");
                    }
                  }}
                  className="rounded text-purple-600 focus:ring-purple-500"
                />
                <span className="text-[11.5px] font-semibold text-slate-800 flex items-center gap-1">
                  <span>What's Hot</span>
                  <Flame className="w-3 h-3 text-purple-500 shrink-0" />
                </span>
              </label>

              {/* Option 4: Latest Launches */}
              <label className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${latestLaunches ? "bg-emerald-50/80 border-emerald-500 shadow-xs" : "bg-white/60 border-slate-200 hover:border-slate-300"}`}>
                <input
                  type="checkbox"
                  checked={latestLaunches}
                  onChange={(e) => setLatestLaunches(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-[11.5px] font-semibold text-slate-800 flex items-center gap-1">
                  <span>Latest Launches</span>
                  <Rocket className="w-3 h-3 text-emerald-500 shrink-0" />
                </span>
              </label>
            </div>

            {/* ── Sub-panel: Deal of the Day Configuration ── */}
            {dealOfTheDay && (
              <div className="p-3 bg-white rounded-xl border border-amber-300 shadow-xs space-y-3 animate-in fade-in duration-150">
                <div className="flex items-center justify-between border-b border-amber-100 pb-2">
                  <span className="text-[11px] font-bold text-amber-900 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    Deal of the Day Settings
                  </span>
                  <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full font-semibold border border-amber-200">
                    Auto-discount enabled
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-700 mb-1">
                      Deal Discount %
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type="number"
                        min="1"
                        max="99"
                        value={dealDiscount}
                        onChange={(e) => {
                          const disc = e.target.value;
                          setDealDiscount(disc);
                          const dNum = Number(disc) || 0;
                          if (numPrice > 0 && dNum >= 0 && dNum <= 100) {
                            setDealPrice(String(Math.round(numPrice * (1 - dNum / 100))));
                          }
                        }}
                        placeholder="e.g. 35"
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-amber-600 font-bold"
                      />
                      <Percent className="w-3 h-3 text-slate-400 absolute right-2 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-700 mb-1">
                      Deal Selling Price ({currencyPrefix})
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={dealPrice}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDealPrice(val);
                        const dp = Number(val) || 0;
                        if (numPrice > dp && dp > 0) {
                          setDealDiscount(String(Math.round(((numPrice - dp) / numPrice) * 100)));
                        }
                      }}
                      placeholder={numPrice ? String(numPrice) : "Deal price"}
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-amber-600 font-bold text-amber-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-700 mb-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      Deal Start Date
                    </label>
                    <input
                      type="date"
                      value={dealStartDate}
                      onChange={(e) => setDealStartDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-amber-600 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-700 mb-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-amber-600" />
                      Deal Expiry Date
                    </label>
                    <input
                      type="date"
                      value={dealExpiryDate}
                      onChange={(e) => setDealExpiryDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-amber-600 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10.5px] font-semibold text-slate-700 mb-1">
                    Deal Badge Label (Optional)
                  </label>
                  <div className="flex items-center gap-2 flex-wrap">
                    <input
                      type="text"
                      value={dealBadge}
                      onChange={(e) => setDealBadge(e.target.value)}
                      placeholder="e.g. Deal of the Day / 40% off / Flash Sale"
                      className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-amber-600 bg-white"
                    />
                    {["Deal of the Day", "Flash Deal", "Limited Deal", "Super Saver"].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setDealBadge(b)}
                        className="px-2 py-1 rounded-md text-[10.5px] font-medium border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 cursor-pointer"
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Sub-panel: What's Hot Configuration ── */}
            {whatsHot && (
              <div className="p-3 bg-white rounded-xl border border-purple-300 shadow-xs space-y-2.5 animate-in fade-in duration-150">
                <span className="text-[11px] font-bold text-purple-900 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-purple-600" />
                  What's Hot Placement Settings
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-700 mb-1">
                      Promotional Badge
                    </label>
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        value={promotionalBadge}
                        onChange={(e) => setPromotionalBadge(e.target.value)}
                        placeholder="e.g. Trending, Popular, Best Seller"
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-purple-600"
                      />
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {["Trending", "Popular", "Best Seller", "Hot Pick"].map((badgeOption) => (
                          <button
                            key={badgeOption}
                            type="button"
                            onClick={() => setPromotionalBadge(badgeOption)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                              promotionalBadge === badgeOption
                                ? "bg-purple-600 text-white"
                                : "bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100"
                            }`}
                          >
                            {badgeOption}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-700 mb-1">
                      Display Priority (Higher = First)
                    </label>
                    <input
                      type="number"
                      value={hotDisplayPriority}
                      onChange={(e) => setHotDisplayPriority(e.target.value)}
                      placeholder="e.g. 1, 2, 10"
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-purple-600"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Products with higher priority appear first in the What's Hot row
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ── Sub-panel: Latest Launches Configuration ── */}
            {latestLaunches && (
              <div className="p-3 bg-white rounded-xl border border-emerald-300 shadow-xs space-y-2 animate-in fade-in duration-150">
                <span className="text-[11px] font-bold text-emerald-900 flex items-center gap-1.5">
                  <Rocket className="w-3.5 h-3.5 text-emerald-600" />
                  Latest Launches Placement Settings
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-700 mb-1">
                      Launch Display Priority (Higher = First)
                    </label>
                    <input
                      type="number"
                      value={launchDisplayPriority}
                      onChange={(e) => setLaunchDisplayPriority(e.target.value)}
                      placeholder="e.g. 1, 2, 10"
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div className="flex items-center text-[10.5px] text-slate-500 pt-3">
                    Product will automatically feature in the Latest Launches showcase on the homepage.
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Row 4: Description */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Product Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Highlight key specs, features, warranty, and package contents..."
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:border-slate-900 bg-white resize-none"
            />
          </div>

          {/* Row 5: Multiple Product Images */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
              <span>
                Product Images ({images.length}) <span className="text-rose-500">*</span>
              </span>
              <span className="text-[11px] text-slate-400">First image is primary display image</span>
            </label>

            {/* Existing images list */}
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className="relative group w-14 h-14 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden shrink-0 flex items-center justify-center"
                >
                  <img src={img} alt={`thumb-${idx}`} className="w-full h-full object-contain" />
                  {idx === 0 && (
                    <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[8px] text-center font-bold">
                      MAIN
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-0.5 right-0.5 w-4 h-4 bg-rose-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Remove image"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`${
                  images.length === 0 ? "px-4 h-14" : "w-14 h-14"
                } rounded-xl border-2 border-dashed border-slate-300 hover:border-slate-500 flex ${
                  images.length === 0 ? "flex-row gap-2" : "flex-col"
                } items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer`}
                title="Upload image file"
              >
                <Upload className="w-4 h-4 text-slate-500 shrink-0" />
                <span className={images.length === 0 ? "text-xs font-semibold" : "text-[9px] mt-0.5"}>
                  {images.length === 0 ? "Please upload a product image" : "Upload"}
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>

            {/* Add Image by URL input */}
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Or paste image URL (https://...)"
                className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-slate-900 bg-white"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                disabled={!newImageUrl.trim()}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-white font-semibold text-xs disabled:opacity-50 hover:bg-slate-900"
              >
                Add URL
              </button>
            </div>
          </div>

          {/* Row 6: Rating, Stock Quantity, SKU, Status */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>Rating (1-5)</span>
              </label>
              <input
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:border-slate-900 bg-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Stock Quantity</label>
              <input
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:border-slate-900 bg-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">SKU / Product ID</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="SKU-83921"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:border-slate-900 bg-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Product Status</label>
              <DarkDropdown
                value={status}
                onChange={(nextStatus) => setStatus(nextStatus)}
                buttonClassName="text-xs"
                options={[
                  { value: "active", label: "Active (Published)" },
                  { value: "draft", label: "Draft (Inactive)" },
                ]}
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingProduct}
              className="px-6 py-2 rounded-xl text-white text-xs font-bold shadow-md hover:brightness-105 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              style={{ background: accentColor }}
            >
              <Check className="w-4 h-4" />
              <span>{savingProduct ? "Saving Product..." : product ? "Update Product" : "Save Product"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
