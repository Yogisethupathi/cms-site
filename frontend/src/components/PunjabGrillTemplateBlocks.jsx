import { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Crown,
  ChefHat,
  Flame,
  Award,
  Check,
  ChevronRight,
  UtensilsCrossed,
  Search,
  Minus,
  Plus,
  ShoppingBag,
  MapPin,
  Clock,
  PhoneCall,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Utensils,
  Wine,
  Star,
  Filter,
  Tag,
  Mail,
  ExternalLink,
  Sparkles,
  Calendar,
  MessageSquare
} from "lucide-react";
import {
  addToCart,
  updateCartQty,
  removeFromCart,
  getCartItems,
  subscribeCart
} from "../utils/cartStore.js";

import ToolkitText from "./ToolkitText.jsx";
import ToolkitImage, { AddPictureCard } from "./ToolkitImage.jsx";

// ─── 5. Punjab Grill Royal Fine Dine Showcase & 4 Pillars Block ──────────────
export function PunjabGrillShowcaseBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);
  const [selectedPillar, setSelectedPillar] = useState(0);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const PILLARS = [
    {
      id: "food-menu",
      title: "Food Menu",
      subtitle: "Gourmet Frontier Dawat",
      desc: "An extraordinary journey through slow-cooked royal gravies, live charcoal-roasted kebabs, fragrant dum biryanis, and artisanal tandoor breads.",
      highlights: ["Dal Indian Grill (Simmered Overnight)", "Murgh Makhani & Patiala Shahi Kadhai", "Norwegian Salmon Tikka & Chaamp Taajdar"],
      icon: Utensils,
      color: "from-amber-500 to-orange-600",
      cta: "Explore Signature Dishes"
    },
    {
      id: "culinary",
      title: "Culinary Strengths",
      subtitle: "Aged Brass & Tandoor Mastery",
      desc: "Our master chefs smoke, marinate, and slow-cook every heritage delicacy with pure brass handis, clay tandoors, and secret shahi potli masalas.",
      highlights: ["Master Ustaads & Kebabiers", "Aged Clay Ovens Fired with Coal", "Heritage Potli Masalas & Cold-Pressed Spices"],
      icon: Flame,
      color: "from-amber-600 to-red-600",
      cta: "Our Culinary Secrets"
    },
    {
      id: "catering",
      title: "Bespoke Catering",
      subtitle: "Imperial Banquets & Durbars",
      desc: "Royal Punjabi hospitality brought to your weddings, diplomatic galas, milestone celebrations, and high-profile corporate durbars.",
      highlights: ["Interactive Live Sigri Counters", "Bespoke Royal Silverware & Chafers", "Customized Multi-Course Regal Menus"],
      icon: Wine,
      color: "from-amber-500 to-yellow-600",
      cta: "Plan Royal Celebration"
    },
    {
      id: "legacy",
      title: "Royal Legacy",
      subtitle: "Lite Bite Foods Vision",
      desc: "Founded in 2008 by Mr. Amit Burman & Mr. Rohit Aggarwal, Indian Grill Gourmet has taken the royal flavours of undivided Punjab to premier global capitals.",
      highlights: ["19+ Flagship Restaurants in India", "Michelin Guide Recognitions (Bangkok & DC)", "Expanding Across UAE, Thailand & Singapore"],
      icon: Crown,
      color: "from-yellow-600 to-amber-700",
      cta: "Discover Our Heritage"
    }
  ];

  const hasCustomBg = Boolean((block?.bgColor && block?.bgColor !== "transparent") || block?.bgImage);

  return (
    <div
      data-block-type="punjab-grill-showcase"
      className={`py-12 px-4 sm:px-8 text-white border-b border-amber-900/30 transition-colors ${
        hasCustomBg ? "bg-transparent" : "bg-[#121214]"
      }`}
    >
      <div className="max-w-6xl mx-auto">
        {/* Sher-e-Punjab Royal Heritage Section */}
        <div className="mb-14 text-center">
          <div className="mb-4 flex justify-center">
            <ToolkitText
              id="pg-show-badge"
              label="Badge"
              value={block.badgeText ?? "Sher-e-Punjab · Royal Heritage Cuisine"}
              onChange={(v) => updateField("badgeText", v)}
              align={block.badgeAlign || "center"}
              onAlignChange={(a) => updateField("badgeAlign", a)}
              color={block.badgeColor || "#fcd34d"}
              onColorChange={(c) => updateField("badgeColor", c)}
              scale={block.badgeScale || 1}
              onScaleChange={(s) => updateField("badgeScale", s)}
              position={block.badgePos || null}
              onPositionChange={(p) => updateField("badgePos", p)}
              isSelected={!previewMode && selectedId === "pg-show-badge"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-widest"
            />
          </div>

          <div className="w-full flex justify-center mb-4">
            <ToolkitText
              id="pg-show-title"
              label="Title"
              value={block.title ?? "A Royal Culinary Journey into Undivided Punjab"}
              onChange={(v) => updateField("title", v)}
              align={block.titleAlign || "center"}
              onAlignChange={(a) => updateField("titleAlign", a)}
              color={block.titleColor || "#ffffff"}
              onColorChange={(c) => updateField("titleColor", c)}
              scale={block.titleScale || 1}
              onScaleChange={(s) => updateField("titleScale", s)}
              position={block.titlePos || null}
              onPositionChange={(p) => updateField("titlePos", p)}
              isSelected={!previewMode && selectedId === "pg-show-title"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h2"
              className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight font-serif"
            />
          </div>

          {/* Separate White Container with Black Text */}
          <div
            data-no-white-override="true"
            data-showcase-container="true"
            className="bg-white text-gray-900 rounded-3xl p-6 sm:p-10 my-8 shadow-2xl border border-amber-200/90 max-w-4xl mx-auto"
            style={{ backgroundColor: "#ffffff", color: "#111827" }}
          >
            {/* Crown Icon Divider */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="h-px w-20 bg-gradient-to-r from-transparent to-amber-600/70" />
              <span className="text-amber-500 text-xl filter drop-shadow-xs">👑</span>
              <div className="h-px w-20 bg-gradient-to-l from-transparent to-amber-600/70" />
            </div>

            {/* Narrative Paragraphs */}
            <div className="max-w-3xl mx-auto space-y-4">
              <ToolkitText
                id="pg-show-p1"
                label="Heritage Story"
                value={block.storyP1 ?? "The Lion Head is a representation of the Royal State of Punjab. In Ancient India, Maharaja Ranjit Singh was bestowed with the title of Sher-e-Punjab (The Lion of Punjab) for his legendary bravery and courage. It was during his glorious reign that the State and its royal kitchens gained great prominence."}
                onChange={(v) => updateField("storyP1", v)}
                align={block.storyP1Align || "center"}
                onAlignChange={(a) => updateField("storyP1Align", a)}
                color={(!block.storyP1Color || block.storyP1Color === "#ffffff") ? "#111827" : block.storyP1Color}
                onColorChange={(c) => updateField("storyP1Color", c)}
                scale={block.storyP1Scale || 1}
                onScaleChange={(s) => updateField("storyP1Scale", s)}
                position={block.storyP1Pos || null}
                onPositionChange={(p) => updateField("storyP1Pos", p)}
                isSelected={!previewMode && selectedId === "pg-show-p1"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-gray-900 text-sm sm:text-base leading-relaxed font-normal"
                style={{ color: (!block.storyP1Color || block.storyP1Color === "#ffffff") ? "#111827" : block.storyP1Color }}
              />
              <ToolkitText
                id="pg-show-p2"
                label="Initiative Description"
                value={block.storyP2 ?? "Indian Grill Gourmet is an initiative by Lite Bite Foods to celebrate the culinary heritage of undivided Punjab — from the fragrant street bazaars of Lahore and Rawalpindi to the grand durbars of Patiala and Amritsar."}
                onChange={(v) => updateField("storyP2", v)}
                align={block.storyP2Align || "center"}
                onAlignChange={(a) => updateField("storyP2Align", a)}
                color={(!block.storyP2Color || block.storyP2Color === "#fde68a") ? "#4b5563" : block.storyP2Color}
                onColorChange={(c) => updateField("storyP2Color", c)}
                scale={block.storyP2Scale || 1}
                onScaleChange={(s) => updateField("storyP2Scale", s)}
                position={block.storyP2Pos || null}
                onPositionChange={(p) => updateField("storyP2Pos", p)}
                isSelected={!previewMode && selectedId === "pg-show-p2"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-gray-700 text-xs sm:text-sm mt-3 font-normal"
                style={{ color: (!block.storyP2Color || block.storyP2Color === "#fde68a") ? "#4b5563" : block.storyP2Color }}
              />
            </div>

            {/* 3 Royal Credential Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 max-w-4xl mx-auto text-left">
              <div className="p-4 rounded-2xl bg-[#fbf9f4] border border-amber-200/90 shadow-xs flex items-center gap-3.5 hover:border-amber-400 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-300/60 flex items-center justify-center text-amber-700 shrink-0">
                  <ChefHat className="w-5 h-5 text-amber-700" />
                </div>
                <div>
                  <ToolkitText
                    id="pg-show-c1-t"
                    label="Badge Title"
                    value={block.cred1Title ?? "Authentic Recipes"}
                    onChange={(v) => updateField("cred1Title", v)}
                    align={block.cred1TitleAlign || "left"}
                    onAlignChange={(a) => updateField("cred1TitleAlign", a)}
                    color={(!block.cred1TitleColor || block.cred1TitleColor === "#ffffff") ? "#111827" : block.cred1TitleColor}
                    onColorChange={(c) => updateField("cred1TitleColor", c)}
                    scale={block.cred1TitleScale || 1}
                    onScaleChange={(s) => updateField("cred1TitleScale", s)}
                    position={block.cred1TitlePos || null}
                    onPositionChange={(p) => updateField("cred1TitlePos", p)}
                    isSelected={!previewMode && selectedId === "pg-show-c1-t"}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="div"
                    className="font-bold text-gray-900 text-xs"
                    style={{ color: (!block.cred1TitleColor || block.cred1TitleColor === "#ffffff") ? "#111827" : block.cred1TitleColor }}
                  />
                  <ToolkitText
                    id="pg-show-c1-s"
                    label="Badge Subtitle"
                    value={block.cred1Sub ?? "Undivided Punjab Canon"}
                    onChange={(v) => updateField("cred1Sub", v)}
                    align={block.cred1SubAlign || "left"}
                    onAlignChange={(a) => updateField("cred1SubAlign", a)}
                    color={(!block.cred1SubColor || block.cred1SubColor === "#fde68a") ? "#6b7280" : block.cred1SubColor}
                    onColorChange={(c) => updateField("cred1SubColor", c)}
                    scale={block.cred1SubScale || 1}
                    onScaleChange={(s) => updateField("cred1SubScale", s)}
                    position={block.cred1SubPos || null}
                    onPositionChange={(p) => updateField("cred1SubPos", p)}
                    isSelected={!previewMode && selectedId === "pg-show-c1-s"}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="div"
                    className="text-[11px] text-gray-600 font-medium"
                    style={{ color: (!block.cred1SubColor || block.cred1SubColor === "#fde68a") ? "#6b7280" : block.cred1SubColor }}
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#fbf9f4] border border-amber-200/90 shadow-xs flex items-center gap-3.5 hover:border-amber-400 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-300/60 flex items-center justify-center text-amber-700 shrink-0">
                  <Flame className="w-5 h-5 text-amber-700" />
                </div>
                <div>
                  <ToolkitText
                    id="pg-show-c2-t"
                    label="Badge Title"
                    value={block.cred2Title ?? "Brass & Charcoal Sigri"}
                    onChange={(v) => updateField("cred2Title", v)}
                    align={block.cred2TitleAlign || "left"}
                    onAlignChange={(a) => updateField("cred2TitleAlign", a)}
                    color={(!block.cred2TitleColor || block.cred2TitleColor === "#ffffff") ? "#111827" : block.cred2TitleColor}
                    onColorChange={(c) => updateField("cred2TitleColor", c)}
                    scale={block.cred2TitleScale || 1}
                    onScaleChange={(s) => updateField("cred2TitleScale", s)}
                    position={block.cred2TitlePos || null}
                    onPositionChange={(p) => updateField("cred2TitlePos", p)}
                    isSelected={!previewMode && selectedId === "pg-show-c2-t"}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="div"
                    className="font-bold text-gray-900 text-xs"
                    style={{ color: (!block.cred2TitleColor || block.cred2TitleColor === "#ffffff") ? "#111827" : block.cred2TitleColor }}
                  />
                  <ToolkitText
                    id="pg-show-c2-s"
                    label="Badge Subtitle"
                    value={block.cred2Sub ?? "Slow-Fired Clay Tandoors"}
                    onChange={(v) => updateField("cred2Sub", v)}
                    align={block.cred2SubAlign || "left"}
                    onAlignChange={(a) => updateField("cred2SubAlign", a)}
                    color={(!block.cred2SubColor || block.cred2SubColor === "#fde68a") ? "#6b7280" : block.cred2SubColor}
                    onColorChange={(c) => updateField("cred2SubColor", c)}
                    scale={block.cred2SubScale || 1}
                    onScaleChange={(s) => updateField("cred2SubScale", s)}
                    position={block.cred2SubPos || null}
                    onPositionChange={(p) => updateField("cred2SubPos", p)}
                    isSelected={!previewMode && selectedId === "pg-show-c2-s"}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="div"
                    className="text-[11px] text-gray-600 font-medium"
                    style={{ color: (!block.cred2SubColor || block.cred2SubColor === "#fde68a") ? "#6b7280" : block.cred2SubColor }}
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#fbf9f4] border border-amber-200/90 shadow-xs flex items-center gap-3.5 hover:border-amber-400 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-300/60 flex items-center justify-center text-amber-700 shrink-0">
                  <Award className="w-5 h-5 text-amber-700" />
                </div>
                <div>
                  <ToolkitText
                    id="pg-show-c3-t"
                    label="Badge Title"
                    value={block.cred3Title ?? "Global Michelin Notice"}
                    onChange={(v) => updateField("cred3Title", v)}
                    align={block.cred3TitleAlign || "left"}
                    onAlignChange={(a) => updateField("cred3TitleAlign", a)}
                    color={(!block.cred3TitleColor || block.cred3TitleColor === "#ffffff") ? "#111827" : block.cred3TitleColor}
                    onColorChange={(c) => updateField("cred3TitleColor", c)}
                    scale={block.cred3TitleScale || 1}
                    onScaleChange={(s) => updateField("cred3TitleScale", s)}
                    position={block.cred3TitlePos || null}
                    onPositionChange={(p) => updateField("cred3TitlePos", p)}
                    isSelected={!previewMode && selectedId === "pg-show-c3-t"}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="div"
                    className="font-bold text-gray-900 text-xs"
                    style={{ color: (!block.cred3TitleColor || block.cred3TitleColor === "#ffffff") ? "#111827" : block.cred3TitleColor }}
                  />
                  <ToolkitText
                    id="pg-show-c3-s"
                    label="Badge Subtitle"
                    value={block.cred3Sub ?? "Bangkok & Washington DC"}
                    onChange={(v) => updateField("cred3Sub", v)}
                    align={block.cred3SubAlign || "left"}
                    onAlignChange={(a) => updateField("cred3SubAlign", a)}
                    color={(!block.cred3SubColor || block.cred3SubColor === "#fde68a") ? "#6b7280" : block.cred3SubColor}
                    onColorChange={(c) => updateField("cred3SubColor", c)}
                    scale={block.cred3SubScale || 1}
                    onScaleChange={(s) => updateField("cred3SubScale", s)}
                    position={block.cred3SubPos || null}
                    onPositionChange={(p) => updateField("cred3SubPos", p)}
                    isSelected={!previewMode && selectedId === "pg-show-c3-s"}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="div"
                    className="text-[11px] text-gray-600 font-medium"
                    style={{ color: (!block.cred3SubColor || block.cred3SubColor === "#fde68a") ? "#6b7280" : block.cred3SubColor }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Explore Punjab Grill Section Header */}
        <div className="border-t border-amber-900/30 pt-10">
          <div className="text-center mb-8">
            <div className="w-full flex justify-center mb-1">
              <ToolkitText
                id="pg-show-exp-eye"
                label="Eyebrow"
                value={block.expEyebrow ?? "Fine Dining Excellence"}
                onChange={(v) => updateField("expEyebrow", v)}
                align={block.expEyebrowAlign || "center"}
                onAlignChange={(a) => updateField("expEyebrowAlign", a)}
                color={block.expEyebrowColor || "#fbbf24"}
                onColorChange={(c) => updateField("expEyebrowColor", c)}
                scale={block.expEyebrowScale || 1}
                onScaleChange={(s) => updateField("expEyebrowScale", s)}
                position={block.expEyebrowPos || null}
                onPositionChange={(p) => updateField("expEyebrowPos", p)}
                isSelected={!previewMode && selectedId === "pg-show-exp-eye"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="text-xs uppercase font-bold tracking-widest text-amber-400 block"
              />
            </div>
            <div className="w-full flex justify-center">
              <ToolkitText
                id="pg-show-exp-title"
                label="Title"
                value={block.expTitle ?? "Explore Indian Grill Gourmet"}
                onChange={(v) => updateField("expTitle", v)}
                align={block.expTitleAlign || "center"}
                onAlignChange={(a) => updateField("expTitleAlign", a)}
                color={block.expTitleColor || "#ffffff"}
                onColorChange={(c) => updateField("expTitleColor", c)}
                scale={block.expTitleScale || 1}
                onScaleChange={(s) => updateField("expTitleScale", s)}
                position={block.expTitlePos || null}
                onPositionChange={(p) => updateField("expTitlePos", p)}
                isSelected={!previewMode && selectedId === "pg-show-exp-title"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="h3"
                className="text-2xl sm:text-3xl font-black text-white font-serif"
              />
            </div>
            <div className="w-full flex justify-center mt-1">
              <ToolkitText
                id="pg-show-exp-desc"
                label="Description"
                value={block.expDesc ?? "Select any royal pillar to explore our gastronomy, craftsmanship, catering, and legacy"}
                onChange={(v) => updateField("expDesc", v)}
                align={block.expDescAlign || "center"}
                onAlignChange={(a) => updateField("expDescAlign", a)}
                color={block.expDescColor || "#fde68a"}
                onColorChange={(c) => updateField("expDescColor", c)}
                scale={block.expDescScale || 1}
                onScaleChange={(s) => updateField("expDescScale", s)}
                position={block.expDescPos || null}
                onPositionChange={(p) => updateField("expDescPos", p)}
                isSelected={!previewMode && selectedId === "pg-show-exp-desc"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-xs sm:text-sm text-white/90"
              />
            </div>
          </div>

          {/* 4 Pillars Interactive Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {PILLARS.map((p, idx) => {
              const Icon = p.icon;
              const isSelected = selectedPillar === idx;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedPillar(idx)}
                  className={`p-5 rounded-2xl cursor-pointer transition-all duration-300 flex flex-col justify-between border ${
                    isSelected
                      ? "bg-gradient-to-b from-amber-950/40 via-neutral-900 to-black border-amber-500/80 shadow-lg shadow-amber-500/10 scale-[1.02]"
                      : "bg-neutral-900/80 hover:bg-neutral-900 border-amber-900/30 hover:border-amber-500/40"
                  }`}
                >
                  <div onClick={(e) => e.stopPropagation()}>
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4">
                      <Icon className="w-6 h-6" />
                    </div>
                    <ToolkitText
                      id={`pg-show-pil-${p.id}-sub`}
                      label="Pillar Subtitle"
                      value={block[`pil_${p.id}_sub`] ?? p.subtitle}
                      onChange={(v) => updateField(`pil_${p.id}_sub`, v)}
                      align={block[`pil_${p.id}_sub_align`] || "left"}
                      onAlignChange={(a) => updateField(`pil_${p.id}_sub_align`, a)}
                      color={block[`pil_${p.id}_sub_color`] || "#fcd34d"}
                      onColorChange={(c) => updateField(`pil_${p.id}_sub_color`, c)}
                      scale={block[`pil_${p.id}_sub_scale`] || 1}
                      onScaleChange={(s) => updateField(`pil_${p.id}_sub_scale`, s)}
                      position={block[`pil_${p.id}_sub_pos`] || null}
                      onPositionChange={(p) => updateField(`pil_${p.id}_sub_pos`, p)}
                      isSelected={!previewMode && selectedId === `pg-show-pil-${p.id}-sub`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="div"
                      className="text-[11px] font-bold uppercase tracking-wider text-amber-400/90 mb-0.5"
                    />
                    <ToolkitText
                      id={`pg-show-pil-${p.id}-title`}
                      label="Pillar Title"
                      value={block[`pil_${p.id}_title`] ?? p.title}
                      onChange={(v) => updateField(`pil_${p.id}_title`, v)}
                      align={block[`pil_${p.id}_title_align`] || "left"}
                      onAlignChange={(a) => updateField(`pil_${p.id}_title_align`, a)}
                      color={block[`pil_${p.id}_title_color`] || "#ffffff"}
                      onColorChange={(c) => updateField(`pil_${p.id}_title_color`, c)}
                      scale={block[`pil_${p.id}_title_scale`] || 1}
                      onScaleChange={(s) => updateField(`pil_${p.id}_title_scale`, s)}
                      position={block[`pil_${p.id}_title_pos`] || null}
                      onPositionChange={(p) => updateField(`pil_${p.id}_title_pos`, p)}
                      isSelected={!previewMode && selectedId === `pg-show-pil-${p.id}-title`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="h4"
                      className="text-lg font-bold text-white font-serif mb-2"
                    />
                    <ToolkitText
                      id={`pg-show-pil-${p.id}-desc`}
                      label="Pillar Description"
                      value={block[`pil_${p.id}_desc`] ?? p.desc}
                      onChange={(v) => updateField(`pil_${p.id}_desc`, v)}
                      align={block[`pil_${p.id}_desc_align`] || "left"}
                      onAlignChange={(a) => updateField(`pil_${p.id}_desc_align`, a)}
                      color={block[`pil_${p.id}_desc_color`] || "#ffffff"}
                      onColorChange={(c) => updateField(`pil_${p.id}_desc_color`, c)}
                      scale={block[`pil_${p.id}_desc_scale`] || 1}
                      onScaleChange={(s) => updateField(`pil_${p.id}_desc_scale`, s)}
                      position={block[`pil_${p.id}_desc_pos`] || null}
                      onPositionChange={(p) => updateField(`pil_${p.id}_desc_pos`, p)}
                      isSelected={!previewMode && selectedId === `pg-show-pil-${p.id}-desc`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine={false}
                      tag="p"
                      className="text-xs text-white/90 leading-relaxed mb-4"
                    />
                  </div>

                  <div>
                    <ul className="space-y-1.5 mb-4 border-t border-white/5 pt-3" onClick={(e) => e.stopPropagation()}>
                      {p.highlights.map((h, hIdx) => {
                        const hId = `pg-show-pil-${p.id}-h-${hIdx}`;
                        return (
                          <li key={hIdx} className="flex items-center gap-1.5 text-[11px] text-white">
                            <Check className="w-3 h-3 text-amber-400 shrink-0" />
                            <ToolkitText
                              id={hId}
                              label="Highlight"
                              value={block[`pil_${p.id}_h_${hIdx}`] ?? h}
                              onChange={(v) => updateField(`pil_${p.id}_h_${hIdx}`, v)}
                              align={block[`pil_${p.id}_h_${hIdx}_align`] || "left"}
                              onAlignChange={(a) => updateField(`pil_${p.id}_h_${hIdx}_align`, a)}
                              color={block[`pil_${p.id}_h_${hIdx}_color`] || "#ffffff"}
                              onColorChange={(c) => updateField(`pil_${p.id}_h_${hIdx}_color`, c)}
                              scale={block[`pil_${p.id}_h_${hIdx}_scale`] || 1}
                              onScaleChange={(s) => updateField(`pil_${p.id}_h_${hIdx}_scale`, s)}
                              position={block[`pil_${p.id}_h_${hIdx}_pos`] || null}
                              onPositionChange={(pos) => updateField(`pil_${p.id}_h_${hIdx}_pos`, pos)}
                              isSelected={!previewMode && selectedId === hId}
                              onSelect={setSelectedId}
                              previewMode={previewMode}
                              singleLine
                              tag="span"
                              isLocked={true}
                              className="text-[11px] text-white"
                            />
                          </li>
                        );
                      })}
                    </ul>

                    <div className="pt-2 border-t border-white/5" onClick={(e) => e.stopPropagation()}>
                      <ToolkitText
                        id={`pg-show-pil-${p.id}-cta`}
                        label="CTA Button"
                        value={block[`pil_${p.id}_cta`] ?? p.cta}
                        onChange={(v) => updateField(`pil_${p.id}_cta`, v)}
                        align={block[`pil_${p.id}_cta_align`] || "left"}
                        onAlignChange={(a) => updateField(`pil_${p.id}_cta_align`, a)}
                        color={block[`pil_${p.id}_cta_color`] || "#fbbf24"}
                        onColorChange={(c) => updateField(`pil_${p.id}_cta_color`, c)}
                        scale={block[`pil_${p.id}_cta_scale`] || 1}
                        onScaleChange={(s) => updateField(`pil_${p.id}_cta_scale`, s)}
                        position={block[`pil_${p.id}_cta_pos`] || null}
                        onPositionChange={(p) => updateField(`pil_${p.id}_cta_pos`, p)}
                        isSelected={!previewMode && selectedId === `pg-show-pil-${p.id}-cta`}
                        onSelect={setSelectedId}
                        previewMode={previewMode}
                        singleLine
                        tag="span"
                        className="text-xs font-bold text-amber-400 inline-flex items-center gap-1"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── 6. Punjab Grill Signature Royal Menu Board Block ────────────────────────
export function PunjabGrillMenuBoardBlock({ block = {}, onUpdate, previewMode, siteId }) {
  const effectiveSiteId = siteId || "punjab-grill";
  const [selectedId, setSelectedId] = useState(null);
  const [activeCourse, setActiveCourse] = useState("all");
  const [dietFilter, setDietFilter] = useState("all"); // "all" | "veg" | "non-veg"
  const [searchQuery, setSearchQuery] = useState("");
  const [cartItems, setCartItems] = useState(() => getCartItems(effectiveSiteId));

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  useEffect(() => {
    setCartItems(getCartItems(effectiveSiteId));
    const unsubscribe = subscribeCart(effectiveSiteId, (newItems) => {
      setCartItems(newItems);
    });
    return unsubscribe;
  }, [effectiveSiteId]);

  const COURSES = [
    { id: "all", label: "All Delicacies" },
    { id: "starters", label: "Shorbas & Starters" },
    { id: "kebabs", label: "Royal Kebabs & Sigri" },
    { id: "curries", label: "Grand Curries & Gravies" },
    { id: "kulchas", label: "Ambarsari Kulchas" },
    { id: "desserts", label: "Shahi Desserts" },
  ];

  const MENU_ITEMS = [
    {
      id: "pg-dal",
      name: "Dal Indian Grill",
      course: "curries",
      isVeg: true,
      price: "₹595",
      badge: "👑 Chef's Crown",
      desc: "Whole black lentils slow-cooked for 18 hours over charcoal embers with churned white butter, dairy cream and heirloom spices.",
      heritage: "Simmered overnight on clay sigris"
    },
    {
      id: "pg-butter-chicken",
      name: "Murgh Makhani",
      course: "curries",
      isVeg: false,
      price: "₹725",
      badge: "✨ House Signature",
      desc: "Tandoor-charred chicken simmered in a velvety plum tomato and cashew reduction, scented with honey and sun-dried kasuri methi.",
      heritage: "Old Delhi 1947 recipe"
    },
    {
      id: "pg-paneer-1965",
      name: "Indian Grill Paneer 1965",
      course: "kebabs",
      isVeg: true,
      price: "₹595",
      badge: "🏆 Heritage Classic",
      desc: "Artisanal hand-pressed cottage cheese batons tossed with crackling curry leaves, whole mustard seeds, and freshly crushed peppercorns.",
      heritage: "Undivided Punjab secret marinade"
    },
    {
      id: "pg-salmon-tikka",
      name: "Norwegian Salmon Tikka",
      course: "kebabs",
      isVeg: false,
      price: "₹1,150",
      badge: "⭐ Michelin Favorite",
      desc: "Prime Norwegian salmon marinated in Bengal kasundi mustard, yellow chilli and royal dill spices, smoked in brass tandoor.",
      heritage: "Signature global flagship dish"
    },
    {
      id: "pg-chaamp-taajdar",
      name: "Chaamp Taajdar",
      course: "kebabs",
      isVeg: false,
      price: "₹1,295",
      badge: "👑 Regal Special",
      desc: "New Zealand lamb chops pot-roasted with cinnamon, green cardamom, cloves and dark malt vinegar, finished over sigri coals.",
      heritage: "Patiala Durbar royal preparation"
    },
    {
      id: "pg-patiala-kadhai",
      name: "Patiala Shahi Kadhai Murgh",
      course: "curries",
      isVeg: false,
      price: "₹725",
      badge: "🔥 Sigri Classic",
      desc: "Tender chicken cooked with roasted whole coriander seeds, dried Kashmiri red chillies, and crunchy tri-color bell peppers.",
      heritage: "Cooked in seasoned iron kadhais"
    },
    {
      id: "pg-nalli-gosht",
      name: "Nalli Gosht",
      course: "curries",
      isVeg: false,
      price: "₹895",
      badge: "🏆 Durbar Masterpiece",
      desc: "Succulent bone-in lamb shanks braised for 8 hours in an aromatic caramelized onion and Kashmiri saffron yakhni reduction.",
      heritage: "Lahori Nawabi slow dum method"
    },
    {
      id: "pg-tandoori-gucchi",
      name: "Tandoori Gucchi Royale",
      course: "kebabs",
      isVeg: true,
      price: "₹1,395",
      badge: "👑 Rare Delicacy",
      desc: "Wild Himalayan morels stuffed with herbed royal khoya, smoked in brass tandoor with saffron dew and roasted cumin.",
      heritage: "Foraged Himalayan foothills"
    },
    {
      id: "pg-nadru-galouti",
      name: "Nadru Galouti Kebab",
      course: "kebabs",
      isVeg: true,
      price: "₹595",
      badge: "🌿 Pure Veg",
      desc: "Delicate melt-in-mouth lotus stem patties infused with 16 royal potli spices, served on warm saffron ulta tawa parathas.",
      heritage: "Kashmiri lake root preparation"
    },
    {
      id: "pg-bhatti-murgh",
      name: "Bhatti Da Murgh",
      course: "kebabs",
      isVeg: false,
      price: "₹745",
      badge: "🔥 Charcoal Charred",
      desc: "Traditional bone-in country chicken steeped in malt vinegar, degi mirch and roasted cumin, charred deep over glowing embers.",
      heritage: "Peshawari bhatti oven classic"
    },
    {
      id: "pg-tamatar-shorba",
      name: "Tamatar Aur Mirch Ka Shorba",
      course: "starters",
      isVeg: true,
      price: "₹425",
      badge: "🌿 Pure Veg",
      desc: "Charcoal-roasted vine tomatoes tempered with fresh coriander root, crushed black peppercorns and tempered cumin broth.",
      heritage: "Warming royal appetiser"
    },
    {
      id: "pg-mutton-shorba",
      name: "Mutton Goli Shorba",
      course: "starters",
      isVeg: false,
      price: "₹545",
      badge: "✨ Signature Broth",
      desc: "Robust lamb bone broth simmered for hours with hand-rolled spiced minced lamb meatballs and whole aromatic potli spices.",
      heritage: "Rich Amritsari winter broth"
    },
    {
      id: "pg-aloo-kulcha",
      name: "Classic Ambarsari Aloo Payaz Kulcha",
      course: "kulchas",
      isVeg: true,
      price: "₹375",
      badge: "🏆 Iconic Bread",
      desc: "Flaky, layered bread stuffed with spiced potatoes, pomegranate seeds and fresh coriander, brushed with churned makhan.",
      heritage: "Direct from the streets of Amritsar"
    },
    {
      id: "pg-mutton-kulcha",
      name: "Mutton Achaari Kulcha",
      course: "kulchas",
      isVeg: false,
      price: "₹395",
      badge: "🔥 Tandoor Baked",
      desc: "Clay-oven baked layered kulcha filled with robust pickled spiced minced lamb, served with churned white butter.",
      heritage: "Royal Frontier bread"
    },
    {
      id: "pg-kulfi-falooda",
      name: "Kulfi Falooda Royale",
      course: "desserts",
      isVeg: true,
      price: "₹395",
      badge: "👑 Royal Sweet",
      desc: "Dense pistachio and Kashmiri saffron kulfi served over chilled rose-perfumed vermicelli, sabja seeds and rabri drizzle.",
      heritage: "Patiala Durbar sweet finale"
    },
    {
      id: "pg-gulab-jamun",
      name: "Gulab Jamun Flambé",
      course: "desserts",
      isVeg: true,
      price: "₹395",
      badge: "✨ Tableside Flambé",
      desc: "Warm artisanal khoya dumplings stuffed with pistachio, flambéed tableside with dark rum and green cardamom syrup.",
      heritage: "Interactive tableside spectacle"
    }
  ];

  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      if (activeCourse !== "all" && item.course !== activeCourse) return false;
      if (dietFilter === "veg" && !item.isVeg) return false;
      if (dietFilter === "non-veg" && item.isVeg) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          item.heritage.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeCourse, dietFilter, searchQuery]);

  const handleAddToCart = (item) => {
    const itemName = block[`pg-dish-${item.id}-name`] || item.name;
    const itemPrice = block[`pg-dish-${item.id}-price`] || item.price;
    addToCart(effectiveSiteId, {
      id: item.id,
      name: itemName,
      price: itemPrice,
      numericPrice: parseInt(String(itemPrice).replace(/[^0-9]/g, ""), 10) || 0,
      desc: block[`pg-dish-${item.id}-desc`] || item.desc,
      badge: block[`pg-dish-${item.id}-badge`] || item.badge,
      isVeg: item.isVeg,
      heritage: block[`pg-dish-${item.id}-heritage`] || item.heritage,
      qty: 1
    });
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("site_cart_notification", {
          detail: { message: `Added "${itemName}" to Tasting Cart` }
        })
      );
    }
  };

  const totalPlateItems = cartItems.reduce((acc, it) => acc + (it.qty || 1), 0);
  const totalPrice = cartItems.reduce((acc, it) => {
    const p = it.numericPrice || parseInt(String(it.price || "0").replace(/[^0-9]/g, ""), 10) || 0;
    return acc + p * (it.qty || 1);
  }, 0);

  const hasCustomBg = Boolean((block?.bgColor && block?.bgColor !== "transparent") || block?.bgImage);

  return (
    <div
      data-block-type="punjab-grill-menu"
      data-no-white-override="true"
      className={`py-12 px-4 sm:px-8 text-slate-900 border-b border-amber-900/10 relative transition-colors ${
        hasCustomBg ? "bg-transparent" : "bg-white"
      }`}
      id="punjab-grill-menu-section"
      style={{ backgroundColor: hasCustomBg ? "transparent" : "#ffffff", color: "#0f172a" }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-block mb-3">
            <ToolkitText
              id="pg-menu-badge"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              text={block["pg-menu-badge"] || "Signature Royal Dawat Menu"}
              onUpdate={updateField}
              as="span"
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-800 text-xs font-bold uppercase tracking-wider"
              style={{ color: "#92400e" }}
            />
          </div>
          <ToolkitText
            id="pg-menu-title"
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            previewMode={previewMode}
            text={block["pg-menu-title"] || "The Grand Frontier Culinary Showcase"}
            onUpdate={updateField}
            as="h2"
            className="text-3xl sm:text-4xl font-black text-slate-900 font-serif tracking-tight block"
            style={{ color: "#0f172a" }}
          />
          <ToolkitText
            id="pg-menu-desc"
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            previewMode={previewMode}
            text={block["pg-menu-desc"] || "Every dish is prepared using secret generations-old recipes, pure brass sigris, and hand-churned white butter."}
            onUpdate={updateField}
            as="p"
            className="text-xs sm:text-sm text-slate-600 mt-2 block"
            style={{ color: "#475569" }}
          />

          {/* Search Bar & Dietary Filter */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Dal Indian Grill, Murgh..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 shadow-xs"
              />
            </div>

            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 shadow-xs">
              <button
                type="button"
                onClick={() => setDietFilter("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  dietFilter === "all" ? "bg-amber-600 text-white shadow-xs" : "text-slate-700 hover:text-slate-950"
                }`}
              >
                All Dishes
              </button>
              <button
                type="button"
                onClick={() => setDietFilter("veg")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  dietFilter === "veg" ? "bg-emerald-600 text-white shadow-xs" : "text-emerald-700 hover:text-emerald-900"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                Pure Veg
              </button>
              <button
                type="button"
                onClick={() => setDietFilter("non-veg")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  dietFilter === "non-veg" ? "bg-rose-600 text-white shadow-xs" : "text-rose-700 hover:text-rose-900"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
                Non-Veg
              </button>
            </div>
          </div>

          {/* Course Category Tabs */}
          <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
            {COURSES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCourse(c.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeCourse === c.id
                    ? "bg-amber-100 text-amber-900 border border-amber-400 shadow-xs font-bold"
                    : "bg-slate-100 text-slate-700 hover:text-slate-950 border border-slate-200"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const cartItem = cartItems.find((t) => t.id === item.id);
            const inCartQty = cartItem ? (cartItem.qty || 1) : 0;
            const isSelected = inCartQty > 0;

            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl bg-[#faf8f5] border transition-all duration-200 flex flex-col justify-between shadow-xs hover:shadow-md ${
                  isSelected ? "border-amber-500 bg-amber-50/50 shadow-md shadow-amber-500/10" : "border-amber-200/80 hover:border-amber-400"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center ${
                          item.isVeg ? "border-emerald-600 bg-emerald-50" : "border-rose-600 bg-rose-50"
                        }`}
                        title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? "bg-emerald-600" : "bg-rose-600"}`} />
                      </span>
                      <ToolkitText
                        id={`pg-dish-${item.id}-name`}
                        selectedId={selectedId}
                        setSelectedId={setSelectedId}
                        previewMode={previewMode}
                        text={block[`pg-dish-${item.id}-name`] || item.name}
                        onUpdate={updateField}
                        as="h4"
                        className="font-bold text-slate-900 text-base font-serif"
                        style={{ color: "#0f172a" }}
                      />
                      {item.badge && (
                        <ToolkitText
                          id={`pg-dish-${item.id}-badge`}
                          selectedId={selectedId}
                          setSelectedId={setSelectedId}
                          previewMode={previewMode}
                          text={block[`pg-dish-${item.id}-badge`] || item.badge}
                          onUpdate={updateField}
                          as="span"
                          className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300"
                          style={{ color: "#78350f" }}
                        />
                      )}
                    </div>
                    <ToolkitText
                      id={`pg-dish-${item.id}-price`}
                      selectedId={selectedId}
                      setSelectedId={setSelectedId}
                      previewMode={previewMode}
                      text={block[`pg-dish-${item.id}-price`] || item.price}
                      onUpdate={updateField}
                      as="span"
                      className="text-base font-black text-amber-800 font-mono shrink-0"
                      style={{ color: "#92400e" }}
                    />
                  </div>

                  <ToolkitText
                    id={`pg-dish-${item.id}-desc`}
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    previewMode={previewMode}
                    text={block[`pg-dish-${item.id}-desc`] || item.desc}
                    onUpdate={updateField}
                    as="p"
                    className="text-xs text-slate-600 leading-relaxed mt-1 mb-2 block"
                    style={{ color: "#475569" }}
                  />
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-amber-900/10 text-[11px]">
                  <ToolkitText
                    id={`pg-dish-${item.id}-heritage`}
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    previewMode={previewMode}
                    text={block[`pg-dish-${item.id}-heritage`] || `🏺 ${item.heritage}`}
                    onUpdate={updateField}
                    as="span"
                    className="text-slate-500 italic"
                    style={{ color: "#64748b" }}
                  />
                  {isSelected ? (
                    <div className="flex items-center gap-1.5 bg-white border border-amber-500 rounded-xl p-1 shadow-xs">
                      <button
                        type="button"
                        onClick={() => updateCartQty(effectiveSiteId, item.id, -1)}
                        className="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center justify-center font-bold text-xs cursor-pointer transition-colors"
                        title="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-black text-slate-950 px-1 font-mono min-w-4 text-center">{inCartQty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(effectiveSiteId, item.id, 1)}
                        className="w-6 h-6 rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 flex items-center justify-center font-black text-xs cursor-pointer transition-colors shadow-xs"
                        title="Add more to tasting cart"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAddToCart(item)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-amber-50 hover:bg-amber-500 hover:text-white text-amber-900 border border-amber-300 flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ Add to Tasting</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Tasting Selection & Integrated Cart Floating / Bottom Bar */}
        {totalPlateItems > 0 && (
          <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-950 via-neutral-900 to-amber-950 border border-amber-500/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-base shadow-xs shrink-0">
                {totalPlateItems}
              </div>
              <div>
                <div className="font-bold text-white text-sm flex items-center gap-2">
                  <span>Royal Tasting Selection Selected</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {totalPlateItems} {totalPlateItems === 1 ? "delicacy" : "delicacies"}
                  </span>
                </div>
                <div className="text-xs text-white/90">
                  {cartItems.map((t) => `${t.name}${t.qty > 1 ? ` (×${t.qty})` : ""}`).slice(0, 3).join(", ")}
                  {cartItems.length > 3 ? ` +${cartItems.length - 3} more` : ""}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto justify-end">
              <div className="text-right w-full sm:w-auto flex sm:flex-col justify-between items-center sm:items-end">
                <span className="text-[10px] text-white/90 uppercase tracking-wider block">Estimated Dawat</span>
                <span className="text-lg font-black text-amber-400 font-mono">₹{totalPrice.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(
                        new CustomEvent("open_site_cart_drawer", { detail: { siteId: effectiveSiteId } })
                      );
                    }
                  }}
                  className="flex-1 sm:flex-none px-4 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg hover:shadow-amber-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <ShoppingBag className="w-4 h-4 text-slate-950" />
                  <span>View in Cart ({totalPlateItems}) →</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("punjab-grill-reservation-form");
                    if (el) {
                      el.scrollIntoView({ behavior: "smooth" });
                      const notesInput = el.querySelector("textarea");
                      if (notesInput && !notesInput.value) {
                        notesInput.value = `Selected Tasting Menu: ${cartItems.map((c) => `${c.name} (${c.qty || 1})`).join(", ")}`;
                      }
                    }
                  }}
                  className="px-3.5 py-2 sm:py-2.5 rounded-xl bg-neutral-900/90 hover:bg-neutral-800 text-amber-300 font-bold text-xs border border-amber-500/40 transition-all cursor-pointer active:scale-95 shrink-0"
                >
                  Reserve Table →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── 7. Punjab Grill Press & Michelin Guide Accolades Block ──────────────────
export function PunjabGrillAccoladesBlock({ block, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const ACCOLADES = [
    {
      source: "Michelin Guide Bangkok",
      badge: "Michelin Selected",
      quote: "Enjoy classic Indian food with a modern touch at Indian Grill Gourmet’s debut in Bangkok. Each heritage recipe is executed with exceptional precision.",
      year: "International Recognition",
      location: "Bangkok Sukhumvit"
    },
    {
      source: "Michelin Guide Washington DC",
      badge: "Michelin Recognized",
      quote: "From the hand-carved wood and gold-patterned wallpaper to the gleaming marble, no expense was spared when designing Indian Grill Gourmet.",
      year: "Global Landmark",
      location: "Pennsylvania Ave, Washington DC"
    },
    {
      source: "Thrillist USA",
      badge: "Critics' Choice",
      quote: "DC's Best New Restaurants — A triumph of authentic North-West Frontier gastronomy, opulent durbars, and royal generosity.",
      year: "Best New Restaurant",
      location: "United States"
    },
    {
      source: "NDTV Food",
      badge: "Heritage Review",
      quote: "Tales Of Purani Dilli — Indian Grill Gourmet pays a delicious, reverent tribute to the legendary culinary gems of undivided Punjab.",
      year: "Epicurean Special",
      location: "National Feature"
    }
  ];

  const hasCustomBg = Boolean((block?.bgColor && block?.bgColor !== "transparent") || block?.bgImage);

  return (
    <div
      data-block-type="punjab-grill-accolades"
      className={`py-12 px-4 sm:px-8 text-white border-b border-amber-900/30 transition-colors ${
        hasCustomBg ? "bg-transparent" : "bg-[#101012]"
      }`}
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-block mb-2">
            <ToolkitText
              id="pg-acco-badge"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              text={block?.["pg-acco-badge"] || "Global Accolades & Press"}
              onUpdate={updateField}
              as="div"
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider"
            />
          </div>
          <ToolkitText
            id="pg-acco-title"
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            previewMode={previewMode}
            text={block?.["pg-acco-title"] || "Celebrated by Michelin Guide & Critics"}
            onUpdate={updateField}
            as="h3"
            className="text-2xl sm:text-3xl font-black text-white font-serif block"
          />
          <ToolkitText
            id="pg-acco-desc"
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            previewMode={previewMode}
            text={block?.["pg-acco-desc"] || "Setting the global benchmark for North-West Frontier fine dining across continents"}
            onUpdate={updateField}
            as="p"
            className="text-xs sm:text-sm text-white/90 mt-1 block"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ACCOLADES.map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-neutral-900/80 border border-amber-900/30 hover:border-amber-500/50 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <ToolkitText
                    id={`pg-acco-${idx}-source`}
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    previewMode={previewMode}
                    text={block?.[`pg-acco-${idx}-source`] || item.source}
                    onUpdate={updateField}
                    as="span"
                    className="text-xs font-bold uppercase tracking-wider text-amber-400"
                  />
                  <ToolkitText
                    id={`pg-acco-${idx}-badge`}
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    previewMode={previewMode}
                    text={block?.[`pg-acco-${idx}-badge`] || item.badge}
                    onUpdate={updateField}
                    as="span"
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  />
                </div>
                <ToolkitText
                  id={`pg-acco-${idx}-quote`}
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  text={block?.[`pg-acco-${idx}-quote`] || `"${item.quote}"`}
                  onUpdate={updateField}
                  as="blockquote"
                  className="text-sm text-white font-serif leading-relaxed italic mb-4 block"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-white/90 pt-3 border-t border-white/5">
                <ToolkitText
                  id={`pg-acco-${idx}-location`}
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  text={block?.[`pg-acco-${idx}-location`] || `📍 ${item.location}`}
                  onUpdate={updateField}
                  as="span"
                  className="text-[11px] text-white/90"
                />
                <ToolkitText
                  id={`pg-acco-${idx}-year`}
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  text={block?.[`pg-acco-${idx}-year`] || item.year}
                  onUpdate={updateField}
                  as="span"
                  className="font-semibold text-amber-400/80 text-[11px]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── 8. Punjab Grill Outlets & Locations Block ──────────────────────────────
export function PunjabGrillOutletsBlock({ block, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState("all");

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const REGIONS = [
    { id: "all", label: "All Outlets (19)" },
    { id: "delhi", label: "Delhi NCR (6)" },
    { id: "mumbai", label: "Mumbai (5)" },
    { id: "bengaluru", label: "Bengaluru (3)" },
    { id: "other", label: "Other Cities (3)" },
    { id: "intl", label: "International (2)" },
  ];

  const OUTLETS = [
    {
      name: "Ambience Mall, Gurugram",
      region: "delhi",
      address: "3rd Floor, Ambience Mall, NH 8, Gurugram, Haryana",
      phone: "+91 124 466 5500",
      hours: "12:00 Noon – 11:30 PM",
      features: "Valet Parking · Private Durbar Room · Full Bar",
    },
    {
      name: "Khan Market, New Delhi",
      region: "delhi",
      address: "Middle Lane, Khan Market, Rabindra Nagar, New Delhi",
      phone: "+91 11 4157 5757",
      hours: "12:00 Noon – 11:30 PM",
      features: "Iconic Heritage Outlet · Cocktail Lounge",
    },
    {
      name: "Select Citywalk, Saket",
      region: "delhi",
      address: "2nd Floor, Select Citywalk Mall, Saket District Centre, New Delhi",
      phone: "+91 11 4157 2977",
      hours: "12:00 Noon – 11:30 PM",
      features: "Mall Promenade View · Live Sigri Counter",
    },
    {
      name: "Janpath, Connaught Place",
      region: "delhi",
      address: "78, Janpath Road, Connaught Place, New Delhi",
      phone: "+91 11 4358 7101",
      hours: "12:00 Noon – 11:30 PM",
      features: "Central Capital Dining · Imperial Ambiance",
    },
    {
      name: "DLF Mall of India, Noida",
      region: "delhi",
      address: "4th Floor, DLF Mall of India, Sector 18, Noida, Uttar Pradesh",
      phone: "+91 120 620 9850",
      hours: "12:00 Noon – 11:30 PM",
      features: "Family Dining Lounges · High Capacity",
    },
    {
      name: "Pacific Mall, Tagore Garden",
      region: "delhi",
      address: "2nd Floor, Pacific Mall, Subhash Nagar, New Delhi",
      phone: "+91 11 4552 9050",
      hours: "12:00 Noon – 11:30 PM",
      features: "Fine Dine Seating · Valet Service",
    },
    {
      name: "Bandra Kurla Complex (BKC), Mumbai",
      region: "mumbai",
      address: "Ground Floor, Godrej BKC, Bandra Kurla Complex, Mumbai",
      phone: "+91 22 4976 6200",
      hours: "12:00 Noon – 11:30 PM",
      features: "Corporate Banquets · Private Dining Suite",
    },
    {
      name: "Kala Ghoda, Fort, Mumbai",
      region: "mumbai",
      address: "V.B. Gandhi Marg, Kala Ghoda, Fort, Mumbai",
      phone: "+91 22 6615 0430",
      hours: "12:00 Noon – 11:30 PM",
      features: "Art District Heritage · Wine Cellar",
    },
    {
      name: "Palladium Mall, Lower Parel",
      region: "mumbai",
      address: "3rd Floor, Palladium Mall, High Street Phoenix, Mumbai",
      phone: "+91 22 4347 3980",
      hours: "12:00 Noon – 11:30 PM",
      features: "Luxury Retail Dining · Live Bar",
    },
    {
      name: "R City Mall, Ghatkopar",
      region: "mumbai",
      address: "3rd Floor, R City Mall, LBS Marg, Ghatkopar West, Mumbai",
      phone: "+91 22 6127 3900",
      hours: "12:00 Noon – 11:30 PM",
      features: "Spacious Family Dawat Lounges",
    },
    {
      name: "Orion Mall, Rajajinagar, Bengaluru",
      region: "bengaluru",
      address: "Level 2, Orion Mall, Brigade Gateway, Rajajinagar, Bengaluru",
      phone: "+91 80 2268 2320",
      hours: "12:00 Noon – 11:30 PM",
      features: "Lakeside View · Charcoal Sigri Kitchen",
    },
    {
      name: "Forum Rex Walk, Brigade Road, Bengaluru",
      region: "bengaluru",
      address: "Forum Rex Walk, Brigade Road, Shanthala Nagar, Bengaluru",
      phone: "+91 80 4370 8820",
      hours: "12:00 Noon – 11:30 PM",
      features: "CBD Destination · Cocktail Bar",
    },
    {
      name: "Phoenix Marketcity, Viman Nagar, Pune",
      region: "other",
      address: "2nd Floor, Phoenix Marketcity, Viman Nagar, Pune, Maharashtra",
      phone: "+91 20 6689 0400",
      hours: "12:00 Noon – 11:30 PM",
      features: "Terrace Dining · Full Bar",
    },
    {
      name: "Phoenix Marketcity, Velachery, Chennai",
      region: "other",
      address: "1st Floor, Phoenix Marketcity, Velachery Road, Chennai",
      phone: "+91 44 6665 0350",
      hours: "12:00 Noon – 11:30 PM",
      features: "Fine Dining · Valet Parking",
    },
    {
      name: "Lulu International Mall, Kochi",
      region: "other",
      address: "3rd Floor, Lulu Mall, Edappally, Kochi, Kerala",
      phone: "+91 484 402 3900",
      hours: "12:00 Noon – 11:30 PM",
      features: "Signature Tandoor · Family Seating",
    },
    {
      name: "Anantara Downtown, Dubai, UAE",
      region: "intl",
      address: "Lobby Level, Anantara Downtown Dubai, Business Bay, Dubai",
      phone: "+971 4 444 1444",
      hours: "12:30 PM – 12:00 Midnight",
      features: "Burj Khalifa Skyline · International Luxury",
    },
    {
      name: "Radisson Suites Sukhumvit, Bangkok",
      region: "intl",
      address: "Sukhumvit Soi 13, Khlong Toei Nuea, Watthana, Bangkok, Thailand",
      phone: "+66 2 645 4952",
      hours: "12:00 Noon – 11:30 PM",
      features: "Michelin Guide Selected · Private Lounges",
    }
  ];

  const filtered = selectedRegion === "all" ? OUTLETS : OUTLETS.filter((o) => o.region === selectedRegion);

  const hasCustomBg = Boolean((block?.bgColor && block?.bgColor !== "transparent") || block?.bgImage);

  return (
    <div
      data-block-type="punjab-grill-outlets"
      className={`py-12 px-4 sm:px-8 text-white border-b border-amber-900/30 transition-colors ${
        hasCustomBg ? "bg-transparent" : "bg-[#141416]"
      }`}
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-block mb-2">
            <ToolkitText
              id="pg-outlets-badge"
              label="Badge"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={block?.["pg-outlets-badge"] || "Store Locator & Outlets"}
              onChange={(v) => updateField("pg-outlets-badge", v)}
              tag="span"
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider"
            />
          </div>
          <ToolkitText
            id="pg-outlets-title"
            label="Title"
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            previewMode={previewMode}
            value={block?.["pg-outlets-title"] || "Find An Indian Grill Near You"}
            onChange={(v) => updateField("pg-outlets-title", v)}
            tag="h3"
            className="text-2xl sm:text-3xl font-black text-white font-serif block"
          />
          <ToolkitText
            id="pg-outlets-desc"
            label="Description"
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            previewMode={previewMode}
            value={block?.["pg-outlets-desc"] || "Over 19 royal destinations across India and global luxury capitals"}
            onChange={(v) => updateField("pg-outlets-desc", v)}
            tag="p"
            className="text-xs sm:text-sm text-white/90 mt-1 block"
          />

          <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
            {REGIONS.map((r) => {
              const regId = `pg-outlet-reg-${r.id}`;
              const labelValue = block?.[regId] ?? r.label;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRegion(r.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all inline-flex items-center justify-center ${
                    selectedRegion === r.id
                      ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                      : "bg-white/[0.04] text-white/90 hover:text-white border border-amber-900/20"
                  }`}
                >
                  <ToolkitText
                    id={regId}
                    label="Outlet Region"
                    value={labelValue}
                    onChange={(v) => updateField(regId, v)}
                    align="center"
                    color={selectedRegion === r.id ? "#020617" : "#ffffff"}
                    onColorChange={(c) => updateField(`${regId}_color`, c)}
                    scale={block?.[`${regId}_scale`] || 1}
                    onScaleChange={(s) => updateField(`${regId}_scale`, s)}
                    position={block?.[`${regId}_pos`] || null}
                    onPositionChange={(pos) => updateField(`${regId}_pos`, pos)}
                    isSelected={!previewMode && selectedId === regId}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    isLocked={true}
                    className="text-xs font-bold"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((outlet, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-neutral-900/80 border border-neutral-800 hover:border-amber-500/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <ToolkitText
                    id={`pg-outlet-${idx}-name`}
                    label="Outlet Name"
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    previewMode={previewMode}
                    value={block?.[`pg-outlet-${idx}-name`] || outlet.name}
                    onChange={(v) => updateField(`pg-outlet-${idx}-name`, v)}
                    tag="h4"
                    className="font-bold text-white text-sm font-serif"
                  />
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 shrink-0">
                    Open Daily
                  </span>
                </div>
                <ToolkitText
                  id={`pg-outlet-${idx}-addr`}
                  label="Address"
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  value={block?.[`pg-outlet-${idx}-addr`] || outlet.address}
                  onChange={(v) => updateField(`pg-outlet-${idx}-addr`, v)}
                  tag="p"
                  className="text-xs text-white mb-3 leading-relaxed block"
                />
                <div className="space-y-1.5 text-[11px] text-white mb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <ToolkitText
                      id={`pg-outlet-${idx}-hours`}
                      label="Hours"
                      selectedId={selectedId}
                      setSelectedId={setSelectedId}
                      previewMode={previewMode}
                      value={block?.[`pg-outlet-${idx}-hours`] || outlet.hours}
                      onChange={(v) => updateField(`pg-outlet-${idx}-hours`, v)}
                      align="left"
                      singleLine
                      tag="span"
                      className="text-white hover:text-amber-300 transition-colors"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <PhoneCall className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <ToolkitText
                      id={`pg-outlet-${idx}-phone`}
                      label="Phone"
                      selectedId={selectedId}
                      setSelectedId={setSelectedId}
                      previewMode={previewMode}
                      value={block?.[`pg-outlet-${idx}-phone`] || outlet.phone}
                      onChange={(v) => updateField(`pg-outlet-${idx}-phone`, v)}
                      align="left"
                      singleLine
                      tag="span"
                      className="text-white hover:text-amber-300 transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                <ToolkitText
                  id={`pg-outlet-${idx}-feat`}
                  label="Features"
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  value={block?.[`pg-outlet-${idx}-feat`] || outlet.features}
                  onChange={(v) => updateField(`pg-outlet-${idx}-feat`, v)}
                  tag="span"
                  className="text-[10px] text-white/90 truncate max-w-[60%]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("punjab-grill-reservation-form");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 text-[11px] cursor-pointer"
                >
                  <ToolkitText
                    id={`pg-outlet-${idx}-reserve`}
                    label="Action"
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    previewMode={previewMode}
                    value={block?.[`pg-outlet-${idx}-reserve`] || "Reserve Table →"}
                    onChange={(v) => updateField(`pg-outlet-${idx}-reserve`, v)}
                    singleLine
                    tag="span"
                    className="text-amber-400 hover:text-amber-300 font-bold"
                  />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── 9. Punjab Grill Royal Table Reservation & Inquiries Block ───────────────
export function PunjabGrillReservationBlock({ block, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    outlet: "Ambience Mall, Gurugram",
    date: "Tomorrow",
    slot: "Dinner (8:00 PM)",
    guests: "4 Guests",
    notes: ""
  });
  const [submitted, setSubmitted] = useState(false);

  const OUTLET_OPTIONS = [
    "Ambience Mall, Gurugram",
    "Khan Market, New Delhi",
    "Select Citywalk, Saket",
    "Connaught Place, New Delhi",
    "DLF Mall of India, Noida",
    "Pacific Mall, Tagore Garden",
    "BKC Bandra Kurla Complex, Mumbai",
    "Kala Ghoda, Fort, Mumbai",
    "Palladium Mall, Lower Parel, Mumbai",
    "Orion Mall, Rajajinagar, Bengaluru",
    "Forum Rex Walk, Brigade Road, Bengaluru",
    "Phoenix Marketcity, Pune",
    "Phoenix Marketcity, Chennai",
    "Lulu Mall, Kochi",
    "Anantara Downtown Dubai, UAE",
    "Radisson Suites Sukhumvit, Bangkok"
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const hasCustomBg = Boolean((block?.bgColor && block?.bgColor !== "transparent") || block?.bgImage);

  return (
    <div
      data-block-type="punjab-grill-reservation"
      id="punjab-grill-reservation-form"
      className={`py-14 px-4 sm:px-8 text-white border-b border-amber-900/40 transition-colors ${
        hasCustomBg ? "bg-transparent" : "bg-[#0e0e10]"
      }`}
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-block mb-2">
            <ToolkitText
              id="pg-res-badge"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              text={block?.["pg-res-badge"] || "Priority Table Reservations"}
              onUpdate={updateField}
              as="div"
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider"
            />
          </div>
          <ToolkitText
            id="pg-res-title"
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            previewMode={previewMode}
            text={block?.["pg-res-title"] || "Reserve Your Royal Dawat"}
            onUpdate={updateField}
            as="h3"
            className="text-3xl sm:text-4xl font-black text-white font-serif tracking-tight block"
          />
          <ToolkitText
            id="pg-res-desc"
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            previewMode={previewMode}
            text={block?.["pg-res-desc"] || "Join us for an unforgettable dining experience. Instant confirmation and special requests managed by our guest concierge."}
            onUpdate={updateField}
            as="p"
            className="text-xs sm:text-sm text-white/90 mt-1 max-w-lg mx-auto block"
          />
        </div>

        {submitted ? (
          <div className="p-8 rounded-3xl bg-neutral-900/90 border border-amber-500/50 text-center max-w-lg mx-auto shadow-2xl animate-in fade-in duration-300">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-4 border border-amber-400/40">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-bold text-white font-serif mb-1">Table Request Received</h4>
            <div className="text-xs text-amber-400 font-mono mb-4">Reservation Ref: #PG-{Math.floor(100000 + Math.random() * 900000)}</div>
            <p className="text-xs text-white leading-relaxed mb-6">
              Thank you, <strong>{formData.name || "Guest"}</strong>. We have reserved priority seating for <strong>{formData.guests}</strong> at our <strong>{formData.outlet}</strong> flagship on <strong>{formData.date} ({formData.slot})</strong>.
            </p>
            <div className="p-3 rounded-xl bg-black/40 border border-amber-500/20 text-xs text-white/90 mb-6">
              CRM Support Helpline: <span className="text-amber-300 font-bold">pg.crm@lbf.co.in</span> · Phone: <span className="text-amber-300 font-bold">+91 11 4157 5757</span>
            </div>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all"
            >
              Make Another Reservation
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-neutral-900/80 border border-amber-900/40 shadow-2xl space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-white mb-1">Select Outlet / City</label>
                <select
                  value={formData.outlet}
                  onChange={(e) => setFormData({ ...formData, outlet: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-amber-500/20 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  {OUTLET_OPTIONS.map((opt, i) => (
                    <option key={i} value={opt} className="bg-neutral-900 text-white">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-white mb-1">Party Size</label>
                <select
                  value={formData.guests}
                  onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-amber-500/20 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option className="bg-neutral-900 text-white">2 Guests</option>
                  <option className="bg-neutral-900 text-white">4 Guests</option>
                  <option className="bg-neutral-900 text-white">6 Guests</option>
                  <option className="bg-neutral-900 text-white">8 Guests</option>
                  <option className="bg-neutral-900 text-white">10+ Guests (Private Durbar Lounge)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-white mb-1">Preferred Date</label>
                <input
                  type="text"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  placeholder="e.g. Tonight, Tomorrow at 8:00 PM, or DD/MM/YYYY"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-amber-500/20 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white mb-1">Dining Slot</label>
                <select
                  value={formData.slot}
                  onChange={(e) => setFormData({ ...formData, slot: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-amber-500/20 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option className="bg-neutral-900 text-white">Lunch (12:30 PM)</option>
                  <option className="bg-neutral-900 text-white">Lunch (1:30 PM)</option>
                  <option className="bg-neutral-900 text-white">Dinner (7:30 PM)</option>
                  <option className="bg-neutral-900 text-white">Dinner (8:30 PM)</option>
                  <option className="bg-neutral-900 text-white">Late Dinner (9:30 PM)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-white mb-1">Guest Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Rajesh Sharma"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-amber-500/20 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-amber-500/20 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white mb-1">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="rajesh@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-amber-500/20 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-white mb-1">Special Celebration or Dietary Notes</label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Anniversary celebration, window table requested, preferred signature dishes..."
                className="w-full px-3.5 py-2 rounded-xl bg-black/60 border border-amber-500/20 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-[11px] text-white/90">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Zero reservation fees · Confirmed within minutes via SMS &amp; Email</span>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-7 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <span>Confirm Royal Table Request</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// ─── 10. Authentic Punjab Grill "About Punjab Grill" Showcase Block ─────────
export function PunjabGrillAboutBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isModalOpen]);

  const isHexColor = (val) => typeof val === "string" && /^#[0-9a-fA-F]{3,8}$/.test(val.trim());
  const rawTitle = block.title;
  const title = (rawTitle && !isHexColor(rawTitle)) ? rawTitle : "About Indian Grill Gourmet";
  const titleColor = block.titleColor || block.title_color || (isHexColor(rawTitle) ? rawTitle : "#1f2428");

  const rawStory = block.storyText;
  const storyText =
    (rawStory && !isHexColor(rawStory))
      ? rawStory
      : "The Lion Head is a representation of the Royal State of Punjab. In Ancient India, Maharaja Ranjit Singh was bestowed with the title of Sher-e-Punjab which meant \u2013 The Lion of Punjab for his bravery and courage. It was during his era that the State and its people gained great prominence and became known for their bravery in the battle field. Indian Grill Gourmet is an endeavour by Lite Bite Foods to take our guests on a culinary journey into the grandeur of the Royal State of undivided Punjab.";
  const storyColor = block.storyColor || block.story_color || (isHexColor(rawStory) ? rawStory : "#333333");

  const rawBtn = block.btnText;
  const btnText = (rawBtn && !isHexColor(rawBtn)) ? rawBtn : "Read More";
  const btnColor = block.btnColor || block.btn_color || (isHexColor(rawBtn) ? rawBtn : undefined);

  const diningImg = block.diningImage || "/punjab-grill-interior.jpg";
  const neonImg = block.neonImage || "/punjab-grill-lion-neon.jpg";

  const updateField = (field, value) => {
    onUpdate?.({ ...block, [field]: value });
  };

  const hasCustomBg = Boolean((block?.bgColor && block?.bgColor !== "transparent") || block?.bgImage);

  return (
    <section
      data-block-type="punjab-grill-about"
      data-no-white-override="true"
      className={`relative w-full text-[#1f2428] py-14 sm:py-20 px-4 sm:px-8 border-b border-amber-900/10 overflow-hidden font-sans transition-colors ${
        hasCustomBg ? "bg-transparent" : "bg-[#FAF5EE]"
      }`}
    >
      <div className="max-w-6xl mx-auto">
        {/* Title with sleek authentic underline accent */}
        <div className="text-center mb-10 sm:mb-14">
          <div className="inline-block relative">
            <ToolkitText
              id="pg-about-title"
              label="About Heading"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={title}
              onChange={(val) => updateField("title", val)}
              color={titleColor}
              onColorChange={(col) => updateField("titleColor", col)}
              align={block.titleAlign || "center"}
              onAlignChange={(al) => updateField("titleAlign", al)}
              scale={block.titleScale || 1}
              onScaleChange={(sc) => updateField("titleScale", sc)}
              position={block.titlePos || null}
              onPositionChange={(pos) => updateField("titlePos", pos)}
              as="h2"
              data-no-white-override="true"
              style={{ color: titleColor }}
              className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight font-sans block"
            />
            {/* Dark accent underline under "Punjab" / center */}
            <div className="w-12 h-[2.5px] bg-[#222222] mx-auto mt-2 rounded-full" />
          </div>
        </div>

        {/* Central Composition: Overlapping Dining Room, Neon Sign, and White Card */}
        <div className="relative flex flex-col md:flex-row items-center md:items-start justify-center max-w-4xl mx-auto pb-10 md:pb-16">
          {/* Left: Dining Hall Photo & Overlapping Lion Neon Emblem */}
          <div className="relative shrink-0 w-full md:w-[470px] lg:w-[500px]">
            {/* Main Dining Room Image */}
            <div className="relative shadow-2xl bg-[#0a0a0a] overflow-hidden">
              <ToolkitImage
                src={diningImg}
                alt="Indian Grill Gourmet Luxury Dining Ambiance"
                label="Dining Hall Photo"
                className="w-full h-[320px] sm:h-[390px] md:h-[440px] object-cover object-center transform transition-transform duration-700 hover:scale-102"
                wrapperClassName="w-full h-full"
                previewMode={previewMode}
                onImageChange={(newImg) => updateField("diningImage", newImg)}
              />
            </div>

            {/* Bottom-right overlapping circular illuminated lion head neon sign */}
            <div className="absolute -bottom-12 sm:-bottom-16 md:-bottom-20 right-4 sm:right-6 md:-right-8 z-20 w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 rounded-full overflow-hidden shadow-[0_20px_45px_rgba(0,0,0,0.6)] border-4 border-[#141416] bg-[#09090b]">
              <ToolkitImage
                src={neonImg}
                alt="Indian Grill Gourmet Glowing Lion Emblem"
                label="Lion Head Neon Emblem"
                className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                wrapperClassName="w-full h-full"
                previewMode={previewMode}
                onImageChange={(newImg) => updateField("neonImage", newImg)}
              />
            </div>
          </div>

          {/* Right: Overlapping White Information Card */}
          <div className="relative z-10 w-full md:w-[430px] lg:w-[470px] md:-ml-16 lg:-ml-20 mt-8 md:mt-24 bg-white p-6 sm:p-9 md:p-10 shadow-[0_15px_40px_rgba(0,0,0,0.07)] border border-slate-100">
            <ToolkitText
              id="pg-about-story"
              label="Heritage Story"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={storyText}
              onChange={(val) => updateField("storyText", val)}
              color={storyColor}
              onColorChange={(col) => updateField("storyColor", col)}
              align={block.storyAlign || "left"}
              onAlignChange={(al) => updateField("storyAlign", al)}
              scale={block.storyScale || 1}
              onScaleChange={(sc) => updateField("storyScale", sc)}
              position={block.storyPos || null}
              onPositionChange={(pos) => updateField("storyPos", pos)}
              as="p"
              data-no-white-override="true"
              style={{ color: storyColor }}
              className="text-[13px] sm:text-[13.5px] leading-[1.75] font-normal tracking-normal text-justify sm:text-left block"
            />

            <div className="mt-6 sm:mt-7 relative inline-block group/abouttip">
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                title="The Legend of Sher-e-Punjab & Lite Bite Foods — Click to explore royal culinary heritage"
                data-bs-toggle="tooltip"
                data-bs-placement="top"
                data-bs-title="The Legend of Sher-e-Punjab & Lite Bite Foods"
                className="px-6 py-2.5 bg-black hover:bg-neutral-900 active:scale-98 text-[#d4af37] hover:text-[#f8d775] text-xs font-bold uppercase tracking-wider transition-all duration-200 shadow-xs inline-flex items-center gap-2 cursor-pointer"
              >
                <ToolkitText
                  id="pg-about-btn"
                  label="Button Text"
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  value={btnText}
                  onChange={(val) => updateField("btnText", val)}
                  color={btnColor}
                  onColorChange={(col) => updateField("btnColor", col)}
                  as="span"
                />
              </button>

              {/* Rich Interactive Hover Tooltip Card */}
              <div className="pointer-events-none opacity-0 group-hover/abouttip:opacity-100 transition-all duration-300 transform -translate-y-1 group-hover/abouttip:translate-y-0 absolute bottom-full left-0 mb-3 w-72 sm:w-84 p-4 rounded-2xl bg-[#121214] text-white border border-amber-500/40 shadow-2xl z-50 text-left">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-1">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <span>The Genesis of Royalty</span>
                </div>
                <div className="text-sm font-bold font-serif text-white tracking-tight leading-snug mb-1.5">
                  The Legend of Sher-e-Punjab &amp; Lite Bite Foods
                </div>
                <div className="text-[11px] text-slate-300 line-clamp-3 leading-relaxed">
                  In Ancient India, Maharaja Ranjit Singh was crowned with the immortal title of Sher-e-Punjab — The Lion of Punjab — for his battlefield valour, statesmanship, and generous patronship of royal gastronomy.
                </div>
                <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[10px]">
                  <span className="text-amber-400 font-semibold flex items-center gap-1">
                    <span>Click to view full story</span>
                    <span>→</span>
                  </span>
                  <span className="text-slate-400 font-mono">Est. 2008 • 19+ Outlets</span>
                </div>
                {/* Tooltip bottom indicator arrow */}
                <div className="absolute top-full left-7 -mt-px w-2.5 h-2.5 bg-[#121214] border-r border-b border-amber-500/40 transform rotate-45" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Extended Royal Heritage Modal (Portaled to document.body to prevent canvas overflow / header clipping) ── */}
      {isModalOpen && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121214] text-white border border-amber-600/40 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-6 animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              title="Close dialog"
              data-bs-toggle="tooltip"
              data-bs-placement="bottom"
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            >
              ✕
            </button>

            <div className="text-center space-y-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                The Genesis of Royalty
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-white font-serif tracking-tight">
                The Legend of Sher-e-Punjab &amp; Lite Bite Foods
              </h3>
              <div className="h-0.5 w-20 bg-gradient-to-r from-transparent via-amber-500 to-transparent mx-auto" />
            </div>

            <div className="space-y-4 text-slate-200 text-xs sm:text-sm leading-relaxed">
              <p>
                In Ancient India, <strong className="text-white">Maharaja Ranjit Singh</strong> was crowned with the immortal title of <em className="text-amber-300">Sher-e-Punjab</em> — The Lion of Punjab — for his unparalleled battlefield valour, statesmanship, and generous patronship of the arts and royal gastronomy.
              </p>
              <p>
                His grand empire united diverse cultures from Kashmir to Peshawar, fostering a culinary golden age where master chefs cooked slow-braised curries in brass handis over charcoal sigris. The Lion Head emblem of Indian Grill Gourmet stands as a timeless homage to this regal generosity.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-neutral-900 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Visionary Founders</span>
                <h4 className="text-lg font-bold text-white font-serif">Mr. Amit Burman &amp; Mr. Rohit Aggarwal</h4>
                <p className="text-xs text-slate-300 mt-1">
                  Founded in 2008 under Lite Bite Foods to take our guests on a culinary journey into the grandeur of undivided Punjab.
                </p>
              </div>
              <div className="flex gap-3 shrink-0">
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
                  <div className="text-xl font-black text-amber-400 font-mono">2008</div>
                  <div className="text-[9px] text-slate-300 uppercase">Established</div>
                </div>
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
                  <div className="text-xl font-black text-amber-400 font-mono">19+</div>
                  <div className="text-[9px] text-slate-300 uppercase">Outlets</div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  const resEl = document.getElementById("punjab-grill-reservation-section") || document.querySelector("[data-block-type='punjab-grill-reservation']");
                  if (resEl) resEl.scrollIntoView({ behavior: "smooth" });
                }}
                title="Reserve a Table at Indian Grill Gourmet"
                data-bs-toggle="tooltip"
                data-bs-placement="top"
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs tracking-wider uppercase transition shadow-md cursor-pointer"
              >
                Reserve a Table →
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                title="Close dialog"
                data-bs-toggle="tooltip"
                data-bs-placement="top"
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}

// ─── 11. Punjab Grill Legacy & Undivided Punjab Heritage Story Block ─────────
export function PunjabGrillLegacyStoryBlock({ block, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  return (
    <div data-block-type="punjab-grill-legacy" className="w-full">
      {/* Authentic "About Punjab Grill" section from screenshot */}
      <PunjabGrillAboutBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />

      {/* Extended Heritage Section below */}
      <div className="py-14 px-4 sm:px-8 bg-[#101012] text-white border-b border-amber-900/30">
        <div className="max-w-5xl mx-auto space-y-12">
          {/* Title */}
          <div className="text-center">
            <div className="inline-block mb-3">
              <ToolkitText
                id="pg-leg-badge"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                text={block?.["pg-leg-badge"] || "The Genesis of Royalty"}
                onUpdate={updateField}
                as="span"
                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider"
              />
            </div>
            <ToolkitText
              id="pg-leg-title"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              text={block?.["pg-leg-title"] || "The Legend of Sher-e-Punjab & Lite Bite Foods"}
              onUpdate={updateField}
              as="h2"
              className="text-3xl sm:text-5xl font-black text-white font-serif tracking-tight block"
            />
            <div className="h-0.5 w-24 bg-gradient-to-r from-transparent via-amber-500 to-transparent mx-auto mt-4" />
          </div>

          {/* Section 1: The Lion Head & Ranjit Singh */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4 text-white text-sm leading-relaxed">
              <ToolkitText
                id="pg-leg-s1-title"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                text={block?.["pg-leg-s1-title"] || "The Emblem of the Lion Head"}
                onUpdate={updateField}
                as="h3"
                className="text-2xl font-bold text-amber-300 font-serif block"
              />
              <ToolkitText
                id="pg-leg-s1-p1"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                text={block?.["pg-leg-s1-p1"] || "In Ancient India, Maharaja Ranjit Singh was crowned with the immortal title of Sher-e-Punjab — The Lion of Punjab — for his unparalleled battlefield valour, statesmanship, and generous patronship of the arts and royal gastronomy."}
                onUpdate={updateField}
                as="p"
                className="block"
              />
              <ToolkitText
                id="pg-leg-s1-p2"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                text={block?.["pg-leg-s1-p2"] || "His grand empire united diverse cultures from Kashmir to Peshawar, fostering a culinary golden age where master chefs cooked slow-braised curries in brass handis over charcoal sigris. The Lion Head emblem of Indian Grill Gourmet stands as a timeless homage to this regal generosity."}
                onUpdate={updateField}
                as="p"
                className="block"
              />
            </div>
            <div className="p-6 rounded-3xl bg-neutral-900/90 border border-amber-500/30 text-center space-y-3 shadow-xl">
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-amber-400/40 mx-auto shadow-lg relative group bg-amber-500/10 flex items-center justify-center">
                <ToolkitImage
                  src={block?.["pg-leg-emblem"] || "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=400&q=80"}
                  alt="Sher-e-Punjab Lion Emblem"
                  label="Emblem Photo"
                  previewMode={previewMode}
                  onImageChange={(newImg) => updateField("pg-leg-emblem", newImg)}
                  className="w-full h-full object-cover"
                  wrapperClassName="w-full h-full"
                />
              </div>
              <ToolkitText
                id="pg-leg-card-title"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                text={block?.["pg-leg-card-title"] || "Sher-e-Punjab Royal Canon"}
                onUpdate={updateField}
                as="div"
                className="text-lg font-bold text-white font-serif"
              />
              <ToolkitText
                id="pg-leg-card-quote"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                text={block?.["pg-leg-card-quote"] || '"We take our guests on an extraordinary culinary journey through the royal kitchens of undivided Punjab."'}
                onUpdate={updateField}
                as="p"
                className="text-xs text-white/90 block"
              />
              <ToolkitText
                id="pg-leg-card-sub"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                text={block?.["pg-leg-card-sub"] || "Lite Bite Foods Initiative"}
                onUpdate={updateField}
                as="div"
                className="text-[11px] font-mono text-amber-400/80 uppercase"
              />
            </div>
          </div>

          {/* Section 2: Founders & Lite Bite Foods */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-neutral-900 via-black to-neutral-900 border border-amber-900/40 shadow-xl">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="w-full md:w-48 h-36 rounded-2xl overflow-hidden border border-amber-500/30 shrink-0 shadow-lg relative group bg-neutral-900">
                <ToolkitImage
                  src={block?.["pg-leg-founders-photo"] || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80"}
                  alt="Lite Bite Foods Founders"
                  label="Founders Photo"
                  previewMode={previewMode}
                  onImageChange={(newImg) => updateField("pg-leg-founders-photo", newImg)}
                  className="w-full h-full object-cover"
                  wrapperClassName="w-full h-full"
                />
              </div>
              <div className="flex-1 space-y-3">
                <ToolkitText
                  id="pg-leg-f-sub"
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  text={block?.["pg-leg-f-sub"] || "Visionary Founders"}
                  onUpdate={updateField}
                  as="span"
                  className="text-xs font-bold uppercase tracking-wider text-amber-400 block"
                />
                <ToolkitText
                  id="pg-leg-f-title"
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  text={block?.["pg-leg-f-title"] || "Mr. Amit Burman & Mr. Rohit Aggarwal"}
                  onUpdate={updateField}
                  as="h4"
                  className="text-2xl font-bold text-white font-serif block"
                />
                <ToolkitText
                  id="pg-leg-f-desc"
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  text={block?.["pg-leg-f-desc"] || "Founded in 2008 by industry leaders Amit Burman (Chairman, Dabur India) and Rohit Aggarwal under Lite Bite Foods, Indian Grill Gourmet was conceived with a clear mission: to elevate authentic North-West Frontier cuisine into an uncompromising, world-class fine dining brand."}
                  onUpdate={updateField}
                  as="p"
                  className="text-xs sm:text-sm text-white leading-relaxed block"
                />
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center">
                  <ToolkitText
                    id="pg-leg-s1-val"
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    previewMode={previewMode}
                    text={block?.["pg-leg-s1-val"] || "2008"}
                    onUpdate={updateField}
                    as="div"
                    className="text-2xl font-black text-amber-400 font-mono"
                  />
                  <ToolkitText
                    id="pg-leg-s1-lbl"
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    previewMode={previewMode}
                    text={block?.["pg-leg-s1-lbl"] || "Year Established"}
                    onUpdate={updateField}
                    as="div"
                    className="text-[10px] text-white/90 uppercase"
                  />
                </div>
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center">
                  <ToolkitText
                    id="pg-leg-s2-val"
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    previewMode={previewMode}
                    text={block?.["pg-leg-s2-val"] || "19+"}
                    onUpdate={updateField}
                    as="div"
                    className="text-2xl font-black text-amber-400 font-mono"
                  />
                  <ToolkitText
                    id="pg-leg-s2-lbl"
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    previewMode={previewMode}
                    text={block?.["pg-leg-s2-lbl"] || "Global Outlets"}
                    onUpdate={updateField}
                    as="div"
                    className="text-[10px] text-white/90 uppercase"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
