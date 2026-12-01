import React, { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Move, AlignLeft, AlignCenter, AlignRight, Minus, Plus, Bold, Italic, RotateCcw, EyeOff, Eye, Check, ImageOff, X, Upload, Star, Tag } from "lucide-react";
import { PromptContext } from "../Editor.jsx";
import LogoCropModal from "./LogoCropModal.jsx";
import EcommerceProductModal from "./EcommerceProductModal.jsx";
import ProductPricingModal from "./ProductPricingModal.jsx";

/**
 * Small shared editing helpers used by template blocks:
 *  - readResized      : File -> downscaled data URL
 *  - EditableImage    : <img> that can be replaced (upload / paste URL) in the builder
 *  - ImagePickerChip  : compact "Upload | URL" control for background images
 *  - DblEditable      : click = run onClick, double-click = edit the text
 *  - ColorField       : label + colour input
 */

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=75";

export const readResized = (file, max = 1200) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      if (!/^image\/(png|jpe?g|webp)/.test(file.type)) return resolve(reader.result);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", 0.85));
      };
      img.onerror = () => resolve(reader.result);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

const imgFallback = (e) => {
  if (e.currentTarget.dataset.fb) return;
  e.currentTarget.dataset.fb = "1";
  e.currentTarget.src = FALLBACK_IMG;
};

// Asks for an image URL in the site's own modal (PromptContext) instead of the browser's native popup.
const useAskUrl = () => {
  const requestPrompt = useContext(PromptContext);
  return async (current) => {
    const url = await requestPrompt("Paste image URL", current && !String(current).startsWith("data:") ? current : "");
    return url && String(url).trim() ? String(url).trim() : null;
  };
};

export const EditableImage = ({ src, alt = "", className = "w-full h-full object-cover", onChange, previewMode }) => {
  const [hover, setHover] = useState(false);
  const fileRef = useRef(null);
  const askUrl = useAskUrl();
  const editable = !previewMode && !!onChange;
  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try { onChange(await readResized(f)); } catch { /* ignore */ }
  };
  if (!src) {
    if (!editable) return <div className="w-full h-full" />;
    return (
      <div className="w-full h-full min-h-[60px] flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-400/70 bg-gray-100/70 text-gray-500 text-[12px]">
        <ImageOff size={18} />
        <div className="flex gap-2">
          <button type="button" onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }} className="px-3 py-1 rounded-md bg-white text-[#1f1f1f] font-semibold shadow-sm hover:bg-gray-50">Upload image</button>
          <button type="button" onClick={async (e) => { e.stopPropagation(); const u = await askUrl(""); if (u) onChange(u); }} className="px-3 py-1 rounded-md bg-white text-[#1f1f1f] font-semibold shadow-sm hover:bg-gray-50">Paste URL</button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pick} />
      </div>
    );
  }
  return (
    <div className="relative w-full h-full" onMouseEnter={() => editable && setHover(true)} onMouseLeave={() => setHover(false)}>
      <img key={src} src={src} alt={alt} loading="lazy" onError={imgFallback} className={className} />
      {editable && hover && (
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2 z-10">
          <button type="button" onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }}
            className="px-3 py-1.5 rounded-md bg-white text-[12px] font-semibold text-[#1f1f1f] hover:bg-gray-100">
            Upload image
          </button>
          <button type="button" onClick={async (e) => { e.stopPropagation(); const u = await askUrl(src); if (u) onChange(u); }}
            className="px-3 py-1.5 rounded-md bg-white/90 text-[12px] font-semibold text-[#1f1f1f] hover:bg-white">
            Paste URL
          </button>
          <button type="button" onClick={(e) => { e.stopPropagation(); onChange(""); setHover(false); }}
            className="px-3 py-1.5 rounded-md bg-red-600 text-[12px] font-semibold text-white hover:bg-red-700">
            Remove image
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pick} />
        </div>
      )}
    </div>
  );
};

/** "+ Upload logo" pill shown only while editing (click to upload, × to remove). */
export const LogoUploadChip = ({ value, onChange, previewMode }) => {
  const fileRef = useRef(null);
  const [cropSrc, setCropSrc] = useState(null);
  if (previewMode || !onChange) return null;
  return (
    <span className="inline-flex items-center gap-1 align-middle" onClick={(e) => e.stopPropagation()}>
      {cropSrc && <LogoCropModal src={cropSrc} onClose={() => setCropSrc(null)} onApply={(url) => { onChange(url); setCropSrc(null); }} />}
      <button type="button" onClick={() => fileRef.current?.click()}
        className="px-2.5 py-1 rounded-full border border-dashed border-gray-400 bg-white/90 text-[11px] font-semibold text-[#1f1f1f] hover:bg-white whitespace-nowrap">
        {value ? "Change logo" : "+ Upload logo"}
      </button>
      {value ? (
        <button type="button" title="Remove logo" onClick={() => onChange("")} className="w-5 h-5 rounded-full bg-red-600 text-white text-[12px] leading-none flex items-center justify-center">×</button>
      ) : null}
      <input ref={fileRef} type="file" accept="image/*" className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          try { setCropSrc(await readResized(f, 1200)); } catch { /* ignore */ }
        }} />
    </span>
  );
};

export const ImagePickerChip = ({ current, onChange, label = "Photo" }) => {
  const fileRef = useRef(null);
  const askUrl = useAskUrl();
  return (
    <span className="flex items-center gap-1 text-[11px] text-[#1f1f1f]">
      {label}
      <button type="button" onClick={() => fileRef.current?.click()} className="px-2 py-0.5 rounded bg-black/10 hover:bg-black/20 font-semibold">Upload</button>
      <button type="button" onClick={async () => { const u = await askUrl(current); if (u) onChange(u); }} className="px-2 py-0.5 rounded bg-black/10 hover:bg-black/20 font-semibold">URL</button>
      <input ref={fileRef} type="file" accept="image/*" className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          try { onChange(await readResized(f, 1600)); } catch { /* ignore */ }
        }} />
    </span>
  );
};

/* Per-text styling is stored inside the text value itself as a hidden prefix, so every
   template that renders text through DblEditable gets it with no data-model changes:
   "\u27E6{"color":"#fff","scale":1.2}\u27E7Actual text" */
const STYLE_RE = /^\u27E6(\{[\s\S]*?\})\u27E7/;
export const parseStyled = (raw) => {
  const str = raw == null ? "" : String(raw);
  const m = STYLE_RE.exec(str);
  if (!m) return { text: str, st: {} };
  try { return { text: str.slice(m[0].length), st: JSON.parse(m[1]) || {} }; } catch { return { text: str, st: {} }; }
};
export const plainText = (raw) => parseStyled(raw).text;
export const plainNumber = (raw) => {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;
  const n = Number(String(plainText(raw)).replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
export const encodeStyled = (text, st) => {
  const clean = Object.fromEntries(Object.entries(st || {}).filter(([, v]) => v !== undefined && v !== null && v !== "" && v !== false));
  return Object.keys(clean).length ? `\u27E6${JSON.stringify(clean)}\u27E7${text}` : text;
};
const styleToCss = (st) => {
  const css = {};
  if (st.color) css.color = st.color;
  if (st.align) { css.textAlign = st.align; css.display = "block"; }
  if (st.scale && Math.abs(st.scale - 1) > 0.01) css.zoom = st.scale;
  if (st.bold) css.fontWeight = 700;
  if (st.italic) css.fontStyle = "italic";
  if (st.x || st.y) { css.position = "relative"; css.left = st.x || 0; css.top = st.y || 0; }
  return css;
};
/* Per-word colours: st.spans = [{s, e, color}] are character offsets into the plain text. */
const renderSpans = (text, spans) => {
  const list = (Array.isArray(spans) ? spans : [])
    .filter((x) => x && x.e > x.s && x.s >= 0 && x.s < text.length)
    .sort((a, b) => a.s - b.s);
  if (!list.length) return text;
  const out = [];
  let pos = 0;
  list.forEach((x, i) => {
    const s0 = Math.max(x.s, pos), e0 = Math.min(x.e, text.length);
    if (e0 <= s0) return;
    if (s0 > pos) out.push(text.slice(pos, s0));
    out.push(<span key={i} style={{ color: x.color, fontWeight: x.bold === undefined ? undefined : x.bold ? 700 : 400, fontStyle: x.italic === undefined ? undefined : x.italic ? "italic" : "normal" }}>{text.slice(s0, e0)}</span>);
    pos = e0;
  });
  if (pos < text.length) out.push(text.slice(pos));
  return out;
};
/** Apply {color?, bold?, italic?} to characters [s, e) only, keeping whatever else is already set there. */
const mergeSpan = (spans, s, e, patch) => {
  const list = (spans || []).filter((x) => x && x.e > x.s);
  const pts = new Set([s, e]);
  list.forEach((x) => { if (x.s > s && x.s < e) pts.add(x.s); if (x.e > s && x.e < e) pts.add(x.e); });
  const cuts = [...pts].sort((a, b) => a - b);
  const out = [];
  list.forEach((x) => {
    if (x.s < s) out.push({ ...x, e: Math.min(x.e, s) });
    if (x.e > e) out.push({ ...x, s: Math.max(x.s, e) });
  });
  for (let i = 0; i < cuts.length - 1; i += 1) {
    const a = cuts[i], b = cuts[i + 1];
    const under = list.filter((x) => x.s <= a && x.e >= b).reduce((m, x) => ({ ...m, ...x }), {});
    const { s: _s, e: _e, ...props } = under;
    const merged = Object.fromEntries(Object.entries({ ...props, ...patch }).filter(([, v]) => v !== undefined && v !== null && v !== ""));
    if (Object.keys(merged).length) out.push({ s: a, e: b, ...merged });
  }
  return out.sort((x, y) => x.s - y.s);
};
/** Is every character in [s, e) bold / italic (per-letter span first, else the whole-text setting)? */
const allHave = (spans, s, e, key, whole) => {
  for (let i = s; i < e; i += 1) {
    const sp = (spans || []).find((x) => x.s <= i && x.e > i && x[key] !== undefined);
    if (!(sp ? sp[key] : whole)) return false;
  }
  return e > s;
};
const rgbToHex = (rgb) => {
  const m = /rgba?\((\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(rgb || "");
  if (!m) return "#000000";
  return "#" + [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("");
};

export const DblEditable = ({ tag: Tag = "span", value, onChange, previewMode, className = "", style, onClick, always = false, title }) => {
  const { text, st } = parseStyled(value);
  const [editing, setEditing] = useState(false);
  const [live, setLive] = useState(null);
  const [pos, setPos] = useState({ top: 0, left: 8 });
  const ref = useRef(null);
  const barRef = useRef(null);
  const stRef = useRef(st);
  const editingRef = useRef(false);
  stRef.current = st;
  const eff = live || st;

  useEffect(() => {
    editingRef.current = editing;
    if (editing && ref.current && !always) {
      ref.current.focus();
      const range = document.createRange();
      range.selectNodeContents(ref.current);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }, [editing]);

  const currentText = () => (ref.current ? ref.current.textContent : text);
  const [wordColor, setWordColor] = useState("#e11d48");
  const selRef = useRef(null); // last non-empty selection inside this text, as {s, e}
  const wordColorRef = useRef(null);
  useEffect(() => {
    if (!editing) return undefined;
    const onSel = () => {
      const sel = window.getSelection();
      const root = ref.current;
      if (!root || !sel || sel.rangeCount === 0) return;
      const r = sel.getRangeAt(0);
      if (!root.contains(r.startContainer) || !root.contains(r.endContainer)) return;
      if (r.collapsed) { selRef.current = null; return; }
      const pre = document.createRange();
      pre.selectNodeContents(root);
      pre.setEnd(r.startContainer, r.startOffset);
      const s0 = pre.toString().length;
      selRef.current = { s: s0, e: s0 + r.toString().length };
    };
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
  }, [editing]);
  const restoreSel = (s0, e0) => {
    requestAnimationFrame(() => {
      const root = ref.current;
      if (!root) return;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let pos = 0, sn = null, so = 0, en = null, eo = 0, n;
      while ((n = walker.nextNode())) {
        const len = n.nodeValue.length;
        if (!sn && s0 <= pos + len) { sn = n; so = s0 - pos; }
        if (!en && e0 <= pos + len) { en = n; eo = e0 - pos; break; }
        pos += len;
      }
      if (!sn || !en) return;
      try {
        const r = document.createRange();
        r.setStart(sn, so); r.setEnd(en, eo);
        const sel = window.getSelection();
        sel.removeAllRanges(); sel.addRange(r);
        selRef.current = { s: s0, e: e0 };
      } catch { /* ignore */ }
    });
  };
  // Apply colour / bold / italic to the selected letters only (or to the whole text when nothing is selected).
  const applyFormat = (patch, wholePatch) => {
    const sel = selRef.current;
    const cur = currentText();
    if (!sel || sel.e <= sel.s) { setSt(wholePatch || patch); return; }
    const base = cur === text ? stRef.current.spans : []; // text was retyped -> old ranges no longer line up
    const e1 = Math.min(sel.e, cur.length);
    onChange?.(encodeStyled(cur, { ...stRef.current, spans: mergeSpan(base, sel.s, e1, patch) }));
    restoreSel(sel.s, e1);
  };
  const applyWordColor = (color) => applyFormat({ color }, { color });
  const toggleFmt = (key) => {
    const sel = selRef.current;
    const cur = currentText();
    if (!sel || sel.e <= sel.s) { setSt({ [key]: !stRef.current[key] }); return; }
    const base = cur === text ? stRef.current.spans : [];
    const e1 = Math.min(sel.e, cur.length);
    applyFormat({ [key]: !allHave(base, sel.s, e1, key, !!stRef.current[key]) });
  };
  const finish = () => {
    if (!editingRef.current) return;
    editingRef.current = false;
    setEditing(false);
    const cur = currentText();
    onChange?.(encodeStyled(cur, cur === text ? stRef.current : { ...stRef.current, spans: undefined }));
  };
  const setSt = (patch) => {
    const cur = currentText();
    const keep = cur === text ? stRef.current : { ...stRef.current, spans: undefined };
    onChange?.(encodeStyled(cur, { ...keep, ...patch }));
  };

  const handleWholeColor = (colorVal) => {
    if (!colorVal) return;
    setLive((prev) => ({ ...(prev || stRef.current), color: colorVal }));
    if (ref.current) {
      ref.current.style.color = colorVal;
      ref.current.style.setProperty("--custom-text-color", colorVal);
    }
    setSt({ color: colorVal });
  };

  const handleWordColorInput = (colorVal) => {
    if (!colorVal) return;
    setWordColor(colorVal);
    if (ref.current && (!selRef.current || selRef.current.e <= selRef.current.s)) {
      ref.current.style.color = colorVal;
      ref.current.style.setProperty("--custom-text-color", colorVal);
    }
    applyWordColor(colorVal);
  };

  // keep the toolbar glued above the text while editing
  const place = () => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const w = barRef.current ? barRef.current.offsetWidth : 380;
    const top = r.top > 64 ? r.top - 54 : r.bottom + 8;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), Math.max(8, window.innerWidth - w - 8));
    setPos((p) => (Math.abs(p.top - top) < 1 && Math.abs(p.left - left) < 1 ? p : { top, left }));
  };
  useLayoutEffect(() => { if (editing) place(); });
  useEffect(() => {
    if (!editing) return undefined;
    const onScroll = () => place();
    const onDown = (e) => {
      if (ref.current?.contains(e.target) || barRef.current?.contains(e.target)) return;
      finish();
    };
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("pointerdown", onDown, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  const startDrag = (e) => {
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY;
    const ox = stRef.current.x || 0, oy = stRef.current.y || 0;
    let last = { x: ox, y: oy };
    const move = (ev) => { last = { x: Math.round(ox + ev.clientX - sx), y: Math.round(oy + ev.clientY - sy) }; setLive({ ...stRef.current, ...last }); };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setLive(null);
      setSt(last);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const css = {
    ...style,
    ...styleToCss(eff),
    ...(eff.color ? { color: eff.color, "--custom-text-color": eff.color } : style?.color ? { color: style.color, "--custom-text-color": style.color } : {}),
  };
  const readOnly = previewMode || !onChange;
  if (eff.hidden) {
    if (readOnly) return null;
    css.opacity = 0.3;
    css.textDecoration = "line-through";
  }
  const hasCustomColor = Boolean(eff.color);
  if (readOnly) {
    return (
      <Tag
        className={className}
        data-custom-color={hasCustomColor ? "true" : undefined}
        data-no-white-override={hasCustomColor ? "true" : undefined}
        style={css}
        onClick={onClick}
      >
        {renderSpans(text, eff.spans)}
      </Tag>
    );
  }

  const keep = (e) => e.preventDefault(); // keep focus in the text while pressing toolbar buttons
  const scale = eff.scale || 1;
  const btn = (active) => `w-7 h-7 rounded-md flex items-center justify-center hover:bg-black/10 ${active ? "bg-black text-white hover:bg-black" : "text-[#1f1f1f]"}`;
  const shownColor = eff.color || (ref.current ? rgbToHex(getComputedStyle(ref.current).color) : style?.color || "#000000");

  return (
    <>
      <Tag
        ref={ref}
        contentEditable={always ? true : editing}
        suppressContentEditableWarning
        data-custom-color={hasCustomColor ? "true" : undefined}
        data-no-white-override={hasCustomColor ? "true" : undefined}
        title={editing ? undefined : title || (!always ? "Click to open · double-click to edit & style the text" : undefined)}
        onClick={(e) => { if (!editing && !always) onClick?.(e); }}
        onFocus={() => { if (always && !editingRef.current) { editingRef.current = true; setEditing(true); } }}
        onDoubleClick={() => { if (!always) { editingRef.current = true; setEditing(true); } }}
        onBlur={(e) => {
          if (!editing) return;
          if (barRef.current && barRef.current.contains(e.relatedTarget)) return;
          finish();
        }}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); finish(); } }}
        className={`${className} ${editing ? "outline-none ring-2 ring-blue-500/70 bg-black/5 rounded cursor-text" : always ? "outline-none rounded hover:bg-black/5 cursor-text" : "cursor-pointer"}`}
        style={css}
      >
        {renderSpans(text, eff.spans)}
      </Tag>
      {editing && createPortal(
        <div ref={barRef} className="fixed z-[300] flex items-center gap-0.5 bg-white rounded-xl shadow-2xl border border-black/10 px-1.5 py-1"
          style={{ top: pos.top, left: pos.left, fontFamily: "Inter, system-ui, sans-serif" }} onMouseDown={(e) => e.stopPropagation()}>
          <button type="button" title="Drag to move" onPointerDown={startDrag} className="w-7 h-7 rounded-md flex items-center justify-center text-blue-600 hover:bg-blue-50 cursor-move touch-none"><Move size={15} /></button>
          <span className="w-px h-5 bg-black/10 mx-0.5" />
          <button type="button" title="Align left" onMouseDown={keep} onClick={() => setSt({ align: "left" })} className={btn(eff.align === "left")}><AlignLeft size={15} /></button>
          <button type="button" title="Align centre" onMouseDown={keep} onClick={() => setSt({ align: "center" })} className={btn(eff.align === "center")}><AlignCenter size={15} /></button>
          <button type="button" title="Align right" onMouseDown={keep} onClick={() => setSt({ align: "right" })} className={btn(eff.align === "right")}><AlignRight size={15} /></button>
          <span className="w-px h-5 bg-black/10 mx-0.5" />
          <button type="button" title="Smaller" onMouseDown={keep} onClick={() => setSt({ scale: Math.max(0.5, Math.round((scale - 0.1) * 100) / 100) })} className={btn(false)}><Minus size={14} /></button>
          <span className="text-[11px] w-9 text-center text-[#1f1f1f] tabular-nums">{Math.round(scale * 100)}%</span>
          <button type="button" title="Bigger" onMouseDown={keep} onClick={() => setSt({ scale: Math.min(3, Math.round((scale + 0.1) * 100) / 100) })} className={btn(false)}><Plus size={14} /></button>
          <span className="w-px h-5 bg-black/10 mx-0.5" />
          <label title="Colour of the selected word(s) only. Select text, then pick a colour" onMouseDown={keep} className="relative w-7 h-7 rounded-md flex flex-col items-center justify-center hover:bg-black/10 cursor-pointer text-[#1f1f1f]">
            <span className="text-[14px] font-bold leading-none">A</span>
            <span className="w-4 h-[3px] rounded-sm mt-0.5" style={{ background: wordColor }} />
            <input
              ref={wordColorRef}
              type="color"
              value={wordColor}
              onInput={(e) => handleWordColorInput(e.target.value)}
              onChange={(e) => handleWordColorInput(e.target.value)}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
          </label>
          <input
            type="color"
            title="Text colour (whole text)"
            value={eff.color || shownColor}
            onInput={(e) => handleWholeColor(e.target.value)}
            onChange={(e) => handleWholeColor(e.target.value)}
            className="w-7 h-6 p-0 border border-black/20 rounded cursor-pointer bg-transparent"
          />
          <button type="button" title="Bold (selected letters only, or the whole text if nothing is selected)" onMouseDown={keep} onClick={() => toggleFmt("bold")} className={btn(!!eff.bold)}><Bold size={15} /></button>
          <button type="button" title="Italic (selected letters only, or the whole text if nothing is selected)" onMouseDown={keep} onClick={() => toggleFmt("italic")} className={btn(!!eff.italic)}><Italic size={15} /></button>
          <span className="w-px h-5 bg-black/10 mx-0.5" />
          <button type="button" title="Reset text style" onMouseDown={keep} onClick={() => onChange(currentText())} className={btn(false)}><RotateCcw size={14} /></button>
          <button type="button" title={eff.hidden ? "Show this text" : "Hide this text"} onMouseDown={keep} onClick={() => setSt({ hidden: !eff.hidden })} className={`${btn(false)} ${eff.hidden ? "text-red-600" : ""}`}>{eff.hidden ? <Eye size={15} /> : <EyeOff size={15} />}</button>
          <button type="button" title="Done" onMouseDown={keep} onClick={finish} className="w-7 h-7 rounded-md flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700"><Check size={15} /></button>
        </div>,
        document.body
      )}
    </>
  );
};

/** Always-editable text (click to type) that also gets the colour / size / align toolbar. */
export const StyledEditable = (props) => <DblEditable {...props} always />;

export const ColorField = ({ label, value, onChange }) => (
  <label className="flex items-center justify-between gap-3 text-[12px] text-[#1f1f1f]">
    <span>{label}</span>
    <input type="color" value={value} onChange={(e) => onChange(e.target.value)}
      className="w-9 h-6 p-0 border border-black/20 rounded cursor-pointer bg-transparent" />
  </label>
);

/**
 * Editable product rate/price with hover tooltip & floating styling toolbar.
 * Keeps both the numeric rate (for cart, sorting & % off) and any styled markup.
 */
export const EditableRate = ({
  value = 0,
  styledValue = null,
  onChange,
  previewMode,
  prefix = "₹",
  formatCommas = true,
  tooltip = "Click to edit rate / price",
  className = "",
  style,
}) => {
  const numericVal = plainNumber(value);
  const displayStr = styledValue
    ? styledValue
    : formatCommas
      ? numericVal.toLocaleString("en-IN")
      : String(numericVal);

  const handleUpdate = (raw) => {
    const { text, st } = parseStyled(raw);
    const num = Number(String(text).replace(/[^\d.]/g, "")) || 0;
    const formattedText = formatCommas ? num.toLocaleString("en-IN") : String(num);
    const nextStyled = encodeStyled(formattedText, st);
    onChange?.(num, nextStyled);
  };

  if (previewMode || !onChange) {
    const { text, st } = parseStyled(displayStr);
    const css = { ...style, ...styleToCss(st) };
    if (st.hidden) return null;
    return (
      <span className={className} style={css}>
        {prefix}{renderSpans(text, st.spans)}
      </span>
    );
  }

  return (
    <span className="relative inline-flex items-baseline group/rate" title={tooltip}>
      {prefix && <span className={className} style={style}>{prefix}</span>}
      <StyledEditable
        value={displayStr}
        onChange={handleUpdate}
        previewMode={previewMode}
        className={className}
        style={style}
        title={tooltip}
      />
      <span className="pointer-events-none opacity-0 group-hover/rate:opacity-100 transition-opacity duration-150 absolute -top-7 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-semibold shadow-lg">
        {tooltip}
      </span>
    </span>
  );
};

/**
 * Unified modal to add a new product in e-commerce stores.
 * Connected to MongoDB, dynamic categories, subcategories, auto discounts, and tiered product package limit checking.
 */
export const QuickAddProductModal = ({
  isOpen,
  onClose,
  onAdd,
  siteId = "electro-store",
  defaultName = "New Wireless Gadget",
  defaultImage = FALLBACK_IMG,
  defaultRate = 2999,
  defaultOldRate = 4999,
  defaultRating = 4.5,
  showBrand = true,
  showCategory = true,
  defaultBrand = "VOLTIX",
  defaultCategory = "Electronics",
  defaultSubcategory = "",
  categories = [],
  subcategoryList = [],
  currencyPrefix = "₹",
  accentColor = "#0a8f6a",
}) => {
  const [pricingOpen, setPricingOpen] = useState(false);

  if (!isOpen) return null;

  return (
    <>
      <EcommerceProductModal
        isOpen={isOpen && !pricingOpen}
        onClose={onClose}
        siteId={siteId}
        accentColor={accentColor}
        currencyPrefix={currencyPrefix}
        defaultName={defaultName}
        defaultBrand={defaultBrand}
        defaultCategory={defaultCategory}
        defaultSubcategory={defaultSubcategory}
        defaultRate={defaultRate}
        defaultOldRate={defaultOldRate}
        defaultImage={defaultImage}
        defaultRating={defaultRating}
        categoryList={categories}
        subcategoryList={subcategoryList}
        onProductSaved={(prod) => {
          onAdd?.({
            name: prod.name,
            brand: prod.brand || defaultBrand,
            cat: prod.category || defaultCategory,
            category: prod.category || defaultCategory,
            subcategory: prod.subcategory || "",
            price: prod.price,
            old: prod.mrp || prod.old || 0,
            from: prod.price,
            rating: prod.rating || 4.5,
            count: prod.stock || 15,
            reviews: 12,
            image: prod.image || defaultImage,
            images: prod.images || [prod.image || defaultImage],
          });
          onClose?.();
        }}
        onLimitReached={() => {
          setPricingOpen(true);
        }}
      />
      <ProductPricingModal
        isOpen={pricingOpen}
        onClose={() => {
          setPricingOpen(false);
          onClose?.();
        }}
        siteId={siteId}
        onPackageUpgraded={() => {
          setPricingOpen(false);
        }}
      />
    </>
  );
};