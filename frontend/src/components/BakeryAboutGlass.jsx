import React from "react";
import ToolkitText from "./ToolkitText.jsx";

/**
 * An elegant "About the Bakery" section styled as frosted glass panels over a
 * warm photo backdrop — eyebrow + heading + story, a row of stat chips, three
 * pillar cards (ingredients / craft / care), and a closing quote. Every text
 * field is editable in the builder with the visual toolkit.
 */
const Editable = ({ tag = "div", value, onChange, previewMode, className = "", style = {}, label = "Text" }) => {
  return (
    <ToolkitText
      tag={tag}
      value={value}
      onChange={onChange}
      previewMode={previewMode}
      className={className}
      style={style}
      label={label}
    />
  );
};

export default function BakeryAboutGlass({ block, onUpdate, previewMode, backdropImage }) {
  const b = {
    badgeIcon: "👑",
    badgeLabel: "OUR BAKERY · HANDCRAFTED SINCE DAY ONE",
    eyebrow: "Our Story",
    founded: "Est. 2010",
    founder: "Founded by a home baker turned pastry chef",
    heading: "Crafted With Patience, Baked With Love",
    dividerIcon: "🥐",
    story:
      "Every loaf, cake and pastry here starts the same way — real butter, slow fermentation and a lot of patience. No shortcuts, no preservatives, just the kind of baking that takes time because it's worth it.",
    highlights: [
      { icon: "👨‍🍳", title: "Handcrafted Recipes", subtitle: "Small-batch, made by hand" },
      { icon: "🔥", title: "Wood-Fired Ovens", subtitle: "Slow-baked for real flavour" },
      { icon: "🏅", title: "Award-Winning Bakes", subtitle: "Loved across the city" },
    ],
    knownFor: ["Signature brownies", "Custom cakes", "Small-batch pastries"],
    quote: "\u201cA good bakery doesn't just feed you — it becomes part of your everyday ritual.\u201d",
    stats: [
      { value: "15+", label: "Years of Baking" },
      { value: "100%", label: "Real Butter & Ghee" },
      { value: "50+", label: "Recipes Perfected" },
      { value: "0", label: "Preservatives Added" },
    ],
    pillars: [
      { emoji: "🌾", title: "Honest Ingredients", desc: "Real butter, single-origin cocoa and no artificial preservatives — ever." },
      { emoji: "🔥", title: "Old-World Craft", desc: "Slow fermentation, hand-lamination and small batches, baked fresh every day." },
      { emoji: "💛", title: "Made With Care", desc: "Every order is packed by hand, checked twice and made to be shared." },
    ],
    milestones: [
      { year: "Year 1", event: "Opened as a single counter, baking a handful of recipes fresh every morning." },
      { year: "Year 5", event: "Word of mouth turned regulars into a loyal community; the menu grew to dozens of bakes." },
      { year: "Today", event: "A name people trust for celebrations, gifting and everyday cravings alike." },
    ],
    ...block,

  };

  const update = (patch) => onUpdate((cur) => ({ ...cur, ...patch }));
  const updateStat = (i, field, val) =>
    onUpdate((cur) => ({
      ...cur,
      stats: (cur.stats || b.stats).map((s, idx) => (idx === i ? { ...s, [field]: val } : s)),
    }));
  const updatePillar = (i, field, val) =>
    onUpdate((cur) => ({
      ...cur,
      pillars: (cur.pillars || b.pillars).map((p, idx) => (idx === i ? { ...p, [field]: val } : p)),
    }));
  const updateKnownFor = (i, val) =>
    onUpdate((cur) => ({
      ...cur,
      knownFor: (cur.knownFor || b.knownFor).map((k, idx) => (idx === i ? val : k)),
    }));
  const updateHighlight = (i, field, val) =>
    onUpdate((cur) => ({
      ...cur,
      highlights: (cur.highlights || b.highlights).map((h, idx) => (idx === i ? { ...h, [field]: val } : h)),
    }));
  const updateMilestone = (i, field, val) =>
    onUpdate((cur) => ({
      ...cur,
      milestones: (cur.milestones || b.milestones).map((m, idx) => (idx === i ? { ...m, [field]: val } : m)),
    }));

  return (
    <div className="relative">
      <div
        className="relative overflow-hidden"
        style={{
          backgroundImage: backdropImage ? `linear-gradient(180deg, rgba(20,12,6,0.55), rgba(20,12,6,0.82)), url(${backdropImage})` : undefined,
          backgroundColor: backdropImage ? undefined : "#1c1410",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="max-w-5xl mx-auto px-6 sm:px-10 py-16 sm:py-20">
          {/* Centered badge, heading, decorative divider and story — matches the
              site's existing centered "showcase" sections (badge pill, serif
              heading, icon divider, three info cards below). */}
          <div className="text-center max-w-3xl mx-auto">
            <Editable
              value={`${b.badgeIcon}  ${b.badgeLabel}`}
              onChange={(v) => update({ badgeLabel: v.replace(b.badgeIcon, "").trim() })}
              previewMode={previewMode}
              className="inline-block text-[11px] sm:text-xs font-bold uppercase tracking-[0.15em] text-amber-200 px-4 py-1.5 rounded-full border border-amber-300/40 bg-amber-400/10 mb-5"
            />
            <Editable
              tag="h2"
              value={b.heading}
              onChange={(v) => update({ heading: v })}
              previewMode={previewMode}
              className="text-3xl sm:text-5xl font-bold text-white leading-tight font-serif"
            />

            {/* Decorative icon divider */}
            <div className="flex items-center justify-center gap-3 my-5">
              <span className="h-px w-16 bg-amber-300/40" />
              <span className="text-lg">{b.dividerIcon}</span>
              <span className="h-px w-16 bg-amber-300/40" />
            </div>

            <Editable
              tag="p"
              value={b.founder}
              onChange={(v) => update({ founder: v })}
              previewMode={previewMode}
              className="text-xs sm:text-sm font-semibold text-amber-100/80 mb-3"
            />
            <Editable
              tag="p"
              value={b.story}
              onChange={(v) => update({ story: v })}
              previewMode={previewMode}
              className="text-sm sm:text-base text-white/75 leading-relaxed"
            />
          </div>

          {/* Three highlight cards — icon, title, subtitle */}
          {!!(b.highlights || []).length && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10">
              {b.highlights.map((h, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 px-5 py-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-amber-400/15 border border-amber-300/25 flex items-center justify-center text-xl shrink-0">
                    {h.icon}
                  </div>
                  <div className="min-w-0">
                    <Editable
                      value={h.title}
                      onChange={(v) => updateHighlight(i, "title", v)}
                      previewMode={previewMode}
                      className="text-sm font-bold text-white block truncate"
                    />
                    <Editable
                      value={h.subtitle}
                      onChange={(v) => updateHighlight(i, "subtitle", v)}
                      previewMode={previewMode}
                      className="text-xs text-amber-100/70 block truncate"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* What we're known for */}
          {!!(b.knownFor || []).length && (
            <div className="flex flex-wrap justify-center gap-2 mt-6">
              {b.knownFor.map((k, i) => (
                <Editable
                  key={i}
                  value={k}
                  onChange={(v) => updateKnownFor(i, v)}
                  previewMode={previewMode}
                  className="text-[11px] font-semibold text-white px-3 py-1.5 rounded-full bg-white/10 border border-white/20"
                />
              ))}
            </div>
          )}

          {/* Stat chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-6">
            {(b.stats || []).map((s, i) => (
              <div key={i} className="backdrop-blur-md bg-white/10 border border-white/15 rounded-2xl px-4 py-5 text-center">
                <Editable
                  value={s.value}
                  onChange={(v) => updateStat(i, "value", v)}
                  previewMode={previewMode}
                  className="text-2xl font-extrabold text-amber-100 block"
                />
                <Editable
                  value={s.label}
                  onChange={(v) => updateStat(i, "label", v)}
                  previewMode={previewMode}
                  className="text-[11px] font-medium text-white/65 mt-1 block"
                />
              </div>
            ))}
          </div>

          {/* Pillar cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 mt-6">
            {(b.pillars || []).map((p, i) => (
              <div
                key={i}
                className="backdrop-blur-md bg-white/10 border border-white/15 rounded-2xl p-6 hover:bg-white/[0.14] transition-colors"
              >
                <div className="text-3xl mb-3">{p.emoji}</div>
                <Editable
                  tag="h3"
                  value={p.title}
                  onChange={(v) => updatePillar(i, "title", v)}
                  previewMode={previewMode}
                  className="text-sm font-bold text-white mb-1.5 block"
                />
                <Editable
                  tag="p"
                  value={p.desc}
                  onChange={(v) => updatePillar(i, "desc", v)}
                  previewMode={previewMode}
                  className="text-xs text-white/70 leading-relaxed block"
                />
              </div>
            ))}
          </div>

          {/* Milestones timeline */}
          {!!(b.milestones || []).length && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 mt-6">
              {b.milestones.map((m, i) => (
                <div
                  key={i}
                  className="backdrop-blur-md bg-white/[0.07] border border-white/15 rounded-2xl p-5 relative"
                >
                  <Editable
                    value={m.year}
                    onChange={(v) => updateMilestone(i, "year", v)}
                    previewMode={previewMode}
                    className="text-[11px] font-bold uppercase tracking-wider text-amber-200/90 block mb-1.5"
                  />
                  <Editable
                    tag="p"
                    value={m.event}
                    onChange={(v) => updateMilestone(i, "event", v)}
                    previewMode={previewMode}
                    className="text-xs text-white/75 leading-relaxed block"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Closing quote */}
          <div className="mt-8 text-center">
            <Editable
              tag="p"
              value={b.quote}
              onChange={(v) => update({ quote: v })}
              previewMode={previewMode}
              className="text-base sm:text-lg font-serif italic text-amber-100/90 max-w-xl mx-auto"
            />
          </div>
        </div>
      </div>
    </div>
  );
}