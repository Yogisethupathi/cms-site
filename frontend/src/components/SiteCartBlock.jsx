import { useState, useEffect } from "react";
import {
  ShoppingBag, Plus, Minus, Trash2, ArrowRight, ShieldCheck,
  CheckCircle2, Sparkles, UtensilsCrossed, ChevronRight, Tag
} from "lucide-react";
import {
  getCartItems,
  updateCartQty,
  removeFromCart,
  clearCart,
  subscribeCart
} from "../utils/cartStore.js";

export default function SiteCartBlock({
  block,
  onUpdate,
  previewMode,
  siteId,
  onOpenMenu,
  onOpenCartDrawer,
  cartBgColor = "",
  cartTextColor = "",
}) {
  const [items, setItems] = useState(() => getCartItems(siteId));
  const [orderDone, setOrderDone] = useState(false);

  useEffect(() => {
    setItems(getCartItems(siteId));
    const unsubscribe = subscribeCart(siteId, (newItems) => {
      setItems(newItems);
    });
    return unsubscribe;
  }, [siteId]);

  const totalItemsCount = items.reduce((sum, it) => sum + (it.qty || 1), 0);
  const subtotal = items.reduce((sum, it) => {
    const priceNum = it.numericPrice || parseFloat(String(it.price || "0").replace(/[^0-9.]/g, "")) || 0;
    return sum + priceNum * (it.qty || 1);
  }, 0);
  const gstAmount = Math.round(subtotal * 0.05);
  const finalTotal = subtotal + gstAmount;

  const handleCheckout = () => {
    setOrderDone(true);
    setTimeout(() => {
      clearCart(siteId);
      setOrderDone(false);
    }, 3000);
  };

  const isDark = cartBgColor && cartBgColor !== "#ffffff" && cartBgColor !== "#fdfbf7" && cartBgColor !== "#fefce8";
  const effectiveTextColor = cartTextColor || (isDark ? "#ffffff" : "#0f172a");

  return (
    <section
      className="py-12 px-4 sm:px-8 border-b border-slate-200 transition-colors"
      data-block-type="cart"
      style={{
        backgroundColor: cartBgColor || "#fdfbf7",
        color: effectiveTextColor,
      }}
    >
      <div className="max-w-4xl mx-auto">
        {/* Block Header */}
        <div className="text-center mb-8" data-no-white-override="true">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-700" />
            <span>Order &amp; Food Cart</span>
          </div>
          <h2
            className="text-2xl sm:text-3xl font-black font-serif"
            style={{ color: effectiveTextColor }}
          >
            {block.title || "Your Selected Delicacies"}
          </h2>
          <p
            className="text-xs sm:text-sm mt-1 max-w-lg mx-auto"
            style={{ color: cartTextColor ? `${cartTextColor}cc` : undefined }}
          >
            {block.subtitle || "Review your authentic selections before placing your order"}
          </p>
        </div>

        {items.length === 0 ? (
          <div className="p-8 sm:p-12 rounded-3xl bg-white border border-slate-200 text-center shadow-xs max-w-md mx-auto space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
              <UtensilsCrossed className="w-8 h-8 text-emerald-600" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900">Your Cart is Currently Empty</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Add some crispy ghee roast dosas, 14 mini sambar idlis, or degree filter kaapi from the menu!
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenMenu}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1e6621] hover:bg-emerald-900 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <span>Explore Signature Menu</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
            {/* Header summary row */}
            <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900">Items in Order</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  {totalItemsCount}
                </span>
              </div>
              <button
                type="button"
                onClick={() => clearCart(siteId)}
                className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
              >
                Clear Cart
              </button>
            </div>

            {/* List */}
            <div className="p-4 sm:p-6 divide-y divide-slate-100">
              {items.map((item) => {
                const priceNum = item.numericPrice || parseFloat(String(item.price || "0").replace(/[^0-9.]/g, "")) || 0;
                const totalItemPrice = priceNum * (item.qty || 1);

                return (
                  <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={item.image || "/saravana-podi-idli.webp"}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-cover border border-slate-100 shrink-0"
                      />
                      <div className="min-w-0">
                        {item.tamilName && (
                          <div className="text-[10px] font-bold text-emerald-700 truncate">
                            {item.tamilName}
                          </div>
                        )}
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                          {item.name}
                        </h4>
                        <div className="text-xs font-black text-emerald-800 mt-0.5">
                          {item.price} each
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 overflow-hidden shadow-2xs">
                        <button
                          type="button"
                          onClick={() => updateCartQty(siteId, item.id, -1)}
                          className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-white hover:text-emerald-700 transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center font-bold text-xs text-slate-900">
                          {item.qty || 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(siteId, item.id, 1)}
                          className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-white hover:text-emerald-700 transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-right min-w-[60px]">
                        <div className="font-black text-xs sm:text-sm text-slate-900">
                          ₹{totalItemPrice}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(siteId, item.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bill & Checkout footer */}
            <div className="p-4 sm:p-6 bg-slate-50/80 border-t border-slate-100 space-y-3">
              {orderDone ? (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-1 animate-in zoom-in-95 duration-200">
                  <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
                  <h4 className="font-extrabold text-emerald-950 text-base">Order Placed Successfully!</h4>
                  <p className="text-xs text-emerald-700">
                    Your order ticket is queued in the kitchen. Fresh hot food will be ready shortly!
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-1.5 text-xs text-slate-600 max-w-sm ml-auto">
                    <div className="flex items-center justify-between">
                      <span>Items Subtotal</span>
                      <span className="font-semibold text-slate-900">₹{subtotal}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>GST (5%)</span>
                      <span className="font-semibold text-slate-900">₹{gstAmount}</span>
                    </div>
                    <div className="flex items-center justify-between text-emerald-700">
                      <span>Eco Delivery &amp; Packaging</span>
                      <span className="font-bold uppercase text-[10px]">Free</span>
                    </div>
                    <div className="border-t border-slate-200 pt-1.5 flex items-center justify-between text-sm sm:text-base font-black text-slate-900">
                      <span>Grand Total</span>
                      <span className="text-[#1e6621] font-black text-lg">₹{finalTotal}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>100% Pure Vegetarian · Pure Cow Ghee</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCheckout}
                      className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-[#1e6621] hover:bg-emerald-900 text-white font-black text-sm shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                    >
                      <span>Proceed to Checkout (₹{finalTotal})</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
