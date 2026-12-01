import { useState, useEffect } from "react";
import {
  UtensilsCrossed, Dumbbell, ShieldCheck, Crown, Layers, Cloud, Sparkles,
  Plus, Minus, X, ShoppingBag, ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Search
} from "lucide-react";
import {
  getCartItems,
  subscribeCart,
  addToCart,
  updateCartQty
} from "../utils/cartStore.js";
import ToolkitImage, { AddPictureCard } from "./ToolkitImage.jsx";
import ToolkitText from "./ToolkitText.jsx";

export default function GenericMenuBlock({
  block,
  onUpdate,
  previewMode = false,
  siteId = null
}) {
  const effectiveSiteId = siteId || "default";

  // Real-time cart synchronization
  const [cartItems, setCartItems] = useState(() => getCartItems(effectiveSiteId));

  useEffect(() => {
    setCartItems(getCartItems(effectiveSiteId));
    const unsubscribe = subscribeCart(effectiveSiteId, (newItems) => {
      setCartItems(newItems);
    });
    return unsubscribe;
  }, [effectiveSiteId]);

  const [openInfo, setOpenInfo] = useState({});
  const [brokenImgs, setBrokenImgs] = useState({});
  const [imgIdx, setImgIdx] = useState({});
  const [selectedCat, setSelectedCat] = useState("all");
  const [query, setQuery] = useState("");

  const updateItem = (itemId, field, value) => {
    onUpdate((b) => ({
      ...b,
      items: (b.items || []).map((it) => (it.id === itemId ? { ...it, [field]: value } : it)),
    }));
  };

  const titleLower = (block.title || "").toLowerCase();
  let itemLabel = block.itemLabel;
  if (!itemLabel) {
    if (titleLower.includes("program") || titleLower.includes("training") || titleLower.includes("fitness") || titleLower.includes("athletic") || titleLower.includes("powerlifting")) itemLabel = "program";
    else if (titleLower.includes("service") || titleLower.includes("clinical") || titleLower.includes("health") || titleLower.includes("doctor")) itemLabel = "service";
    else if (titleLower.includes("suite") || titleLower.includes("resort") || titleLower.includes("hotel") || titleLower.includes("villa") || titleLower.includes("room")) itemLabel = "suite";
    else if (titleLower.includes("work") || titleLower.includes("case") || titleLower.includes("project") || titleLower.includes("built") || titleLower.includes("design")) itemLabel = "project";
    else if (titleLower.includes("plan") || titleLower.includes("tier") || titleLower.includes("cloud") || titleLower.includes("pricing")) itemLabel = "plan";
    else if (titleLower.includes("dish") || titleLower.includes("menu") || titleLower.includes("food") || titleLower.includes("bake") || titleLower.includes("cafe") || titleLower.includes("roastery")) itemLabel = "dish";
    else itemLabel = "item";
  }

  let SectionIcon = UtensilsCrossed;
  if (titleLower.includes("program") || titleLower.includes("training") || titleLower.includes("fitness") || titleLower.includes("athletic") || titleLower.includes("powerlifting")) {
    SectionIcon = Dumbbell;
  } else if (titleLower.includes("service") || titleLower.includes("clinical") || titleLower.includes("health") || titleLower.includes("doctor")) {
    SectionIcon = ShieldCheck;
  } else if (titleLower.includes("suite") || titleLower.includes("resort") || titleLower.includes("hotel") || titleLower.includes("villa")) {
    SectionIcon = Crown;
  } else if (titleLower.includes("work") || titleLower.includes("case") || titleLower.includes("project") || titleLower.includes("built") || titleLower.includes("design")) {
    SectionIcon = Layers;
  } else if (titleLower.includes("cloud") || titleLower.includes("platform") || titleLower.includes("tier") || titleLower.includes("plan")) {
    SectionIcon = Cloud;
  } else if (!titleLower.includes("dish") && !titleLower.includes("menu") && !titleLower.includes("food") && !titleLower.includes("cafe") && !titleLower.includes("roastery")) {
    SectionIcon = Sparkles;
  }

  const addItem = () => {
    onUpdate((b) => ({
      ...b,
      items: [
        ...(b.items || []),
        { id: Date.now(), name: `New ${itemLabel}`, desc: "Description of item", price: "₹180" }
      ],
    }));
  };

  const removeItem = (itemId) => {
    onUpdate((b) => ({
      ...b,
      items: (b.items || []).filter((it) => it.id !== itemId)
    }));
  };

  // Ordering mode on this block (default: active/true)
  const isOrderingActive = block.allowOrdering !== false;

  const totalCartCount = cartItems.reduce((sum, it) => sum + (it.qty || 1), 0);

  const handleAddToCart = (item) => {
    const rawPrice = item.price || "0";
    const numPrice = parseFloat(String(rawPrice).replace(/[^0-9.]/g, "")) || 0;
    const cartItemId = `menu-${item.id}`;

    addToCart(effectiveSiteId, {
      id: cartItemId,
      name: item.name || "Menu Item",
      price: rawPrice,
      numericPrice: numPrice,
      desc: item.desc || "",
      tags: [item.weight, item.eggless ? "Eggless" : null].filter(Boolean),
      image: item.image || undefined,
      qty: 1
    });

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("site_cart_notification", {
          detail: { message: `Added "${item.name}" to cart` }
        })
      );
    }
  };

  const handleUpdateQty = (item, delta) => {
    const cartItemId = `menu-${item.id}`;
    // Check if item exists by cartItemId or by matching name
    const existing = cartItems.find(
      (it) => it.id === cartItemId || (it.name && it.name.trim().toLowerCase() === (item.name || "").trim().toLowerCase())
    );
    const targetId = existing ? existing.id : cartItemId;
    updateCartQty(effectiveSiteId, targetId, delta);
  };

  const openDrawer = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("open_site_cart_drawer", { detail: { siteId: effectiveSiteId } })
      );
    }
  };

  // ── Photo-card layout (used automatically when items have photos) ──
  const allItems = block.items || [];
  const photosOf = (i) => (i.images && i.images.length ? i.images : i.image ? [i.image] : []);
  const hasPhotos = allItems.some((i) => photosOf(i).length);
  const hasVeg = allItems.some((i) => i.isVeg === true);
  const hasNonVeg = allItems.some((i) => i.isVeg === false);
  const pills = [
    { id: "all", label: "All", test: () => true },
    ...(allItems.some((i) => i.tag) ? [{ id: "best", label: "Bestsellers & Specials", test: (i) => !!i.tag }] : []),
    ...(hasVeg && hasNonVeg
      ? [
          { id: "veg", label: "Veg", test: (i) => i.isVeg === true },
          { id: "nonveg", label: "Non-Veg", test: (i) => i.isVeg === false },
        ]
      : []),
    ...(allItems.some((i) => i.eggless) ? [{ id: "eggless", label: "Eggless", test: (i) => !!i.eggless }] : []),
    ...(allItems.some((i) => /gift/i.test(i.tag || "")) ? [{ id: "gift", label: "Gift Boxes", test: (i) => /gift/i.test(i.tag || "") }] : []),
  ];
  const activePill = pills.find((p) => p.id === selectedCat) || pills[0];
  const q = query.trim().toLowerCase();
  const visibleItems = allItems.filter(
    (i) => activePill.test(i) && (!q || (i.name || "").toLowerCase().includes(q) || (i.desc || "").toLowerCase().includes(q))
  );

  return (
    <div className="px-6 sm:px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors" data-block-type="menu">
      {/* Header Row: Title & Ordering Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center shrink-0">
            <SectionIcon className="w-4 h-4" />
          </div>
          <ToolkitText
            id={`menu-${block.id}-title`}
            label="Menu Title"
            value={block.title || "Menu"}
            onChange={(v) => onUpdate((b) => ({ ...b, title: v }))}
            previewMode={previewMode}
            tag="h2"
            className="text-2xl font-bold text-slate-900 tracking-tight"
          />
        </div>

        {/* Ordering mode badge / toggle button in edit mode */}
        {!previewMode && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdate((b) => ({ ...b, allowOrdering: !isOrderingActive }))}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all border shadow-2xs cursor-pointer ${
                isOrderingActive
                  ? "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
                  : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200"
              }`}
              title="Click to toggle ordering & Add to Cart button on this menu"
            >
              <ShoppingBag className={`w-3.5 h-3.5 ${isOrderingActive ? "text-emerald-600" : "text-slate-400"}`} />
              <span>Ordering: {isOrderingActive ? "ON (Add to Cart Enabled)" : "OFF"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Photo cards (filter pills + search + grid) */}
      {hasPhotos && (
        <div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 w-full md:w-auto">
              {pills.map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setSelectedCat(pill.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    activePill.id === pill.id
                      ? "bg-[#1e6621] text-white shadow-md shadow-emerald-900/20"
                      : "bg-white text-slate-700 border border-slate-200 hover:bg-emerald-50 hover:text-emerald-800"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${itemLabel}s...`}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-full border border-slate-200 bg-white text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 shadow-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleItems.map((item) => {
              const cartItemId = `menu-${item.id}`;
              const cartItem = cartItems.find(
                (it) => it.id === cartItemId || (it.name && it.name.trim().toLowerCase() === (item.name || "").trim().toLowerCase())
              );
              const inCartQty = cartItem ? (cartItem.qty || 1) : 0;
              const photos = photosOf(item);
              const cur = Math.min(imgIdx[item.id] || 0, Math.max(photos.length - 1, 0));
              const photoOk = photos.length > 0 && !brokenImgs[item.id];
              const go = (d, e) => {
                e.stopPropagation();
                setImgIdx((m) => ({ ...m, [item.id]: (cur + d + photos.length) % photos.length }));
              };
              const eyebrow = [item.weight, item.serves ? `Serves ${item.serves}` : null].filter(Boolean).join(" · ");
              return (
                <div
                  key={item.id}
                  className="relative group/item bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-emerald-500/60 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Photo, badge, price */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-amber-50 to-orange-100">
                      {photoOk ? (
                        <ToolkitImage
                          src={photos[cur]}
                          alt={item.name}
                          previewMode={previewMode}
                          onImageChange={(newUrl) => updateItem(item.id, "image", newUrl)}
                          onRemove={() => removeItem(item.id)}
                          className="w-full h-full object-cover group-hover/item:scale-105 transition-transform duration-500"
                        />
                      ) : !previewMode ? (
                        <div className="w-full h-full flex items-center justify-center p-4">
                          <ToolkitImage
                            src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=75"
                            alt={item.name}
                            previewMode={previewMode}
                            onImageChange={(newUrl) => updateItem(item.id, "image", newUrl)}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : null}
                      {photoOk && photos.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => go(-1, e)}
                            className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 text-slate-800 shadow flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-opacity cursor-pointer"
                            title="Previous photo"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => go(1, e)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 text-slate-800 shadow flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-opacity cursor-pointer"
                            title="Next photo"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-black/55 text-white text-[10px] font-bold font-mono">
                            {cur + 1}/{photos.length}
                          </div>
                        </>
                      )}
                      {item.tag && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-800 text-white shadow-sm">
                          {item.tag}
                        </span>
                      )}
                      {item.isVeg !== undefined && (
                        <span
                          title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                          className="absolute bottom-3 left-3 w-5 h-5 rounded-md border-2 flex items-center justify-center bg-white shadow-sm"
                          style={{ borderColor: item.isVeg ? "#15803d" : "#b91c1c" }}
                        >
                          <span className="w-2 h-2 rounded-full" style={{ background: item.isVeg ? "#15803d" : "#b91c1c" }} />
                        </span>
                      )}
                      <div className="absolute bottom-3 right-3">
                        <ToolkitText
                          id={`menu-item-${item.id}-price`}
                          label="Item Price"
                          value={item.price}
                          onChange={(v) => updateItem(item.id, "price", v)}
                          previewMode={previewMode}
                          tag="span"
                          className="px-3 py-1 rounded-full text-xs font-black bg-white/95 text-emerald-900 shadow-md border border-emerald-200"
                        />
                      </div>
                      {!previewMode && (
                        <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-0 group-hover/item:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => {
                              const url = window.prompt("Paste an image link for this item", item.image || "");
                              if (url !== null && url.trim()) {
                                setBrokenImgs((b) => ({ ...b, [item.id]: false }));
                                setImgIdx((m) => ({ ...m, [item.id]: 0 }));
                                onUpdate((b) => ({
                                  ...b,
                                  items: (b.items || []).map((it) =>
                                    it.id === item.id ? { ...it, image: url.trim(), images: [url.trim(), ...photos.filter((x) => x !== url.trim()).slice(0, 9)] } : it
                                  ),
                                }));
                              }
                            }}
                            className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-black/70 hover:bg-black text-white cursor-pointer"
                          >
                            Change photo
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="w-6 h-6 rounded-full bg-black/70 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                            title={`Remove ${itemLabel}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="p-5">
                      {eyebrow && (
                        <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider mb-0.5">{eyebrow}</div>
                      )}
                      <ToolkitText
                        id={`menu-item-${item.id}-name`}
                        label="Item Name"
                        value={item.name}
                        onChange={(v) => updateItem(item.id, "name", v)}
                        previewMode={previewMode}
                        tag="h3"
                        className="text-base font-black text-slate-900"
                      />
                      <ToolkitText
                        id={`menu-item-${item.id}-desc`}
                        label="Item Description"
                        value={item.desc}
                        onChange={(v) => updateItem(item.id, "desc", v)}
                        previewMode={previewMode}
                        tag="p"
                        className="text-xs text-slate-500 mt-1.5 leading-relaxed line-clamp-2"
                      />

                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {item.eggless && (
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-100">Eggless</span>
                        )}
                        {item.shelfLife && (
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-100">Best within {item.shelfLife}</span>
                        )}
                        {item.allergens && (
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-100">Contains {item.allergens.split(",")[0].trim().toLowerCase()}</span>
                        )}
                      </div>

                      {openInfo[item.id] && (
                        <div className="mt-3 p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-[11px] text-slate-700 space-y-1 leading-relaxed">
                          {item.ingredients && <div><span className="font-bold text-slate-900">Ingredients: </span>{item.ingredients}</div>}
                          {item.allergens && <div><span className="font-bold text-slate-900">Contains: </span>{item.allergens}</div>}
                          {item.storage && <div><span className="font-bold text-slate-900">Storage: </span>{item.storage}</div>}
                          {item.leadTime && <div><span className="font-bold text-slate-900">Order ahead: </span>{item.leadTime}</div>}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    {(item.ingredients || item.allergens || item.storage || item.leadTime) ? (
                      <button
                        type="button"
                        onClick={() => setOpenInfo((o) => ({ ...o, [item.id]: !o[item.id] }))}
                        className="inline-flex items-center gap-0.5 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        More info
                        <ChevronDown className={`w-3 h-3 transition-transform ${openInfo[item.id] ? "rotate-180" : ""}`} />
                      </button>
                    ) : (
                      <span />
                    )}
                    {isOrderingActive &&
                      (inCartQty > 0 ? (
                        <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-300 rounded-full p-1">
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(item, -1)}
                            className="w-6 h-6 rounded-full bg-white text-emerald-800 hover:bg-emerald-100 flex items-center justify-center shadow-2xs cursor-pointer"
                            title="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-black text-emerald-900 px-1 font-mono">{inCartQty}</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(item, 1)}
                            className="w-6 h-6 rounded-full bg-[#1e6621] text-white hover:bg-emerald-900 flex items-center justify-center shadow-2xs cursor-pointer"
                            title="Add more"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAddToCart(item)}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-transform active:scale-95 shadow-xs cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Cart</span>
                        </button>
                      ))}
                  </div>
                </div>
              );
            })}
            {!previewMode && (
              <AddPictureCard
                onAdd={(preset) => {
                  onUpdate((b) => ({
                    ...b,
                    items: [
                      ...(b.items || []),
                      {
                        id: Date.now(),
                        name: preset?.label || `New ${itemLabel}`,
                        desc: "Fresh handcrafted delicacy.",
                        price: "₹180",
                        image: preset?.url
                      }
                    ]
                  }));
                }}
                label={`Add ${itemLabel}`}
                previewMode={previewMode}
                className="min-h-[300px]"
              />
            )}
          </div>

          {visibleItems.length === 0 && (
            <div className="text-center text-sm text-slate-400 py-10">No {itemLabel}s match your search.</div>
          )}

          {!previewMode && (
            <button
              type="button"
              onClick={addItem}
              className="mt-6 inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50/60 px-3 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add {itemLabel}
            </button>
          )}
        </div>
      )}

      {/* Menu Items List (text rows, used when items have no photos) */}
      {!hasPhotos && (
      <div className="space-y-4 max-w-3xl">
        {(block.items || []).map((item) => {
          const cartItemId = `menu-${item.id}`;
          const cartItem = cartItems.find(
            (it) => it.id === cartItemId || (it.name && it.name.trim().toLowerCase() === (item.name || "").trim().toLowerCase())
          );
          const inCartQty = cartItem ? (cartItem.qty || 1) : 0;

          return (
            <div
              key={item.id}
              className="relative group/item flex items-center justify-between gap-4 pb-3.5 border-b border-dashed border-gray-200 hover:border-slate-300 transition-colors"
            >
              {/* Item photo (bakery / food items) */}
              {item.image && !brokenImgs[item.id] ? (
                <div className="relative shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-amber-50 shadow-sm border border-black/5">
                  <ToolkitImage
                    src={item.image}
                    alt={item.name}
                    previewMode={previewMode}
                    onImageChange={(newUrl) => updateItem(item.id, "image", newUrl)}
                    onRemove={() => updateItem(item.id, "image", "")}
                    className="w-full h-full object-cover"
                  />
                  {item.tag && (
                    <span className="absolute top-1.5 left-1.5 text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full bg-white/90 text-amber-800 shadow-sm pointer-events-none z-10">
                      {item.tag}
                    </span>
                  )}
                </div>
              ) : !previewMode ? (
                <div className="relative shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border border-dashed border-slate-300 flex items-center justify-center p-2 bg-slate-50">
                  <ToolkitImage
                    src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=75"
                    alt={item.name}
                    previewMode={previewMode}
                    onImageChange={(newUrl) => updateItem(item.id, "image", newUrl)}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : null}

              {/* Item Details: Name & Description */}
              <div className="flex-1 min-w-0 pr-2">
                <ToolkitText
                    id={`menu-list-${item.id}-name`}
                    label="Item Name"
                    value={item.name}
                    onChange={(v) => updateItem(item.id, "name", v)}
                    previewMode={previewMode}
                    tag="div"
                    className="text-black font-semibold text-base leading-snug"
                  />
                  <ToolkitText
                    id={`menu-list-${item.id}-desc`}
                    label="Item Description"
                    value={item.desc}
                    onChange={(v) => updateItem(item.id, "desc", v)}
                    previewMode={previewMode}
                    tag="div"
                    className="text-sm text-slate-600 mt-0.5 leading-relaxed"
                  />

                {/* Optional product details (bakery etc.): quick chips + expandable "More info" */}
                {(item.weight || item.serves || item.shelfLife || item.isVeg !== undefined || item.eggless || item.tag) && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5 px-1">
                    {item.isVeg !== undefined && (
                      <span
                        title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                        className="w-3.5 h-3.5 rounded-sm border flex items-center justify-center bg-white shrink-0"
                        style={{ borderColor: item.isVeg ? "#15803d" : "#b91c1c" }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: item.isVeg ? "#15803d" : "#b91c1c" }} />
                      </span>
                    )}
                    {item.tag && !(item.image && !brokenImgs[item.id]) && (
                      <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">{item.tag}</span>
                    )}
                    {item.eggless && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Eggless</span>
                    )}
                    {item.weight && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{item.weight}</span>
                    )}
                    {item.serves && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">Serves {item.serves}</span>
                    )}
                    {item.shelfLife && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">Best within {item.shelfLife}</span>
                    )}
                    {(item.ingredients || item.allergens || item.storage || item.leadTime) && (
                      <button
                        type="button"
                        onClick={() => setOpenInfo((o) => ({ ...o, [item.id]: !o[item.id] }))}
                        className="inline-flex items-center gap-0.5 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        More info
                        <ChevronDown className={`w-3 h-3 transition-transform ${openInfo[item.id] ? "rotate-180" : ""}`} />
                      </button>
                    )}
                  </div>
                )}
                {openInfo[item.id] && (
                  <div className="mt-2 mx-1 p-3 rounded-xl bg-amber-50/60 border border-amber-200/70 text-xs text-slate-700 space-y-1 leading-relaxed">
                    {item.ingredients && <div><span className="font-bold text-slate-900">Ingredients: </span>{item.ingredients}</div>}
                    {item.allergens && <div><span className="font-bold text-slate-900">Contains: </span>{item.allergens}</div>}
                    {item.storage && <div><span className="font-bold text-slate-900">Storage: </span>{item.storage}</div>}
                    {item.leadTime && <div><span className="font-bold text-slate-900">Order ahead: </span>{item.leadTime}</div>}
                  </div>
                )}
              </div>

              {/* Price & Cart Actions */}
              <div className="flex items-center gap-3 shrink-0">
                {/* Editable Price */}
                <ToolkitText
                    id={`menu-list-${item.id}-price`}
                    label="Item Price"
                    value={item.price}
                    onChange={(v) => updateItem(item.id, "price", v)}
                    previewMode={previewMode}
                    tag="div"
                    className="text-slate-900 font-black font-mono text-base"
                  />

                {/* Add to Cart Button or Stepper (when ordering is ON) */}
                {isOrderingActive && (
                  <div className="flex items-center">
                    {inCartQty > 0 ? (
                      <div className="inline-flex items-center bg-emerald-50 border border-emerald-300 rounded-xl p-1 shadow-2xs animate-in zoom-in-95 duration-150">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item, -1)}
                          className="w-6 h-6 rounded-lg bg-white hover:bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shadow-2xs transition-colors cursor-pointer"
                          title="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-black text-emerald-950 px-2.5 font-mono">
                          {inCartQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item, 1)}
                          className="w-6 h-6 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center font-bold text-xs shadow-2xs transition-colors cursor-pointer"
                          title="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAddToCart(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold shadow-xs hover:shadow transition-all cursor-pointer shrink-0"
                        title="Add to cart"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add to Cart</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Delete Item Button (Edit Mode) */}
                {!previewMode && (
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="opacity-0 group-hover/item:opacity-100 w-7 h-7 rounded-lg hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center text-slate-400 shrink-0 transition-all cursor-pointer"
                    title={`Remove ${itemLabel}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Add Item Button in Edit Mode */}
        {!previewMode && (
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50/60 px-3 py-1.5 rounded-xl pt-1 font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add {itemLabel}
          </button>
        )}
      </div>
      )}

      {/* Floating / Bottom Order Notification Bar */}
      {isOrderingActive && totalCartCount > 0 && (
        <div className="mt-8 max-w-3xl p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black text-sm shrink-0 shadow-xs">
              {totalCartCount}
            </div>
            <div>
              <div className="font-bold text-sm text-white flex items-center gap-1.5">
                <span>Items in your order</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <div className="text-xs text-slate-300">
                Ready to review and proceed to checkout
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openDrawer}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>View Cart ({totalCartCount}) &amp; Order</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}