import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Star,
  ShoppingBag,
  Check,
  ShieldCheck,
  Truck,
  RotateCcw,
  Tag,
  Plus,
  Minus,
  Pencil,
} from "lucide-react";
import { addToCart } from "../utils/cartStore.js";
import { toast } from "../utils/toast.js";

const money = (num) => `₹${Number(num || 0).toLocaleString("en-IN")}`;

export default function ProductDetailsModal({
  isOpen,
  onClose,
  product,
  siteId = "electro-store",
  accentColor = "#0a8f6a",
  onEditProduct,
}) {
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedImgIdx(0);
      setQty(1);
      setAdded(false);
    }
  }, [isOpen, product]);

  if (!isOpen || !product || typeof document === "undefined") return null;

  const images =
    product.images && product.images.length
      ? product.images
      : product.image
      ? [product.image]
      : [];

  const mainImage = images[selectedImgIdx] || images[0] || product.image;
  const numPrice = Number(product.price || product.from || 0);
  const numMrp = Number(product.mrp || product.old || product.compareAtPrice || 0);
  const discountPct =
    product.discountPercent ||
    (numMrp > numPrice && numPrice > 0 ? Math.round(((numMrp - numPrice) / numMrp) * 100) : 0);

  const isInStock = product.inStock !== false && (product.stock === undefined || product.stock > 0);

  const handleAddToCart = () => {
    if (!isInStock) {
      toast.error("This product is currently out of stock");
      return;
    }

    addToCart(siteId, {
      id: product._id || product.id || `prod-${product.name}`,
      name: product.name,
      price: money(numPrice),
      image: mainImage || "",
      quantity: qty,
    });

    setAdded(true);
    toast.success(`Added ${qty} × "${product.name}" to cart!`);
    setTimeout(() => setAdded(false), 1600);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[480] bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      style={{ fontFamily: "Inter, system-ui, sans-serif" }}
    >
      <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col md:flex-row my-auto animate-in zoom-in-95 duration-150 relative">
        {/* Edit Button for Admin */}
        {onEditProduct && (
          <button
            type="button"
            onClick={() => {
              onClose?.();
              onEditProduct(product);
            }}
            className="absolute top-4 right-14 z-20 px-3 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Edit product details & promotional visibility"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit Product</span>
          </button>
        )}

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Side: Images Gallery */}
        <div className="md:w-1/2 p-6 bg-slate-50 flex flex-col items-center justify-between border-b md:border-b-0 md:border-r border-slate-100">
          <div className="w-full h-64 sm:h-80 flex items-center justify-center p-4">
            <img
              src={mainImage}
              alt={product.name}
              className="max-h-full max-w-full object-contain drop-shadow-md transition-transform duration-200 hover:scale-105"
            />
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-2 mt-4 overflow-x-auto py-1 max-w-full">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImgIdx(i)}
                  className={`w-14 h-14 rounded-xl border-2 bg-white overflow-hidden p-1 shrink-0 transition-all cursor-pointer ${
                    selectedImgIdx === i ? "border-indigo-600 shadow-sm" : "border-slate-200 opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt={`thumb-${i}`} className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Product Details & Purchase Actions */}
        <div className="md:w-1/2 p-6 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Brand & Category */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                {product.brand || "FLAGSHIP"}
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {product.category || "Electronics"}
              </span>
            </div>

            {/* Title */}
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
              {product.name}
            </h2>

            {/* Ratings */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg text-xs font-bold text-amber-700">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{product.rating || "4.5"}</span>
              </div>
              <span className="text-xs text-slate-400">
                ({product.reviews || 48} verified customer reviews)
              </span>
            </div>

            {/* Price & MRP & Discount */}
            <div className="pt-2 border-t border-slate-100 flex items-baseline gap-2.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {money(numPrice)}
              </span>
              {numMrp > numPrice && (
                <span className="text-sm font-semibold text-slate-400 line-through">
                  {money(numMrp)}
                </span>
              )}
              {discountPct > 0 && (
                <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {discountPct}% OFF
                </span>
              )}
            </div>

            {/* In-Stock Indicator */}
            <div>
              {isInStock ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  In Stock {product.stock ? `(${product.stock} units available)` : ""}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  Currently Out of Stock
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-xs text-slate-600 leading-relaxed max-h-24 overflow-y-auto">
              {product.description ||
                "Engineered with premium quality materials and modern smart technology. Delivers superior performance, high durability, and industry-leading efficiency."}
            </p>
          </div>

          {/* Action Row */}
          <div className="pt-5 border-t border-slate-100 space-y-3">
            <div className="flex items-center gap-3">
              {/* Quantity selector */}
              <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1">
                <button
                  type="button"
                  disabled={qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white text-slate-600 disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-xs font-bold text-slate-800">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white text-slate-600 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Add to Cart button */}
              <button
                type="button"
                disabled={!isInStock}
                onClick={handleAddToCart}
                className="flex-1 py-3 px-5 rounded-xl text-white font-bold text-xs shadow-md hover:brightness-105 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                style={{ background: accentColor }}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-white" />
                    <span>Add to Cart ({money(numPrice * qty)})</span>
                  </>
                )}
              </button>
            </div>

            {/* Value Guarantees */}
            <div className="grid grid-cols-3 gap-2 pt-2 text-[10px] text-slate-500 font-medium text-center">
              <div className="flex items-center justify-center gap-1">
                <Truck className="w-3 h-3 text-indigo-500" />
                <span>Express Delivery</span>
              </div>
              <div className="flex items-center justify-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                <span>100% Genuine</span>
              </div>
              <div className="flex items-center justify-center gap-1">
                <RotateCcw className="w-3 h-3 text-amber-500" />
                <span>7-Day Returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

