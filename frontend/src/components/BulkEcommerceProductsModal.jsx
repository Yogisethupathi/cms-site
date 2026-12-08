import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Plus,
  Copy,
  Trash2,
  FolderPlus,
  Layers,
  Check,
  AlertCircle,
  Upload,
  Image as ImageIcon,
  Table2,
  Flame,
  Clock,
  Rocket,
  Sparkles,
} from "lucide-react";
import {
  fetchCategories,
  fetchProducts,
  createCategory,
  bulkCreateProducts,
  fetchPackageStatus,
  uploadImageFile,
} from "@shared/utils/ecommerceApi.js";
import DarkDropdown from "@shared/components/DarkDropdown.jsx";
import { toast } from "../utils/toast.js";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=700&q=80";

const DEFAULT_SITE_CATEGORIES = [
  "Televisions",
  "Home Appliances",
  "Phones & Wearables",
  "Computers & Tablets",
  "Kitchen Appliances",
  "Audio",
  "Cameras & Gaming",
  "Deals & Offers",
  "Electronics",
];

function createBlankRow(index, defaultCategory = "", defaultBrand = "VOLTIX") {
  const uniqueSuffix = `${Date.now().toString().slice(-4)}${index + 1}`;
  return {
    rowKey: `row_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 6)}`,
    name: "",
    brand: defaultBrand,
    category: defaultCategory || "",
    subcategory: "",
    price: "",
    mrp: "",
    description: "",
    image: "",
    stock: "15",
    sku: `SKU-${uniqueSuffix}`,
    status: "active",
    regularProduct: true,
    dealOfTheDay: false,
    dealDiscount: "25",
    dealExpiryDate: "",
    whatsHot: false,
    promotionalBadge: "Trending",
    latestLaunches: false,
  };
}

export default function BulkEcommerceProductsModal({
  isOpen,
  onClose,
  onProductsSaved,
  onLimitReached,
  siteId,
  accentColor = "#0a8f6a",
  currencyPrefix = "₹",
  defaultBrand = "VOLTIX",
}) {
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [rows, setRows] = useState([]);
  const [rowErrors, setRowErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [savingAll, setSavingAll] = useState(false);
  const [usageInfo, setUsageInfo] = useState(null);
  const [siteProductCount, setSiteProductCount] = useState(0);

  // Inline Category Creator
  const [isCreatingCat, setIsCreatingCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newSubcats, setNewSubcats] = useState("");
  const [savingCat, setSavingCat] = useState(false);

  const fileInputRef = useRef(null);
  const activeUploadRowRef = useRef(null);
  const [uploadingRowKey, setUploadingRowKey] = useState(null);

  const buildCategoryList = (dbList = []) => {
    const map = new Map();
    if (Array.isArray(dbList)) {
      dbList.forEach((c) => {
        const cName = typeof c === "string" ? c : c?.name || "";
        const subs = Array.isArray(c?.subcategories) ? c.subcategories : [];
        if (cName) {
          map.set(cName.toLowerCase(), { name: cName, subcategories: subs });
        }
      });
    }
    DEFAULT_SITE_CATEGORIES.forEach((catName) => {
      if (!map.has(catName.toLowerCase())) {
        map.set(catName.toLowerCase(), { name: catName, subcategories: [] });
      }
    });
    return Array.from(map.values());
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;
    setFormError("");
    setRowErrors({});
    setIsCreatingCat(false);

    const loadInitial = async () => {
      let dbCats = [];
      if (siteId) {
        try {
          setLoadingCategories(true);
          const list = await fetchCategories(siteId);
          if (Array.isArray(list)) dbCats = list;
        } catch {
          // Ignore category fetch failures, fall back to built-ins
        } finally {
          if (active) setLoadingCategories(false);
        }

        fetchPackageStatus(siteId)
          .then((res) => {
            if (active && res?.usage) setUsageInfo(res.usage);
          })
          .catch(() => {});

        fetchProducts({ siteId })
          .then((list) => {
            if (active && Array.isArray(list)) {
              setSiteProductCount(list.length);
            }
          })
          .catch(() => {});
      }

      if (!active) return;
      const merged = buildCategoryList(dbCats);
      setCategories(merged);
      const firstCat = merged[0]?.name || "Electronics";
      setRows((prev) =>
        prev.length > 0
          ? prev.map((r) => ({ ...r, category: r.category || firstCat }))
          : [
              createBlankRow(0, firstCat, defaultBrand),
              createBlankRow(1, firstCat, defaultBrand),
              createBlankRow(2, firstCat, defaultBrand),
            ]
      );
    };

    loadInitial();
    return () => {
      active = false;
    };
  }, [isOpen, siteId, defaultBrand]);

  if (!isOpen || typeof document === "undefined") return null;

  const defaultCat = categories[0]?.name || "Electronics";
  const effectiveLimit = usageInfo?.purchasedLimit ? Math.max(50, Number(usageInfo.purchasedLimit)) : 50;
  const activeProductCount = Math.max(siteProductCount, Number(usageInfo?.activeProducts) || 0);
  const remainingSlots = Math.max(0, effectiveLimit - activeProductCount);
  const siteCategoryCount = categories.length;

  const triggerLimitUpgrade = () => {
    toast.error(`Product limit (${effectiveLimit}) reached. Upgrade your package to add more products.`);
    onLimitReached?.({
      activeProducts: activeProductCount,
      purchasedLimit: effectiveLimit,
      remainingSlots,
    });
  };

  const updateRow = (rowKey, patch) => {
    setRows((prev) =>
      prev.map((row) => (row.rowKey === rowKey ? { ...row, ...patch } : row))
    );
    setRowErrors((prev) => {
      if (!prev[rowKey]) return prev;
      const copy = { ...prev };
      delete copy[rowKey];
      return copy;
    });
    if (formError) setFormError("");
  };

  const addRows = (count = 1) => {
    if (activeProductCount + rows.length + count > effectiveLimit) {
      triggerLimitUpgrade();
      return;
    }
    setRows((prev) => [
      ...prev,
      ...Array.from({ length: count }, (_, idx) =>
        createBlankRow(prev.length + idx, defaultCat, defaultBrand)
      ),
    ]);
  };

  const duplicateRow = (row) => {
    if (activeProductCount + rows.length + 1 > effectiveLimit) {
      triggerLimitUpgrade();
      return;
    }
    setRows((prev) => {
      const idx = prev.findIndex((r) => r.rowKey === row.rowKey);
      const clone = {
        ...row,
        rowKey: `row_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        sku: `SKU-${Date.now().toString().slice(-4)}${prev.length + 1}`,
      };
      const next = [...prev];
      next.splice(idx + 1, 0, clone);
      return next;
    });
  };

  const removeRow = (rowKey) => {
    setRows((prev) => {
      if (prev.length <= 1) {
        return [createBlankRow(0, defaultCat, defaultBrand)];
      }
      return prev.filter((r) => r.rowKey !== rowKey);
    });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    const targetRowKey = activeUploadRowRef.current;
    e.target.value = "";
    if (!file || !targetRowKey) return;
    setUploadingRowKey(targetRowKey);
    try {
      const uploadedUrl = await uploadImageFile(file, "image");
      if (uploadedUrl) {
        updateRow(targetRowKey, { image: uploadedUrl });
        toast.success("Image uploaded");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to upload image");
    } finally {
      setUploadingRowKey(null);
    }
  };

  const handleCreateCategory = async (e) => {
    e?.preventDefault?.();
    const catName = newCatName.trim();
    if (!catName) {
      toast.error("Category name is required");
      return;
    }
    const subList = newSubcats
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setSavingCat(true);
    try {
      let res = null;
      if (siteId) {
        try {
          res = await createCategory(siteId, {
            name: catName,
            subcategories: subList,
            isEnabled: true,
            showOnHome: true,
          });
        } catch {
          // Local category fallback
        }
      }
      const createdCat =
        res?.success && res.category
          ? res.category
          : {
              _id: `local-cat-${Date.now()}`,
              name: catName,
              subcategories: subList,
            };

      toast.success(`Category "${createdCat.name}" added`);
      setCategories((prev) => [
        createdCat,
        ...prev.filter((c) => c.name.toLowerCase() !== createdCat.name.toLowerCase()),
      ]);
      setNewCatName("");
      setNewSubcats("");
      setIsCreatingCat(false);
    } finally {
      setSavingCat(false);
    }
  };

  const getSubcategoriesFor = (catName) => {
    const found = categories.find(
      (c) => (c.name || "").toLowerCase() === (catName || "").toLowerCase()
    );
    return Array.isArray(found?.subcategories) ? found.subcategories : [];
  };

  const isRowBlank = (row) => !row.name.trim() && !String(row.price || "").trim();

  const handleSaveAll = async (e) => {
    e?.preventDefault?.();
    setFormError("");
    setRowErrors({});

    const nonEmptyRows = rows.filter((r) => !isRowBlank(r));
    if (nonEmptyRows.length === 0) {
      setFormError("Fill in at least one product row (Product Name and Selling Price) before saving.");
      return;
    }

    const errors = {};
    const payloads = [];

    nonEmptyRows.forEach((row) => {
      const rowNum = rows.findIndex((r) => r.rowKey === row.rowKey) + 1;
      const numPrice = Number(row.price) || 0;
      const numMrp = Number(row.mrp) || 0;

      if (!row.name.trim()) {
        errors[row.rowKey] = `Row ${rowNum}: Product Name is required`;
        return;
      }
      if (numPrice <= 0) {
        errors[row.rowKey] = `Row ${rowNum}: Selling Price must be greater than 0`;
        return;
      }
      const chosenCat = (row.category || defaultCat || "Electronics").trim();
      if (!chosenCat) {
        errors[row.rowKey] = `Row ${rowNum}: Category is required`;
        return;
      }
      if (!String(row.image || "").trim()) {
        errors[row.rowKey] = `Row ${rowNum}: Please upload a product image or paste an image URL`;
        return;
      }

      const discountPercent =
        numMrp > numPrice ? Math.round(((numMrp - numPrice) / numMrp) * 100) : 0;
      const dealDisc = row.dealOfTheDay ? Math.min(99, Math.max(0, Number(row.dealDiscount) || 0)) : 0;
      const computedDealPrice = row.dealOfTheDay
        ? Math.round(numPrice * (1 - dealDisc / 100))
        : 0;

      payloads.push({
        name: row.name.trim(),
        brand: (row.brand || defaultBrand || "VOLTIX").trim(),
        category: chosenCat,
        subcategory: (row.subcategory || "").trim(),
        price: numPrice,
        mrp: numMrp > numPrice ? numMrp : null,
        discountPercent,
        description: (row.description || "").trim(),
        image: row.image.trim(),
        images: [row.image.trim()],
        rating: 4.5,
        stock: Math.max(0, parseInt(row.stock, 10) || 0),
        sku: (row.sku || `SKU-${Date.now().toString().slice(-6)}`).trim(),
        status: row.status || "active",
        trackStock: true,
        available: (row.status || "active") === "active",
        promotions: {
          dealOfTheDay: Boolean(row.dealOfTheDay),
          whatsHot: Boolean(row.whatsHot),
          latestLaunches: Boolean(row.latestLaunches),
          regularProduct: Boolean(row.regularProduct),
        },
        dealDetails: {
          discountPercentage: dealDisc,
          dealPrice: computedDealPrice,
          startDate: null,
          expiryDate:
            row.dealOfTheDay && row.dealExpiryDate
              ? new Date(row.dealExpiryDate)
              : null,
          dealBadge: row.dealOfTheDay ? "Deal of the Day" : "",
        },
        promotionalBadge: row.whatsHot ? (row.promotionalBadge || "Trending").trim() : "",
        displayPriority: row.whatsHot || row.latestLaunches ? 10 : 0,
      });
    });

    if (Object.keys(errors).length > 0) {
      setRowErrors(errors);
      setFormError(Object.values(errors)[0]);
      return;
    }

    if (activeProductCount + payloads.length > effectiveLimit) {
      triggerLimitUpgrade();
      return;
    }

    setSavingAll(true);
    try {
      let savedProducts = [];
      let savedToDb = false;

      if (siteId) {
        try {
          const res = await bulkCreateProducts(siteId, payloads);
          if (res?.limitExceeded) {
            toast.error(res.message || "Product limit reached for current package.");
            onLimitReached?.(res.usage);
            return;
          }
          if (res?.success) {
            savedToDb = true;
            savedProducts = Array.isArray(res.products) && res.products.length > 0
              ? res.products
              : payloads.map((p, idx) => ({ ...p, id: `bulk-${Date.now()}-${idx}` }));
          }
        } catch (apiErr) {
          if (apiErr?.status === 402 || apiErr?.message?.includes("limit")) {
            toast.error(apiErr.message || "Product limit reached! Upgrade your package.");
            onLimitReached?.(apiErr?.data?.usage);
            return;
          }
          console.warn("[BulkEcommerceProductsModal] Bulk API failed, falling back locally:", apiErr);
        }
      }

      if (!savedToDb) {
        savedProducts = payloads.map((p, idx) => ({
          ...p,
          id: `local-bulk-${Date.now()}-${idx}`,
          isLocalOnly: true,
        }));
      }

      window.dispatchEvent(
        new CustomEvent("mq:products-updated", {
          detail: { siteId: siteId || "electro-store", products: savedProducts },
        })
      );

      onProductsSaved?.(savedProducts);
      toast.success(
        `${savedProducts.length} product${savedProducts.length === 1 ? "" : "s"} ${
          savedToDb ? "saved to store" : "added to storefront"
        }!`
      );
      setRows([
        createBlankRow(0, defaultCat, defaultBrand),
        createBlankRow(1, defaultCat, defaultBrand),
        createBlankRow(2, defaultCat, defaultBrand),
      ]);
      onClose?.();
    } finally {
      setSavingAll(false);
    }
  };

  const readyCount = rows.filter((r) => r.name.trim() && Number(r.price) > 0).length;

  return createPortal(
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center p-2 sm:p-4 bg-black/55 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !savingAll) onClose?.();
      }}
    >
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-[96vw] xl:max-w-7xl h-[82vh] min-h-[460px] max-h-[92vh] flex flex-col overflow-hidden text-xs">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
              style={{ background: accentColor }}
            >
              <Table2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <span>Bulk Add E-commerce Products</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {readyCount} ready
                </span>
              </h3>
              <p className="text-[11px] text-slate-500">
                Fill in your entire store catalog in rows below and save every product at once.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
              Slots: {remainingSlots} / {effectiveLimit} left • {activeProductCount} products • {siteCategoryCount} categories
            </span>
            <button
              type="button"
              onClick={() => setIsCreatingCat((v) => !v)}
              className="px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold text-[11px] flex items-center gap-1.5 cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>{isCreatingCat ? "Hide Category Form" : "+ Create New Category"}</span>
            </button>
            <button
              type="button"
              onClick={() => addRows(1)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Row</span>
            </button>
            <button
              type="button"
              onClick={() => addRows(3)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] cursor-pointer"
            >
              +3 Rows
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={savingAll}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              title="Skip for now"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Inline Category Creator Bar */}
        {isCreatingCat && (
          <div className="px-5 py-3 bg-indigo-50/60 border-b border-indigo-200 flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 text-indigo-800 font-bold text-[11px] mr-2">
              <Layers className="w-3.5 h-3.5" />
              <span>New Category:</span>
            </div>
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Category Name (e.g. Smart Home)"
              className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg outline-none focus:border-indigo-600 min-w-[200px]"
            />
            <input
              type="text"
              value={newSubcats}
              onChange={(e) => setNewSubcats(e.target.value)}
              placeholder="Subcategories comma-separated (optional)"
              className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg outline-none focus:border-indigo-600 flex-1 min-w-[220px]"
            />
            <button
              type="button"
              disabled={savingCat || !newCatName.trim()}
              onClick={handleCreateCategory}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs disabled:opacity-50 cursor-pointer"
            >
              {savingCat ? "Saving..." : "Save Category"}
            </button>
          </div>
        )}

        {/* Validation Error Banner */}
        {formError && (
          <div className="mx-5 mt-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-medium flex items-center gap-2 text-xs shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* Scrollable Products Table */}
        <form onSubmit={handleSaveAll} className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-0 p-4 sm:p-5 flex flex-col">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
            <div className="flex-1 min-h-0 border border-slate-200 rounded-2xl overflow-auto shadow-xs bg-white">
              <table className="w-full min-w-[1520px] text-left border-collapse">
                <thead className="sticky top-0 z-20 bg-slate-100">
                  <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                    <th className="py-2.5 px-3 w-16 text-center sticky left-0 bg-slate-100 z-30">#</th>
                    <th className="py-2.5 px-2.5 min-w-[210px]">
                      Product Name <span className="text-rose-500">*</span>
                    </th>
                    <th className="py-2.5 px-2.5 w-28">Brand</th>
                    <th className="py-2.5 px-2.5 min-w-[180px]">
                      Category <span className="text-rose-500">*</span>
                    </th>
                    <th className="py-2.5 px-2.5 min-w-[180px]">Subcategory</th>
                    <th className="py-2.5 px-2.5 min-w-[120px]">
                      Price ({currencyPrefix}) <span className="text-rose-500">*</span>
                    </th>
                    <th className="py-2.5 px-2.5 min-w-[125px]">M.R.P. / Off%</th>
                    <th className="py-2.5 px-2.5 min-w-[250px]">Visibility &amp; Promotions</th>
                    <th className="py-2.5 px-2.5 min-w-[200px]">Image (Upload / URL)</th>
                    <th className="py-2.5 px-2.5 w-20">Stock</th>
                    <th className="py-2.5 px-2.5 min-w-[160px]">Product ID</th>
                    <th className="py-2.5 px-2.5 w-32">Status</th>
                    <th className="py-2.5 px-2.5 min-w-[180px]">Description</th>
                    <th className="py-2.5 px-3 w-24 text-center sticky right-0 bg-slate-100 z-30">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {rows.map((row, idx) => {
                    const numPrice = Number(row.price) || 0;
                    const numMrp = Number(row.mrp) || 0;
                    const discountPercent =
                      numMrp > numPrice && numPrice > 0
                        ? Math.round(((numMrp - numPrice) / numMrp) * 100)
                        : 0;
                    const subs = getSubcategoriesFor(row.category);
                    const hasRowError = Boolean(rowErrors[row.rowKey]);

                    return (
                      <tr
                        key={row.rowKey}
                        className={`align-top transition-colors ${
                          hasRowError ? "bg-rose-50/50" : "hover:bg-slate-50/70"
                        }`}
                      >
                        <td className="py-2.5 px-3 text-center font-bold text-slate-500 sticky left-0 bg-white z-10 border-r border-slate-100">
                          {idx + 1}
                        </td>

                        {/* Product Name */}
                        <td className="py-2 px-2">
                          <input
                            type="text"
                            value={row.name}
                            onChange={(e) => updateRow(row.rowKey, { name: e.target.value })}
                            placeholder="e.g. Flagship 5G Phone"
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-slate-900 bg-white font-medium"
                          />
                        </td>

                        {/* Brand */}
                        <td className="py-2 px-2">
                          <input
                            type="text"
                            value={row.brand}
                            onChange={(e) => updateRow(row.rowKey, { brand: e.target.value })}
                            placeholder="VOLTIX"
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-slate-900 uppercase bg-white"
                          />
                        </td>

                        {/* Category Dropdown */}
                        <td className="py-2 px-2">
                          <DarkDropdown
                            value={row.category}
                            placeholder={loadingCategories ? "Loading..." : "Select Category"}
                            buttonClassName="text-xs py-1.5 px-2.5 rounded-lg"
                            onChange={(nextCat) =>
                              updateRow(row.rowKey, { category: nextCat, subcategory: "" })
                            }
                            options={categories.map((c) => {
                              const cName = typeof c === "string" ? c : c?.name || "";
                              return { value: cName, label: cName };
                            })}
                          />
                        </td>

                        {/* Dependent Subcategory */}
                        <td className="py-2 px-2">
                          {subs.length > 0 ? (
                            <DarkDropdown
                              value={row.subcategory}
                              placeholder="General"
                              buttonClassName="text-xs py-1.5 px-2.5 rounded-lg"
                              onChange={(nextSub) =>
                                updateRow(row.rowKey, { subcategory: nextSub })
                              }
                              options={[
                                { value: "", label: "-- General --", dividerAfter: true },
                                ...subs.map((s) => {
                                  const sName =
                                    typeof s === "string" ? s : s?.name || String(s || "");
                                  return { value: sName, label: sName };
                                }),
                              ]}
                            />
                          ) : (
                            <input
                              type="text"
                              value={row.subcategory}
                              onChange={(e) =>
                                updateRow(row.rowKey, { subcategory: e.target.value })
                              }
                              placeholder="Subcategory"
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-slate-900 bg-white"
                            />
                          )}
                        </td>

                        {/* Selling Price */}
                        <td className="py-2 px-2">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={row.price}
                            onChange={(e) => updateRow(row.rowKey, { price: e.target.value })}
                            placeholder="2999"
                            className="w-full min-w-[100px] px-3 py-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-slate-900 font-bold text-slate-900 bg-white"
                          />
                        </td>

                        {/* MRP + Auto Discount */}
                        <td className="py-2 px-2">
                          <div className="space-y-1">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={row.mrp}
                              onChange={(e) => updateRow(row.rowKey, { mrp: e.target.value })}
                              placeholder="4999"
                              className="w-full min-w-[105px] px-3 py-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-slate-900 bg-white"
                            />
                            {discountPercent > 0 && (
                              <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200">
                                {discountPercent}% OFF
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Promotions */}
                        <td className="py-2 px-2">
                          <div className="flex flex-wrap gap-1">
                            <label
                              className={`px-2 py-1 rounded-md border text-[10px] font-semibold flex items-center gap-1 cursor-pointer ${
                                row.regularProduct
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "bg-white text-slate-700 border-slate-200"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={row.regularProduct}
                                onChange={(e) =>
                                  updateRow(row.rowKey, { regularProduct: e.target.checked })
                                }
                                className="sr-only"
                              />
                              <span>Regular</span>
                            </label>

                            <label
                              className={`px-2 py-1 rounded-md border text-[10px] font-semibold flex items-center gap-1 cursor-pointer ${
                                row.dealOfTheDay
                                  ? "bg-amber-500 text-white border-amber-500"
                                  : "bg-white text-slate-700 border-slate-200"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={row.dealOfTheDay}
                                onChange={(e) =>
                                  updateRow(row.rowKey, { dealOfTheDay: e.target.checked })
                                }
                                className="sr-only"
                              />
                              <Clock className="w-2.5 h-2.5" />
                              <span>Deal</span>
                            </label>

                            <label
                              className={`px-2 py-1 rounded-md border text-[10px] font-semibold flex items-center gap-1 cursor-pointer ${
                                row.whatsHot
                                  ? "bg-purple-600 text-white border-purple-600"
                                  : "bg-white text-slate-700 border-slate-200"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={row.whatsHot}
                                onChange={(e) =>
                                  updateRow(row.rowKey, { whatsHot: e.target.checked })
                                }
                                className="sr-only"
                              />
                              <Flame className="w-2.5 h-2.5" />
                              <span>Hot</span>
                            </label>

                            <label
                              className={`px-2 py-1 rounded-md border text-[10px] font-semibold flex items-center gap-1 cursor-pointer ${
                                row.latestLaunches
                                  ? "bg-emerald-600 text-white border-emerald-600"
                                  : "bg-white text-slate-700 border-slate-200"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={row.latestLaunches}
                                onChange={(e) =>
                                  updateRow(row.rowKey, { latestLaunches: e.target.checked })
                                }
                                className="sr-only"
                              />
                              <Rocket className="w-2.5 h-2.5" />
                              <span>Launch</span>
                            </label>
                          </div>

                          {row.dealOfTheDay && (
                            <div className="mt-1.5 flex items-center gap-1.5">
                              <input
                                type="number"
                                min="1"
                                max="99"
                                value={row.dealDiscount}
                                onChange={(e) =>
                                  updateRow(row.rowKey, { dealDiscount: e.target.value })
                                }
                                title="Deal discount %"
                                placeholder="%"
                                className="w-14 px-1.5 py-0.5 text-[10px] border border-amber-300 rounded bg-amber-50/50 font-bold"
                              />
                              <span className="text-[10px] text-amber-700 font-semibold">% off</span>
                              <input
                                type="date"
                                value={row.dealExpiryDate}
                                onChange={(e) =>
                                  updateRow(row.rowKey, { dealExpiryDate: e.target.value })
                                }
                                title="Deal expiry date"
                                className="px-1.5 py-0.5 text-[10px] border border-amber-300 rounded bg-white"
                              />
                            </div>
                          )}
                        </td>

                        {/* Image */}
                        <td className="py-2 px-2">
                          <div className="flex items-center gap-1.5">
                            {row.image ? (
                              <img
                                src={row.image}
                                alt={row.name || "Product"}
                                className="w-8 h-8 rounded-lg border border-slate-200 object-contain bg-slate-50 shrink-0"
                              />
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  activeUploadRowRef.current = row.rowKey;
                                  fileInputRef.current?.click();
                                }}
                                title="Upload product image"
                                className="w-8 h-8 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-slate-400 hover:border-slate-500 hover:text-slate-600 shrink-0 cursor-pointer"
                              >
                                <ImageIcon className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <input
                              type="text"
                              value={row.image}
                              onChange={(e) => updateRow(row.rowKey, { image: e.target.value })}
                              placeholder="Upload image or URL *"
                              className="flex-1 min-w-[90px] px-2 py-1 text-[11px] border border-slate-200 rounded-lg outline-none focus:border-slate-900 bg-white"
                            />
                            <button
                              type="button"
                              disabled={uploadingRowKey === row.rowKey}
                              onClick={() => {
                                activeUploadRowRef.current = row.rowKey;
                                fileInputRef.current?.click();
                              }}
                              title="Upload image from file"
                              className="px-2 py-1 rounded-lg border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-50"
                            >
                              <Upload className="w-3 h-3" />
                              <span>{uploadingRowKey === row.rowKey ? "..." : "File"}</span>
                            </button>
                          </div>
                        </td>

                        {/* Stock */}
                        <td className="py-2 px-2">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={row.stock}
                            onChange={(e) => updateRow(row.rowKey, { stock: e.target.value })}
                            className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-slate-900 bg-white"
                          />
                        </td>

                        {/* Product ID */}
                        <td className="py-2 px-2">
                          <input
                            type="text"
                            value={row.sku}
                            onChange={(e) => updateRow(row.rowKey, { sku: e.target.value })}
                            placeholder="PROD-101"
                            className="w-full min-w-[140px] px-3 py-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-slate-900 bg-white font-mono"
                          />
                        </td>

                        {/* Status */}
                        <td className="py-2 px-2">
                          <DarkDropdown
                            value={row.status}
                            buttonClassName="text-xs py-1.5 px-2 rounded-lg"
                            onChange={(nextStatus) =>
                              updateRow(row.rowKey, { status: nextStatus })
                            }
                            options={[
                              { value: "active", label: "Active" },
                              { value: "draft", label: "Draft" },
                            ]}
                          />
                        </td>

                        {/* Description */}
                        <td className="py-2 px-2">
                          <input
                            type="text"
                            value={row.description}
                            onChange={(e) =>
                              updateRow(row.rowKey, { description: e.target.value })
                            }
                            placeholder="Key features, warranty..."
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-slate-900 bg-white"
                          />
                        </td>

                        {/* Row Actions */}
                        <td className="py-2 px-3 sticky right-0 bg-white z-10 border-l border-slate-100">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => duplicateRow(row)}
                              title="Duplicate row"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeRow(row.rowKey)}
                              title="Delete row"
                              className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Blank rows are automatically skipped when saving.</span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={savingAll}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Skip / Close
              </button>
              <button
                type="submit"
                disabled={savingAll}
                className="px-5 py-2 rounded-xl text-white text-xs font-bold shadow-md hover:brightness-105 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                style={{ background: accentColor }}
              >
                <Check className="w-4 h-4" />
                <span>
                  {savingAll
                    ? "Saving Products..."
                    : `Save All Products (${readyCount}) & Enter Editor`}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
