import { useState } from "react";
import ScrollReveal from "../components/ScrollReveal.jsx";
import CanvasBlock from "./CanvasBlock.jsx";
import { isBgColorLight } from "./editorPresetsData.jsx";
import { List, Cloud, Download, Menu } from "lucide-react";

// Read-only rendering of another page's blocks for single-page mode, so
// About/Services/etc. show up stacked in their section instead of behind a
// separate nav click. Reuses CanvasBlock in preview mode (no drag/edit
// controls) — click "this page" in the Pages tab to actually edit it.
export function ReadOnlyPageSection({ page, themeTextColor, siteId, siteBgColor, heroData, anchorId, cartBgColor = "", cartTextColor = "" }) {
  const visibleBlocks = (page.blocks || []).filter(
    (b) => !((b.type === "sticker" || b.type === "icon") && b.mode === "floating")
  );
  if (!visibleBlocks.length) return null;
  return (
    <div id={anchorId} className="scroll-mt-20">
      {visibleBlocks.map((block, idx) => {
        const hasCustomBg = Boolean((block.bgColor && block.bgColor !== "transparent") || block.bgImage);
        const isLightBg = isBgColorLight(block.bgColor);
        return (
          <ScrollReveal
            key={block.id}
            forceVisible={idx === 0}
            delay={Math.min(idx * 50, 200)}
          >
            <div
              data-custom-section-bg={hasCustomBg ? "true" : undefined}
              data-light-section-bg={hasCustomBg && isLightBg ? "true" : undefined}
              className="relative w-full overflow-hidden transition-all duration-200"
              style={{
                backgroundColor: block.bgColor && block.bgColor !== "transparent" ? block.bgColor : undefined,
                backgroundImage: block.bgImage
                  ? (block.bgImage.startsWith("url") || block.bgImage.startsWith("linear-gradient") || block.bgImage.startsWith("radial-gradient")
                      ? block.bgImage
                      : `url("${block.bgImage}")`)
                  : undefined,
                backgroundSize: block.bgSize || "cover",
                backgroundPosition: block.bgPosition || "center",
                backgroundRepeat: block.bgRepeat || "no-repeat",
              }}
            >
              {block.bgImage && (
                <div
                  className="absolute inset-0 pointer-events-none transition-opacity duration-200"
                  style={{
                    backgroundColor: block.bgOverlayColor || "#000000",
                    opacity: (block.bgOverlayOpacity ?? 40) / 100,
                  }}
                />
              )}
              <div className={`relative z-10 ${hasCustomBg ? "custom-section-bg-active" : ""}`}>
                <CanvasBlock
                  block={block}
                  onUpdate={() => {}}
                  pageBlocks={page.blocks}
                  themeTextColor={themeTextColor}
                  previewMode
                  siteId={siteId}
                  siteBgColor={siteBgColor}
                  heroData={heroData}
                  cartBgColor={cartBgColor}
                  cartTextColor={cartTextColor}
                />
              </div>
            </div>
          </ScrollReveal>
        );
      })}
    </div>
  );
}


// Helper to get intelligent site-specific menu titles, item labels, and page names
export function getSiteSpecificMenuMeta(siteName = "", pageTitle = "", initialTitle = "") {
  const combined = `${siteName} ${pageTitle} ${initialTitle}`.toLowerCase();

  if (
    combined.includes("fitness") ||
    combined.includes("ironcore") ||
    combined.includes("gym") ||
    combined.includes("athletic") ||
    combined.includes("workout") ||
    combined.includes("training") ||
    combined.includes("powerlifting")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Signature Training Programs",
      itemLabel: "program",
      defaultName: "Elite Performance Program",
      defaultDesc: "Custom programming, velocity training & recovery tracking",
      defaultPrice: "$150/mo",
      pageName: "Programs",
      icon: "fitness",
    };
  }

  if (
    combined.includes("hospital") ||
    combined.includes("auracare") ||
    combined.includes("health") ||
    combined.includes("medical") ||
    combined.includes("doctor") ||
    combined.includes("clinic")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Specialized Clinical Services",
      itemLabel: "service",
      defaultName: "Advanced Clinical Consultation",
      defaultDesc: "Comprehensive specialist diagnostics & treatment plan",
      defaultPrice: "Book Visit",
      pageName: "Services",
      icon: "medical",
    };
  }

  if (
    combined.includes("hotel") ||
    combined.includes("azure") ||
    combined.includes("resort") ||
    combined.includes("villa") ||
    combined.includes("hospitality") ||
    combined.includes("suites")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Signature Suites & Experiences",
      itemLabel: "suite",
      defaultName: "Oceanfront Horizon Suite",
      defaultDesc: "Panoramic ocean balcony, private plunge pool & butler service",
      defaultPrice: "$450/nt",
      pageName: "Suites",
      icon: "hotel",
    };
  }

  if (
    combined.includes("saas") ||
    combined.includes("nexus") ||
    combined.includes("cloud") ||
    combined.includes("tech") ||
    combined.includes("ai") ||
    combined.includes("software")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Platform Plans & Services",
      itemLabel: "plan",
      defaultName: "Enterprise Cloud Pro",
      defaultDesc: "Unlimited neural compute clusters & 99.999% SLA",
      defaultPrice: "$99/mo",
      pageName: "Pricing",
      icon: "tech",
    };
  }

  if (
    combined.includes("portfolio") ||
    combined.includes("veloce") ||
    combined.includes("studio") ||
    combined.includes("design") ||
    combined.includes("creative")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Selected Works & Case Studies",
      itemLabel: "project",
      defaultName: "Spatial Brand Identity",
      defaultDesc: "Complete visual language, generative type & spatial signage",
      defaultPrice: "Case Study",
      pageName: "Portfolio",
      icon: "creative",
    };
  }

  if (
    combined.includes("architecture") ||
    combined.includes("kroma") ||
    combined.includes("estate") ||
    combined.includes("architect")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Featured Built Works",
      itemLabel: "project",
      defaultName: "Biophilic Timber Residence",
      defaultDesc: "Passive zero-carbon design with integrated interior gardens",
      defaultPrice: "Built 2024",
      pageName: "Works",
      icon: "architecture",
    };
  }

  if (
    combined.includes("shop") ||
    combined.includes("store") ||
    combined.includes("boutique") ||
    combined.includes("verve") ||
    combined.includes("retail") ||
    combined.includes("ecommerce") ||
    combined.includes("e-commerce")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Best Sellers",
      itemLabel: "product",
      defaultName: "Signature Product",
      defaultDesc: "Thoughtfully made with premium materials",
      defaultPrice: "$48",
      pageName: "Shop",
      icon: "ecommerce",
    };
  }

  if (
    combined.includes("cafe") ||
    combined.includes("lumina") ||
    combined.includes("coffee") ||
    combined.includes("roastery") ||
    combined.includes("restaurant") ||
    combined.includes("dining") ||
    combined.includes("bistro") ||
    combined.includes("bakes")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Popular Dishes & Specialty Bakes",
      itemLabel: "dish",
      defaultName: "Artisan Specialty",
      defaultDesc: "Freshly prepared with seasonal and organic ingredients",
      defaultPrice: "$14",
      pageName: "Menu",
      icon: "food",
    };
  }

  return {
    title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Featured Offerings",
    itemLabel: "item",
    defaultName: "Featured Offering",
    defaultDesc: "Handcrafted quality tailored to your requirements",
    defaultPrice: "Inquire",
    pageName: "Offerings",
    icon: "default",
  };
}

// Business-aware copy so pages built from a template (hospital, cafe, hotel, etc.)
// don't inherit mismatched restaurant-style placeholder text.
export function getSiteContentCopy(icon) {
  const map = {
    medical: {
      welcome: "Welcome — compassionate, board-certified care whenever you need it, day or night.",
      aboutParagraphs: [
        "Founded to close the gap between advanced clinical science and genuinely human care, our institute brings together specialist physicians, modern diagnostic technology, and a calm, patient-first environment — all under one roof.",
        "What began as a single outpatient clinic has grown into a full-service medical center trusted by thousands of families across the region. Every department, from emergency medicine to long-term rehabilitation, is built around the same principle: listen first, treat precisely, and never rush a patient out the door.",
        "Our care teams collaborate across specialties so nothing falls through the cracks — your primary physician, specialists, and support staff all work from the same treatment plan, with you at the center of every decision.",
      ],
      reservationsIntro: "Book an appointment below — our care coordinators will confirm your visit by email or phone within one business day.",
      contactIntro: "Reach our front desk, request medical records, or find directions to any of our campuses — our team is here to help.",
      hoursTitle: "Department Hours & Emergency",
      galleryIntro: "A look inside our facilities — modern exam rooms, diagnostic labs, and recovery spaces designed around patient comfort.",
    },
    food: {
      welcome: "Welcome — pull up a chair and see what we're all about.",
      aboutParagraphs: [
        "It started with a simple idea: seasonal ingredients, honest technique, and a room that feels like home. Every dish on our menu is built from that same starting point.",
        "Our kitchen works directly with local farms and roasters to source what's freshest each week, which means the menu changes with the seasons — but the care behind every plate never does.",
        "Whether you're stopping in for a quick coffee or settling in for a full evening, our team is here to make sure the experience feels unhurried, warm, and genuinely yours.",
      ],
      reservationsIntro: "Book a table below — we'll confirm by email.",
      contactIntro: "Get in touch or stop by — we'd love to see you.",
      hoursTitle: "Hours",
      galleryIntro: "A peek inside the dining room, the kitchen, and a few of our favorite plates.",
    },
    hotel: {
      welcome: "Welcome — where every stay is crafted around you.",
      aboutParagraphs: [
        "Set against the coastline, our resort was built on a simple belief: true luxury is measured in how well you're taken care of, not just how the room looks.",
        "From private butler service to a curated wellness program, every detail — the linens, the light, the quiet — is considered. Our team knows the property inside and out, so nothing is ever left to guesswork.",
        "Whether you're here for a weekend escape or an extended stay, we tailor the experience to you, from arrival to the moment you check out.",
      ],
      reservationsIntro: "Reserve your stay below — our concierge team will confirm within 24 hours.",
      contactIntro: "Reach our concierge desk or find directions to the resort — we're here to help plan your stay.",
      hoursTitle: "Resort Services & Concierge",
      galleryIntro: "A glimpse of the property — suites, grounds, and a few of the views our guests love most.",
    },
    tech: {
      welcome: "Welcome — the cloud platform built for teams that ship fast.",
      aboutParagraphs: [
        "We started this company because the tools available for deploying and scaling modern applications were either too rigid or too fragile. So we built the platform we wished existed.",
        "Today, engineering teams around the world run their infrastructure on our platform — from single-service startups to multi-region enterprise deployments — because it scales with them instead of getting in their way.",
        "We obsess over uptime, developer experience, and transparent pricing, because the best infrastructure is the kind your team barely has to think about.",
      ],
      reservationsIntro: "Book a demo below — our team will reach out within one business day to set up a walkthrough.",
      contactIntro: "Questions about pricing, integrations, or enterprise plans? Reach out — we typically respond within a few hours.",
      hoursTitle: "Support Hours",
      galleryIntro: "A look at the platform — dashboards, integrations, and the tools your team will use every day.",
    },
    creative: {
      welcome: "Welcome — creative direction with a point of view.",
      aboutParagraphs: [
        "We're a small studio that works on a small number of projects at a time, by design. That focus is what lets us go deep on every brand, space, and story we take on.",
        "Our process starts with research, not templates — understanding who a brand is before we decide what it looks like. The result is work that feels considered, not decorative.",
        "We've partnered with founders, cultural institutions, and established brands alike, always with the same goal: making something that still feels right five years from now.",
      ],
      reservationsIntro: "Schedule a consultation below — we'll follow up to find a time that works.",
      contactIntro: "Have a project in mind? Tell us about it — we read every message.",
      hoursTitle: "Studio Hours",
      galleryIntro: "Selected visuals from recent projects — a closer look at the work.",
    },
    architecture: {
      welcome: "Welcome — architecture rooted in place and material.",
      aboutParagraphs: [
        "Our practice is built around a simple conviction: buildings should respond to their site, their climate, and the people who live in them — not the other way around.",
        "Every project begins with the land — its light, its materials, its constraints — and grows from there. That's why no two projects in our portfolio look alike, even though they share the same discipline.",
        "From early feasibility studies through construction oversight, our team stays involved at every stage, so the built result matches the intent of the drawing.",
      ],
      reservationsIntro: "Schedule a feasibility consultation below — we'll follow up to confirm a time.",
      contactIntro: "Reach our atelier to discuss a project or request a portfolio review.",
      hoursTitle: "Atelier Practice & Consultations",
      galleryIntro: "A closer look at built works — material, light, and site in practice.",
    },
    fitness: {
      welcome: "Welcome — train with purpose, recover with intention.",
      aboutParagraphs: [
        "We built this club for people who take their training seriously, whether that means chasing a new personal record or simply showing up consistently, week after week.",
        "Every program is built on the same foundation: sound coaching, real data, and a community that pushes you further than you'd go alone. Our coaches hold certifications across strength, conditioning, and recovery science.",
        "From the training floor to the recovery lab, every part of this space was designed around one outcome — helping you get measurably better.",
      ],
      reservationsIntro: "Book a session below — our team will confirm within one business day.",
      contactIntro: "Questions about membership or programming? Reach out — we're happy to help.",
      hoursTitle: "Training Hours",
      galleryIntro: "A look inside the club — training floor, equipment, and members putting in the work.",
    },
    ecommerce: {
      welcome: "Welcome — new arrivals dropping weekly, shipped worldwide.",
      aboutParagraphs: [
        "We started this store because we were tired of choosing between quality and price. So we cut out the markup, worked directly with small-batch manufacturers, and passed the savings straight to you.",
        "Every product goes through the same test before it makes the cut: would we actually use this ourselves, every day, for years? If the answer isn't an easy yes, it doesn't make it into the shop.",
        "From the materials we source to the packaging we ship in, we're always looking for ways to do it better — kinder to you, kinder to the planet, and built to actually last.",
      ],
      reservationsIntro: "Need styling advice or help choosing a size? Book a quick chat below and we'll get back to you shortly.",
      contactIntro: "Questions about an order, a return, or just want to say hi? Reach out — we typically reply within a few hours.",
      hoursTitle: "Shipping & Customer Support",
      galleryIntro: "A closer look at the products — materials, details, and how they're made.",
    },
    default: {
      welcome: "Welcome — we're glad you're here.",
      aboutParagraphs: [
        "Tell your story here — how the business started, what problem it set out to solve, and what makes the way you work different.",
        "Add a paragraph about your mission or values — what your customers can count on every time they work with you.",
        "Close with what's next: new offerings, upcoming milestones, or an invitation to get in touch.",
      ],
      reservationsIntro: "Book below — we'll confirm shortly after you submit.",
      contactIntro: "Get in touch — we'd love to hear from you.",
      hoursTitle: "Hours",
      galleryIntro: "A few photos to give visitors a better feel for what you do.",
    },
  };
  return map[icon] || map.default;
}

// Template-specific showcase blocks (rich, business-appropriate content) that should
// be preserved as real page content instead of being dropped in favor of generic text.
export const TEMPLATE_SHOWCASE_TYPES = [
  "hospital-doctors",
  "cafe-menu",
  "hotel-suites",
  "saas-cloud",
  "punjab-grill-about",
  "punjab-grill-showcase",
  "punjab-grill-menu",
  "punjab-grill-accolades",
  "punjab-grill-outlets",
  "punjab-grill-reservation",
  "punjab-grill-legacy",
  "saravana-bhavan-showcase",
  "saravana-bhavan-menu",
  "saravana-bhavan-story",
  "saravana-bhavan-delight-frames",
  "saravana-bhavan-outlets",
  "saravana-bhavan-testimonials",
  "saravana-bhavan-partner",
  "rameshwaram-hero",
  "rameshwaram-tradition",
  "rameshwaram-kalam",
  "rameshwaram-bridge",
  "rameshwaram-founders",
  "rameshwaram-menu",
  "rameshwaram-outlets",
  "rameshwaram-accolades",
  "theobroma-hero",
  "theobroma-products",
  "theobroma-promos",
  "theobroma-range",
  "theobroma-loyalty",
  "theobroma-testimonials",
  "daryaganj-hero-about",
  "daryaganj-founder",
  "daryaganj-iconic-dishes",
  "daryaganj-menu-concept",
  "daryaganj-ratings",
  "daryaganj-studio",
  "daryaganj-awards",
  "daryaganj-senses",
  "saffron-hero",
  "saffron-intro",
  "saffron-chairman",
  "saffron-delicacy",
  "saffron-discover",
  "saffron-news",
  "saffron-favourites",
  "saffron-franchise",
  "saffron-gallery",
  "saffron-testimonials",
  "saffron-instagram",
  "swagath-hero",
  "swagath-welcome",
  "swagath-hospitality",
  "swagath-tradition",
  "swagath-occasions",
  "swagath-menu",
  "swagath-experience",
  "swagath-sansaar",
  "swagath-faq",
  "swagath-locations",
  "princess-hero",
  "princess-treat-delights",
  "princess-categories",
  "princess-world",
  "princess-trending",
  "princess-striking-styles",
  "princess-rare-timeless",
  "princess-real-brides",
  "princess-assurance",
  "princess-atelier-film",
  "princess-sanctuary-spotlight",
  "princess-milestones",
  "princess-flash-sale",
  "princess-faq",
  "princess-newsletter",
  "taj-hero",
  "taj-restaurants",
  "taj-experiences",
  "taj-chefs",
  "taj-epicure",
  "taj-faq",
  "geetham-hero",
  "geetham-about",
  "geetham-menu",
  "geetham-specials",
  "geetham-corporate-trust",
  "geetham-testimonials",
  "geetham-locations",
  "cart"
];

// Splits a template's flat block list into real, non-empty content for each default page
// Turns a page name like "Reservations" into a URL-friendly slug like "reservations".
// If two pages share the same slug (e.g. two pages both named "Menu"), later ones
// get a "-2", "-3"... suffix so every page still resolves to a unique address.
export function slugifyPageName(name) {
  return (
    (name || "page")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-+|-+$)/g, "") || "page"
  );
}

export function getPageSlug(page, allPages) {
  const base = slugifyPageName(page.name);
  const sameBase = allPages.filter((p) => slugifyPageName(p.name) === base);
  if (sameBase.length <= 1) return base;
  const position = sameBase.findIndex((p) => p.id === page.id);
  return position <= 0 ? base : `${base}-${position + 1}`;
}

// NOTE: This app now keeps every page inside the same running file/tab —
// navigating between Home/About/Services/etc. just swaps `currentPageId`
// in React state (see `goToPage` below), the same way the rest of the
// editor already works. renderStaticPage()/openPageAsSeparateFile() are
// kept below only in case you want a standalone HTML export later (e.g.
// for a "Download site" feature); they are no longer used for in-app or
// in-preview navigation.
export function renderStaticPage(payload, slug) {
  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  }

  function blockHTML(block) {
    if (block.type === "text") {
      const align = block.align || "left";
      return '<div class="block block-text" style="text-align:' + align + '">' +
        esc(block.content || "").split("\n").map((line) => "<p>" + esc(line) + "</p>").join("") +
        "</div>";
    }
    if (block.type === "menu") {
      const items = (block.items || []).map((it) =>
        '<li class="menu-item"><div class="menu-item-row"><span class="menu-item-name">' +
        esc(it.name) + "</span>" + (it.price ? '<span class="menu-item-price">' + esc(it.price) + "</span>" : "") +
        "</div>" + (it.desc ? '<p class="menu-item-desc">' + esc(it.desc) + "</p>" : "") + "</li>"
      ).join("");
      return '<div class="block block-menu"><h2>' + esc(block.title || "Menu") + '</h2><ul class="menu-list">' + items + "</ul></div>";
    }
    if (block.type === "gallery") {
      const imgs = (block.images || []).filter(Boolean).map((src) =>
        '<div class="gallery-item"><img src="' + esc(src) + '" alt="" loading="lazy" width="600" height="400" style="aspect-ratio: 3/2; width: 100%; height: 100%; object-fit: cover;" /></div>'
      ).join("");
      return '<div class="block block-gallery"><div class="gallery-grid">' + (imgs || '<p class="muted">No photos yet.</p>') + "</div></div>";
    }
    if (block.type === "hours") {
      const rows = (block.rows || []).map((r) =>
        "<tr><td>" + esc(r.day) + "</td><td>" + esc(r.time) + "</td></tr>"
      ).join("");
      return '<div class="block block-hours"><h2>Hours</h2><table class="hours-table"><tbody>' + rows + "</tbody></table></div>";
    }
    if (block.type === "reservation") {
      return (
        '<div class="block block-reservation"><h2>Make a Reservation</h2>' +
        '<form class="reservation-form" onsubmit="alert(\'Thanks! This is a preview form — connect it to your booking system when you publish for real.\'); return false;">' +
        '<input type="text" placeholder="Full name" required />' +
        '<input type="email" placeholder="Email" required />' +
        '<input type="tel" placeholder="Phone" />' +
        '<input type="date" />' +
        '<button type="submit">Request Reservation</button>' +
        "</form></div>"
      );
    }
    return "";
  }

  const pages = payload.pages || [];
  const page = pages.find((p) => p.slug === slug) || pages[0];
  const homeSlug = pages[0] ? pages[0].slug : slug;

  const navLinks = pages.map((p) =>
    '<a href="#" class="nav-link' + (p.slug === page.slug ? " active" : "") + '" onclick="__goto(' +
    JSON.stringify(p.slug) + "); return false;\">" + esc(p.name) + "</a>"
  ).join("");

  const heroTitle = payload.siteName || page.name;
  const hero = payload.showHero === false ? "" : (
    '<section class="hero" style="' +
    (payload.heroImage ? "background-image:url(" + JSON.stringify(payload.heroImage) + ");" : "background-color:" + esc(payload.heroColor || "#2f3b40") + ";") +
    '">' +
    '<div class="hero-overlay"></div>' +
    '<div class="hero-inner">' +
    (payload.heroData && payload.heroData.showBadge && payload.heroData.badgeText
      ? '<span class="hero-badge">' + esc(payload.heroData.badgeText) + "</span>" : "") +
    "<h1>" + esc(heroTitle) + "</h1>" +
    (payload.heroData && payload.heroData.showSubtitle && payload.heroData.subtitle
      ? "<p>" + esc(payload.heroData.subtitle) + "</p>" : "") +
    "</div></section>"
  );

  const main = (page.blocks || []).map(blockHTML).join("");

  const embeddedScript =
    "window.__SITE_PAYLOAD__ = " + JSON.stringify(payload) + ";\n" +
    renderStaticPage.toString() + "\n" +
    "function __goto(targetSlug) {\n" +
    "  var html = renderStaticPage(window.__SITE_PAYLOAD__, targetSlug);\n" +
    "  var blob = new Blob([html], { type: 'text/html' });\n" +
    "  var url = URL.createObjectURL(blob);\n" +
    "  window.location.href = url;\n" +
    "}\n";

  return (
    "<!DOCTYPE html><html><head><meta charset=\"utf-8\" />" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />" +
    "<title>" + esc(page.name) + (payload.siteName ? " — " + esc(payload.siteName) : "") + "</title>" +
    "<style>" +
    "*{box-sizing:border-box;} body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:" + esc(payload.themeTextColor || "#1a1a1a") + ";background:" + esc(payload.siteBgColor || "#ffffff") + ";}" +
    "header{position:sticky;top:0;background:#fff;border-bottom:1px solid #eee;display:flex;align-items:center;justify-content:space-between;padding:14px 28px;z-index:10;}" +
    ".brand{font-weight:700;font-size:16px;}" +
    "nav{display:flex;gap:22px;flex-wrap:wrap;}" +
    ".nav-link{color:#333;text-decoration:none;font-size:14px;font-weight:500;cursor:pointer;}" +
    ".nav-link.active{color:#111;border-bottom:2px solid #111;padding-bottom:4px;}" +
    ".hero{position:relative;background-size:cover;background-position:center;padding:90px 28px;color:#fff;background-repeat:no-repeat;}" +
    ".hero-overlay{position:absolute;inset:0;background:rgba(0,0,0,.35);}" +
    ".hero-inner{position:relative;max-width:760px;margin:0 auto;text-align:center;}" +
    ".hero-inner h1{font-size:38px;margin:8px 0;}" +
    ".hero-badge{display:inline-block;background:rgba(255,255,255,.2);padding:4px 12px;border-radius:999px;font-size:12px;}" +
    "main{max-width:760px;margin:0 auto;padding:48px 28px;}" +
    ".block{margin-bottom:40px;}" +
    ".block-text p{line-height:1.7;font-size:16px;margin:0 0 12px;}" +
    ".menu-list{list-style:none;padding:0;margin:16px 0 0;}" +
    ".menu-item{padding:14px 0;border-bottom:1px solid #eee;}" +
    ".menu-item-row{display:flex;justify-content:space-between;font-weight:600;}" +
    ".menu-item-desc{color:#666;font-size:14px;margin:4px 0 0;}" +
    ".gallery-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;}" +
    ".gallery-item img{width:100%;height:120px;object-fit:cover;border-radius:8px;}" +
    ".hours-table{width:100%;border-collapse:collapse;margin-top:12px;}" +
    ".hours-table td{padding:8px 0;border-bottom:1px solid #eee;font-size:14px;}" +
    ".reservation-form{display:flex;flex-direction:column;gap:10px;max-width:360px;margin-top:14px;}" +
    ".reservation-form input{padding:10px 12px;border:1px solid #ddd;border-radius:8px;font-size:14px;}" +
    ".reservation-form button{padding:10px 12px;border:none;border-radius:8px;background:#111;color:#fff;font-weight:600;cursor:pointer;}" +
    ".muted{color:#999;font-size:14px;}" +
    "footer{text-align:center;padding:24px;font-size:12px;color:#999;}" +
    "footer a{color:#666;}" +
    "</style></head><body>" +
    "<header><span class=\"brand\">" + esc(payload.siteName || "Your Site") + "</span><nav>" + navLinks + "</nav></header>" +
    hero +
    "<main>" + main + "</main>" +
    "<footer><a href=\"/\">&larr; Back to editor</a></footer>" +
    "<script>" + embeddedScript + "<\/script>" +
    "</body></html>"
  );
}

export function buildDefaultPages(initialBlocks = [], siteName = "", pageTitle = "", initialTemplateId = "") {
  let uid = Date.now();
  const nextId = () => uid++;

  const mergeCustom = (defaultBlock) => {
    if (!Array.isArray(initialBlocks) || initialBlocks.length === 0) return defaultBlock;
    const match = initialBlocks.find((b) => b.id === defaultBlock.id || b.type === defaultBlock.type);
    return match ? { ...defaultBlock, ...match } : defaultBlock;
  };

  if (initialBlocks.some((b) => b.type && b.type.startsWith("atelier-"))) {
    return [
      {
        id: nextId(), name: "Home", pageTitle: pageTitle || "Atelier",
        blocks: [
          { id: nextId(), type: "atelier-hero" },
          { id: nextId(), type: "atelier-intro" },
          { id: nextId(), type: "atelier-feature", title: "The Kitchen Table", image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=75" },
          { id: nextId(), type: "atelier-feature", title: "The Gallery", flip: true },
          { id: nextId(), type: "atelier-feature", title: "The Salon", image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1200&q=75" },
          { id: nextId(), type: "atelier-gallery" },
          { id: nextId(), type: "atelier-mailing" },
        ],
      },
      {
        id: nextId(), name: "About", pageTitle: "About",
        blocks: [
          { id: nextId(), type: "atelier-hero", size: "banner" },
          { id: nextId(), type: "atelier-group" },
          { id: nextId(), type: "atelier-about" },
        ],
      },
      {
        id: nextId(), name: "Careers", pageTitle: "Careers",
        blocks: [
          { id: nextId(), type: "atelier-hero", size: "banner", title: "Join Our Team" },
          { id: nextId(), type: "atelier-benefits" },
          { id: nextId(), type: "atelier-departments" },
        ],
      },
      {
        id: nextId(), name: "Gift Cards", pageTitle: "Gift Cards",
        blocks: [{ id: nextId(), type: "atelier-giftcard" }],
      },
    ];
  }

  if (initialBlocks.some((b) => b.type && b.type.startsWith("dn-"))) {
    return [
      {
        id: nextId(), name: "Home", pageTitle: pageTitle || "BrightSmile Dental Clinic",
        blocks: [
          { id: nextId(), type: "dn-hero" }, { id: nextId(), type: "dn-intro" }, { id: nextId(), type: "dn-services" },
          { id: nextId(), type: "dn-credentials" }, { id: nextId(), type: "dn-why" }, { id: nextId(), type: "dn-stats" },
          { id: nextId(), type: "dn-pricing" }, { id: nextId(), type: "dn-reviews" }, { id: nextId(), type: "dn-cta" }, { id: nextId(), type: "dn-map" },
        ],
      },
      { id: nextId(), name: "Dental Implants", pageTitle: "Dental Implants", blocks: [{ id: nextId(), type: "dn-hero", size: "banner", title: "Dental Implants", subtitle: "Permanent, natural-looking tooth replacement" }, { id: nextId(), type: "dn-intro" }, { id: nextId(), type: "dn-why" }, { id: nextId(), type: "dn-cta" }, ] },
      { id: nextId(), name: "Services", pageTitle: "Services", blocks: [{ id: nextId(), type: "dn-hero", size: "banner", title: "Our Services", subtitle: "Complete dental care under one roof" }, { id: nextId(), type: "dn-services" }, { id: nextId(), type: "dn-pricing" }, { id: nextId(), type: "dn-cta" }, ] },
      { id: nextId(), name: "Our Team", pageTitle: "Our Team", blocks: [{ id: nextId(), type: "dn-hero", size: "banner", title: "Meet Our Team", subtitle: "Experienced, caring dentists" }, { id: nextId(), type: "dn-team" }, { id: nextId(), type: "dn-credentials" }, { id: nextId(), type: "dn-reviews" }, ] },
      { id: nextId(), name: "Invisalign", pageTitle: "Invisalign", blocks: [{ id: nextId(), type: "dn-hero", size: "banner", title: "Clear Aligners", subtitle: "Straighten your smile discreetly" }, { id: nextId(), type: "dn-intro" }, { id: nextId(), type: "dn-why" }, { id: nextId(), type: "dn-cta" }, ] },
      { id: nextId(), name: "Price List", pageTitle: "Price List", blocks: [{ id: nextId(), type: "dn-hero", size: "banner", title: "Price List", subtitle: "Transparent treatment costs" }, { id: nextId(), type: "dn-pricing" }, { id: nextId(), type: "dn-cta" }, ] },
      { id: nextId(), name: "Contact", pageTitle: "Contact", blocks: [{ id: nextId(), type: "dn-hero", size: "banner", title: "Contact Us", subtitle: "We would love to hear from you" }, { id: nextId(), type: "dn-cta" }, { id: nextId(), type: "dn-map" }, ] },
    ];
  }

  if (initialBlocks.some((b) => b.type && b.type.startsWith("care-"))) {
    return [
      {
        id: nextId(), name: "Home", pageTitle: pageTitle || "CareSpring Hospitals",
        blocks: [
          { id: nextId(), type: "care-hero" },
          { id: nextId(), type: "care-stats" },
          { id: nextId(), type: "care-specialties" },
          { id: nextId(), type: "care-doctors" },
          { id: nextId(), type: "care-packages" },
          { id: nextId(), type: "care-emergency" },
          { id: nextId(), type: "care-testimonials" },
          { id: nextId(), type: "care-news" },
          { id: nextId(), type: "care-locations" },
        ],
      },
      { id: nextId(), name: "Specialties", pageTitle: "Specialties", blocks: [{ id: nextId(), type: "care-hero", size: "banner", title: "Our Specialties", subtitle: "Centres of excellence for every condition" }, { id: nextId(), type: "care-specialties" }, { id: nextId(), type: "care-emergency" }] },
      { id: nextId(), name: "Doctors", pageTitle: "Doctors", blocks: [{ id: nextId(), type: "care-hero", size: "banner", title: "Find a Doctor", subtitle: "Experienced specialists, ready to help" }, { id: nextId(), type: "care-doctors" }, { id: nextId(), type: "care-testimonials" }] },
      { id: nextId(), name: "Health Packages", pageTitle: "Health Packages", blocks: [{ id: nextId(), type: "care-hero", size: "banner", title: "Health Packages", subtitle: "Preventive check-ups for every age" }, { id: nextId(), type: "care-packages" }, { id: nextId(), type: "care-stats" }] },
      { id: nextId(), name: "News", pageTitle: "News & Health Tips", blocks: [{ id: nextId(), type: "care-hero", size: "banner", title: "News & Health Tips", subtitle: "Updates from our hospital" }, { id: nextId(), type: "care-news" }] },
      { id: nextId(), name: "Book Appointment", pageTitle: "Book Appointment", blocks: [{ id: nextId(), type: "care-hero", size: "banner", title: "Book an Appointment", subtitle: "Choose a specialist and a time that works for you" }, { id: nextId(), type: "care-booking" }] },
      { id: nextId(), name: "Contact", pageTitle: "Contact Us", blocks: [{ id: nextId(), type: "care-hero", size: "banner", title: "Contact Us", subtitle: "We are here whenever you need us" }, { id: nextId(), type: "care-locations" }, { id: nextId(), type: "care-emergency" }] },
    ];
  }

  if (initialBlocks.some((b) => b.type && b.type.startsWith("grand-"))) {
    return [
      {
        id: nextId(), name: "Dining", pageTitle: pageTitle || "Dining Collection",
        blocks: [
          { id: nextId(), type: "grand-hero" },
          { id: nextId(), type: "grand-offers" },
          { id: nextId(), type: "grand-showcase" },
          { id: nextId(), type: "grand-categories" },
          { id: nextId(), type: "grand-restaurants" },
          { id: nextId(), type: "grand-destinations" },
          { id: nextId(), type: "grand-experiences" },
          { id: nextId(), type: "grand-wellness" },
        ],
      },
      { id: nextId(), name: "Destinations", pageTitle: "Destinations", blocks: [{ id: nextId(), type: "grand-hero", size: "banner", title: "Destinations", subtitle: "Find a stay near you" }, { id: nextId(), type: "grand-destinations" }] },
      { id: nextId(), name: "Hotels", pageTitle: "Hotels", blocks: [{ id: nextId(), type: "grand-hero", size: "banner", title: "Hotels", subtitle: "Palaces, resorts and city hotels" }, { id: nextId(), type: "grand-categories" }, { id: nextId(), type: "grand-destinations" }] },
      { id: nextId(), name: "Experiences", pageTitle: "Experiences", blocks: [{ id: nextId(), type: "grand-hero", size: "banner", title: "Experiences", subtitle: "Moments worth travelling for" }, { id: nextId(), type: "grand-experiences" }, { id: nextId(), type: "grand-wellness" }] },
      { id: nextId(), name: "Offers", pageTitle: "Offers", blocks: [{ id: nextId(), type: "grand-hero", size: "banner", title: "Offers", subtitle: "Latest offers and packages" }, { id: nextId(), type: "grand-offers" }, { id: nextId(), type: "grand-showcase" }] },
      { id: nextId(), name: "Memberships", pageTitle: "Memberships", blocks: [{ id: nextId(), type: "grand-hero", size: "banner", title: "Memberships", subtitle: "Rewards for every stay" }, { id: nextId(), type: "grand-categories" }] },
    ];
  }

  if (initialBlocks.some((b) => b.type && b.type.startsWith("bayleaf-"))) {
    return [
      {
        id: nextId(), name: "Home", pageTitle: pageTitle || "Bayleaf Cafe",
        blocks: [
          { id: nextId(), type: "bayleaf-hero" },
          { id: nextId(), type: "bayleaf-features" },
          { id: nextId(), type: "bayleaf-outlets" },
          { id: nextId(), type: "bayleaf-products" },
          { id: nextId(), type: "bayleaf-story" },
          { id: nextId(), type: "bayleaf-reservation" },
        ],
      },
      {
        id: nextId(), name: "About Us", pageTitle: "About Us",
        blocks: [
          { id: nextId(), type: "bayleaf-hero", size: "banner", title: "A Place To Pause", subtitle: "Good food, warm spaces and moments meant to be shared.", cta: "", image: "https://images.unsplash.com/photo-1559329007-40df8a9345d8?auto=format&fit=crop&w=1600&q=75" },
          { id: nextId(), type: "bayleaf-about" },
          { id: nextId(), type: "bayleaf-brand" },
          { id: nextId(), type: "bayleaf-brand", flip: true, title: "About Our Outlet", script: "Outlet Name" },
          { id: nextId(), type: "bayleaf-reservation" },
        ],
      },
      {
        id: nextId(), name: "In The Press", pageTitle: "In The Press",
        blocks: [
          { id: nextId(), type: "bayleaf-hero", size: "banner", title: "Where Global Flavours Feel Like Home", subtitle: "A thoughtful escape with global flavours at heart", cta: "", image: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=1600&q=75" },
          { id: nextId(), type: "bayleaf-press" },
        ],
      },
      {
        id: nextId(), name: "Our Menu", pageTitle: "Our Menu",
        blocks: [
          { id: nextId(), type: "bayleaf-hero", size: "banner", title: "Our Menu", subtitle: "", cta: "", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1600&q=75" },
          { id: nextId(), type: "bayleaf-menu" },
        ],
      },
      {
        id: nextId(), name: "Contact Us", pageTitle: "Contact Us",
        blocks: [
          { id: nextId(), type: "bayleaf-contact" },
          { id: nextId(), type: "bayleaf-reservation" },
        ],
      },
    ];
  }

  if (initialBlocks.some((b) => b.type && b.type.startsWith("openhouse-"))) {
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "Openhouse Cafe",
        blocks: [
          { id: nextId(), type: "openhouse-hero" },
          { id: nextId(), type: "openhouse-info" },
          { id: nextId(), type: "openhouse-about" },
        ],
      },
      {
        id: nextId(), name: "About", pageTitle: "About Us",
        blocks: [
          { id: nextId(), type: "openhouse-about" },
          { id: nextId(), type: "openhouse-chef" },
          { id: nextId(), type: "openhouse-reservation" },
        ],
      },
      {
        id: nextId(), name: "Reservation", pageTitle: "Book A Table",
        blocks: [{ id: nextId(), type: "openhouse-booking" }],
      },
      {
        id: nextId(), name: "Gallery", pageTitle: "Gallery",
        blocks: [{ id: nextId(), type: "openhouse-story" }, { id: nextId(), type: "openhouse-categories" }, { id: nextId(), type: "openhouse-gallery" }],
      },
      {
        id: nextId(), name: "Blog", pageTitle: "Blog",
        blocks: [{ id: nextId(), type: "openhouse-blog" }],
      },
      {
        id: nextId(), name: "Contact", pageTitle: "Contact",
        blocks: [{ id: nextId(), type: "openhouse-location" }],
      },
    ];
  }

  if (initialBlocks.some((b) => b.type && b.type.startsWith("bigcup-"))) {
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "Big Cup Café",
        blocks: [
          { id: nextId(), type: "bigcup-hero" },
          { id: nextId(), type: "bigcup-catalog" },
          { id: nextId(), type: "bigcup-bestsellers" },
          { id: nextId(), type: "bigcup-location" },
        ],
      },
      {
        id: nextId(), name: "Our Story", pageTitle: "Our Story",
        blocks: [
          { id: nextId(), type: "text", content: "Big Cup was born in the serene hills of Coorg, the coffee hub of India. Four passionate planters of the Bota and Thaikappa families: Sheeban, Shamveel, Faizan, and Sadat, shared a dream of ensuring their estate coffee matches global benchmarks and is enjoyed by all across the country." },
          { id: nextId(), type: "text", content: "Our families have owned and managed coffee plantations for more than 150 years, and Big Cup is the fusion of the expertise in farming and hospitality." },
        ],
      },
      { id: nextId(), name: "Shop", pageTitle: "Shop", blocks: [{ id: nextId(), type: "bigcup-catalog" }, { id: nextId(), type: "bigcup-bestsellers" }] },
      {
        id: nextId(), name: "Learn", pageTitle: "Brewing Guide",
        blocks: [
          { id: nextId(), type: "text", content: "Pour Over (V-60/Origami). Principle: Drip/Percolation. Roast: Light to Medium. Grind size: Medium, Medium-coarse. Ratio: 1:15. Water temperature: 88°C to 92°C. Brew time: 2:30 min to 3 min." },
          { id: nextId(), type: "text", content: "French Press. Principle: Infusion/Immersion. Roast: Medium to Dark. Water temperature: 90°C to 93°C. Brew time: 4:00 min." },
        ],
      },
      {
        id: nextId(), name: "Contact", pageTitle: "Contact Us",
        blocks: [
          { id: nextId(), type: "text", content: "COORG (FLAGSHIP STORE & ROASTERY) — Sampigekatte, Madikeri - Mysore Road, Madikeri - 571201, India. +91 90194 01792" },
          { id: nextId(), type: "text", content: "GATEWAY COORG — 1st, Monnageri, Galibeedu, Coorg - 571202. +91 90194 01792" },
        ],
      },
    ];
  }

  if (initialBlocks.some((b) => b.type && b.type.startsWith("zamzam-"))) {
    const firstOf = (type) => initialBlocks.find((b) => b.type === type);
    const clone = (b) => (b ? [{ ...b, id: nextId() }] : []);
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "Zam Zam Sweets",
        blocks: [
          { id: nextId(), type: "zamzam-hero" },
          { id: nextId(), type: "zamzam-products", variant: "new", title: "New Arrivals" },
          { id: nextId(), type: "zamzam-collections" },
          { id: nextId(), type: "zamzam-products", variant: "best", title: "Our Best Sellers" },
          { id: nextId(), type: "zamzam-about" },
          { id: nextId(), type: "zamzam-banners" },
        ],
      },
      { id: nextId(), name: "Shop all", pageTitle: "Shop all", blocks: [{ id: nextId(), type: "zamzam-products", variant: "new", title: "All Products" }, { id: nextId(), type: "zamzam-products", variant: "best", title: "Our Best Sellers" }] },
      { id: nextId(), name: "New Arrivals", pageTitle: "New Arrivals", blocks: [{ id: nextId(), type: "zamzam-products", variant: "new", title: "New Arrivals" }] },
      { id: nextId(), name: "Our Specials", pageTitle: "Our Specials", blocks: [{ id: nextId(), type: "zamzam-collections", title: "Our Specials" }] },
      { id: nextId(), name: "Best sellers", pageTitle: "Best sellers", blocks: [{ id: nextId(), type: "zamzam-products", variant: "best", title: "Our Best Sellers" }] },
      { id: nextId(), name: "Made For You", pageTitle: "Made For You", blocks: [{ id: nextId(), type: "zamzam-about", title: "Made For You" }, ...clone(firstOf("hours"))] },
    ];
  }

  if (initialBlocks.some((b) => b.type && b.type.startsWith("finder-"))) {
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "FitFinder - Find Your Ideal Gym",
        blocks: initialBlocks.map((b) => ({ ...b, id: nextId() })),
      },
      { id: nextId(), name: "Find a Gym", pageTitle: "Find a Gym", blocks: [{ id: nextId(), type: "finder-listings" }] },
      { id: nextId(), name: "Categories", pageTitle: "Browse by Category", blocks: [{ id: nextId(), type: "finder-categories" }] },
      { id: nextId(), name: "Cities", pageTitle: "Gyms by City", blocks: [{ id: nextId(), type: "finder-reviews" }] },
      { id: nextId(), name: "List Your Gym", pageTitle: "List Your Gym", blocks: [{ id: nextId(), type: "finder-how" }] },
    ];
  }

  if (initialBlocks.some((b) => b.type && b.type.startsWith("gym-"))) {
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "Ironpeak Fitness Club",
        blocks: initialBlocks.map((b) => ({ ...b, id: nextId() })),
      },
      { id: nextId(), name: "Training", pageTitle: "Training Programs", blocks: [{ id: nextId(), type: "gym-programs" }] },
      { id: nextId(), name: "Why Join", pageTitle: "Why Join", blocks: [{ id: nextId(), type: "gym-benefits" }, { id: nextId(), type: "gym-plans" }] },
      { id: nextId(), name: "Find a Gym", pageTitle: "Find a Gym", blocks: [{ id: nextId(), type: "gym-cta" }] },
    ];
  }

  if (initialBlocks.some((b) => b.type && b.type.startsWith("mart-"))) {
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "Electronics Marketplace",
        blocks: initialBlocks.map((b) => ({ ...b, id: nextId() })),
      },
      { id: nextId(), name: "Today's Deals", pageTitle: "Today's Deals", blocks: [{ id: nextId(), type: "mart-rows" }] },
      { id: nextId(), name: "Mobiles", pageTitle: "Mobiles & Wearables", blocks: [{ id: nextId(), type: "mart-cards" }] },
      { id: nextId(), name: "Laptops", pageTitle: "Laptops & Computers", blocks: [{ id: nextId(), type: "mart-rows" }] },
    ];
  }

  if (initialBlocks.some((b) => b.type && b.type.startsWith("electro-"))) {
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "Electronics & Appliances Store",
        blocks: initialBlocks.map((b) => ({ ...b, id: nextId() })),
      },
      { id: nextId(), name: "Televisions", pageTitle: "Televisions & Accessories", blocks: [{ id: nextId(), type: "electro-catalog", category: "Televisions & Accessories" }] },
      { id: nextId(), name: "Home Appliances", pageTitle: "Home Appliances", blocks: [{ id: nextId(), type: "electro-catalog", category: "Home Appliances" }] },
      { id: nextId(), name: "Phones & Wearables", pageTitle: "Phones & Wearables", blocks: [{ id: nextId(), type: "electro-catalog", category: "Phones & Wearables" }] },
      { id: nextId(), name: "Computers & Tablets", pageTitle: "Computers & Tablets", blocks: [{ id: nextId(), type: "electro-catalog", category: "Computers & Tablets" }] },
      { id: nextId(), name: "Kitchen Appliances", pageTitle: "Kitchen Appliances", blocks: [{ id: nextId(), type: "electro-catalog", category: "Kitchen Appliances" }] },
      { id: nextId(), name: "Audio", pageTitle: "Audio & Party Sound", blocks: [{ id: nextId(), type: "electro-catalog", category: "Audio" }] },
      { id: nextId(), name: "Cameras & Gaming", pageTitle: "Cameras & Gaming", blocks: [{ id: nextId(), type: "electro-catalog", category: "Cameras & Gaming" }] },
      { id: nextId(), name: "Deals & Offers", pageTitle: "Deals & Offers", blocks: [{ id: nextId(), type: "electro-catalog", category: "Deals & Offers" }, { id: nextId(), type: "electro-deals" }] },
      { id: nextId(), name: "Support & Stores", pageTitle: "Store Locator & Support", blocks: [{ id: nextId(), type: "electro-support" }] },
    ];
  }

  if (initialBlocks.some((b) => b.type && b.type.startsWith("sweets-"))) {
    const firstOf = (type) => initialBlocks.find((b) => b.type === type);
    const clone = (b) => (b ? [{ ...b, id: nextId() }] : []);
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "Traditional Sweets & Snacks",
        blocks: [
          { id: nextId(), type: "sweets-hero" },
          { id: nextId(), type: "sweets-products", variant: "new", title: "New Arrivals" },
          { id: nextId(), type: "sweets-collections" },
          { id: nextId(), type: "sweets-products", variant: "best", title: "Our Best Sellers" },
          { id: nextId(), type: "sweets-about" },
          { id: nextId(), type: "sweets-banners" },
        ],
      },
      { id: nextId(), name: "Shop All", pageTitle: "Shop All", blocks: [{ id: nextId(), type: "sweets-products", variant: "new", title: "All Products" }, { id: nextId(), type: "sweets-products", variant: "best", title: "Best Sellers" }] },
      { id: nextId(), name: "Collections", pageTitle: "Collections", blocks: [{ id: nextId(), type: "sweets-collections" }] },
      { id: nextId(), name: "About Us", pageTitle: "About Us", blocks: [{ id: nextId(), type: "sweets-about" }, ...clone(firstOf("gallery"))] },
      { id: nextId(), name: "Contact", pageTitle: "Contact Us", blocks: [...clone(firstOf("hours"))] },
    ];
  }

  if (initialBlocks.some((b) => b.type && b.type.startsWith("cakestudio-"))) {
    const firstOf = (type) => initialBlocks.find((b) => b.type === type);
    const clone = (b) => (b ? [{ ...b, id: nextId() }] : []);
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "Cakes & Dessert Studio",
        blocks: [
          { id: nextId(), type: "cakestudio-hero" },
          { id: nextId(), type: "cakestudio-categories" },
          { id: nextId(), type: "cakestudio-bestsellers" },
          { id: nextId(), type: "cakestudio-trust" },
          { id: nextId(), type: "cakestudio-promo" },
          { id: nextId(), type: "cakestudio-reels" },
        ],
      },
      { id: nextId(), name: "Cakes", pageTitle: "Cakes", blocks: [{ id: nextId(), type: "cakestudio-categories" }, { id: nextId(), type: "cakestudio-products", title: "Buy Cakes", variant: "cakes" }] },
      { id: nextId(), name: "Desserts", pageTitle: "Desserts", blocks: [{ id: nextId(), type: "cakestudio-products", title: "Buy Desserts", variant: "desserts" }] },
      { id: nextId(), name: "About Us", pageTitle: "About Us", blocks: [...clone(firstOf("bakery-about")), ...clone(firstOf("gallery"))] },
      { id: nextId(), name: "Contact", pageTitle: "Contact Us", blocks: [...clone(firstOf("hours"))] },
    ];
  }

  if (
    initialTemplateId === "theobroma" ||
    (siteName && siteName.toLowerCase().includes("theobroma")) ||
    initialBlocks.some((b) => b.type && b.type.startsWith("theobroma-"))
  ) {
    const cloneTb = (b) => {
      const c = { ...b, id: nextId() };
      if (c.items) c.items = c.items.map((it) => ({ ...it, id: nextId() }));
      if (c.rows) c.rows = c.rows.map((r) => ({ ...r }));
      if (c.images) c.images = [...c.images];
      return c;
    };
    const firstOf = (type) => initialBlocks.find((b) => b.type === type);
    const menu = firstOf("menu");
    const about = firstOf("bakery-about");
    const hours = firstOf("hours");
    const gallery = firstOf("gallery");
    const optional = (b) => (b ? [cloneTb(b)] : []);

    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "Food of the Gods",
        blocks: [
          { id: nextId(), type: "theobroma-hero" },
          { id: nextId(), type: "theobroma-products" },
          { id: nextId(), type: "theobroma-promos" },
          { id: nextId(), type: "theobroma-range" },
          { id: nextId(), type: "theobroma-loyalty" },
          { id: nextId(), type: "theobroma-testimonials" },
        ],
      },
      {
        id: nextId(),
        name: "About Us",
        pageTitle: "About Theobroma",
        blocks: [...optional(about), ...optional(gallery), { id: nextId(), type: "theobroma-testimonials" }],
      },
      {
        id: nextId(),
        name: "Products",
        pageTitle: "Our Products",
        blocks: [{ id: nextId(), type: "theobroma-products" }, { id: nextId(), type: "theobroma-range" }],
      },
      {
        id: nextId(),
        name: "Order Now",
        pageTitle: "Order Now",
        blocks: [{ id: nextId(), type: "theobroma-promos" }, ...optional(menu)],
      },
      {
        id: nextId(),
        name: "Contact",
        pageTitle: "Contact Us",
        blocks: [...optional(hours), { id: nextId(), type: "theobroma-loyalty" }],
      },
      {
        id: nextId(),
        name: "Speciality Cakes",
        pageTitle: "Speciality Cakes",
        blocks: [{ id: nextId(), type: "theobroma-range", title: "Speciality Cakes" }],
      },
      {
        id: nextId(),
        name: "Blogs",
        pageTitle: "Blogs",
        blocks: [
          {
            id: nextId(),
            type: "text",
            content: "Stories, recipes and behind-the-scenes from our bakery. New posts coming soon.",
            align: "left",
          },
        ],
      },
    ];
  }

  if (
    initialTemplateId === "daryaganj" ||
    (siteName && siteName.toLowerCase().includes("daryaganj")) ||
    initialBlocks.some((b) => b.type && b.type.startsWith("daryaganj-"))
  ) {
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "Inventors of Butter Chicken & Dal Makhani",
        blocks: [
          { id: nextId(), type: "daryaganj-hero-about" },
          { id: nextId(), type: "daryaganj-founder" },
          { id: nextId(), type: "daryaganj-iconic-dishes" },
          { id: nextId(), type: "daryaganj-menu-concept" },
          { id: nextId(), type: "daryaganj-ratings" },
          { id: nextId(), type: "daryaganj-studio" },
          { id: nextId(), type: "daryaganj-awards" },
          { id: nextId(), type: "daryaganj-senses" },
        ],
      },
      {
        id: nextId(),
        name: "About Us",
        pageTitle: "About Kundan Lal Jaggi & Daryaganj",
        blocks: [
          { id: nextId(), type: "daryaganj-hero-about" },
          { id: nextId(), type: "daryaganj-founder" },
        ],
      },
      {
        id: nextId(),
        name: "Media",
        pageTitle: "Awards & Media Recognition",
        blocks: [
          { id: nextId(), type: "daryaganj-awards" },
          { id: nextId(), type: "daryaganj-ratings" },
        ],
      },
      {
        id: nextId(),
        name: "Menu",
        pageTitle: "The Original 1947 Menu Concept",
        blocks: [
          { id: nextId(), type: "daryaganj-iconic-dishes" },
          { id: nextId(), type: "daryaganj-menu-concept" },
        ],
      },
      {
        id: nextId(),
        name: "Contact Us",
        pageTitle: "Contact Daryaganj Restaurants",
        blocks: [
          { id: nextId(), type: "daryaganj-senses" },
        ],
      },
      {
        id: nextId(),
        name: "Our Locations",
        pageTitle: "Find a Daryaganj Restaurant Near You",
        blocks: [
          { id: nextId(), type: "daryaganj-hero-about" },
        ],
      },
    ];
  }

  if (
    initialTemplateId === "saffron" ||
    (siteName && siteName.toLowerCase().includes("saffron")) ||
    initialBlocks.some((b) => b.type && b.type.startsWith("saffron-"))
  ) {
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "Authentic Vegetarian Barbecue & North Indian Cuisine",
        blocks: [
          { id: nextId(), type: "saffron-hero" },
          { id: nextId(), type: "saffron-intro" },
          { id: nextId(), type: "saffron-chairman" },
          { id: nextId(), type: "saffron-delicacy" },
          { id: nextId(), type: "saffron-discover" },
          { id: nextId(), type: "saffron-news" },
          { id: nextId(), type: "saffron-favourites" },
          { id: nextId(), type: "saffron-franchise" },
          { id: nextId(), type: "saffron-gallery" },
          { id: nextId(), type: "saffron-testimonials" },
          { id: nextId(), type: "saffron-instagram" },
        ],
      },
      {
        id: nextId(),
        name: "About Us",
        pageTitle: "About Saffron & Sankalp Group",
        blocks: [
          { id: nextId(), type: "saffron-intro" },
          { id: nextId(), type: "saffron-chairman" },
          { id: nextId(), type: "saffron-franchise" },
        ],
      },
      {
        id: nextId(),
        name: "Our Menu",
        pageTitle: "Our Favourites Barbecue Menu",
        blocks: [
          { id: nextId(), type: "saffron-favourites" },
          { id: nextId(), type: "saffron-delicacy" },
        ],
      },
      {
        id: nextId(),
        name: "Locations",
        pageTitle: "Discover Our Saffron Locations",
        blocks: [
          { id: nextId(), type: "saffron-discover" },
          { id: nextId(), type: "saffron-news" },
        ],
      },
      {
        id: nextId(),
        name: "Gallery",
        pageTitle: "Saffron Food & Awards Gallery",
        blocks: [
          { id: nextId(), type: "saffron-gallery" },
          { id: nextId(), type: "saffron-instagram" },
        ],
      },
    ];
  }

  if (
    initialTemplateId === "princess-jewelery" ||
    (siteName && siteName.toLowerCase().includes("princess")) ||
    initialBlocks.some((b) => b.type && b.type.startsWith("princess-"))
  ) {
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "PRINCESS | Luxury Indian Bridal Jewellery & Heirloom Rentals",
        blocks: [
          { id: nextId(), type: "princess-hero" },
          { id: nextId(), type: "princess-treat-delights" },
          { id: nextId(), type: "princess-categories" },
          { id: nextId(), type: "princess-world" },
          { id: nextId(), type: "princess-trending" },
          { id: nextId(), type: "princess-striking-styles" },
          { id: nextId(), type: "princess-rare-timeless" },
          { id: nextId(), type: "princess-real-brides" },
          { id: nextId(), type: "princess-assurance" },
          { id: nextId(), type: "princess-atelier-film" },
          { id: nextId(), type: "princess-sanctuary-spotlight" },
          { id: nextId(), type: "princess-milestones" },
          { id: nextId(), type: "princess-flash-sale" },
          { id: nextId(), type: "princess-faq" },
          { id: nextId(), type: "princess-newsletter" },
        ],
      },
      {
        id: nextId(),
        name: "Bridal Sanctuary Rentals",
        pageTitle: "9-Piece Luxury Indian Bridal Sets & Heirloom Rentals",
        blocks: [
          { id: nextId(), type: "princess-treat-delights" },
          { id: nextId(), type: "princess-sanctuary-spotlight" },
          { id: nextId(), type: "princess-trending" },
          { id: nextId(), type: "princess-faq" },
        ],
      },
      {
        id: nextId(),
        name: "Our Atelier & Karigars",
        pageTitle: "Sacred Nakshi Goldsmith Artistry & Heritage",
        blocks: [
          { id: nextId(), type: "princess-atelier-film" },
          { id: nextId(), type: "princess-assurance" },
          { id: nextId(), type: "princess-real-brides" },
        ],
      },
      {
        id: nextId(),
        name: "Curated Milestones",
        pageTitle: "Bridal, Groom & Festive Milestone Collections",
        blocks: [
          { id: nextId(), type: "princess-milestones" },
          { id: nextId(), type: "princess-striking-styles" },
          { id: nextId(), type: "princess-flash-sale" },
        ],
      },
    ];
  }

  if (
    initialTemplateId === "swagath" ||
    (siteName && siteName.toLowerCase().includes("swagath")) ||
    initialBlocks.some((b) => b.type && b.type.startsWith("swagath-"))
  ) {
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "India's Premier Chain of Private Restaurants",
        blocks: [
          { id: nextId(), type: "swagath-hero" },
          { id: nextId(), type: "swagath-welcome" },
          { id: nextId(), type: "swagath-hospitality" },
          { id: nextId(), type: "swagath-tradition" },
          { id: nextId(), type: "swagath-occasions" },
          { id: nextId(), type: "swagath-menu" },
          { id: nextId(), type: "swagath-experience" },
          { id: nextId(), type: "swagath-sansaar" },
          { id: nextId(), type: "swagath-faq" },
          { id: nextId(), type: "swagath-locations" },
        ],
      },
      {
        id: nextId(),
        name: "Food Menu",
        pageTitle: "Swagath Coastal & North Indian Menu",
        blocks: [
          { id: nextId(), type: "swagath-menu" },
          { id: nextId(), type: "swagath-occasions" },
        ],
      },
      {
        id: nextId(),
        name: "Our Locations",
        pageTitle: "Find a Swagath Restaurant Near You",
        blocks: [
          { id: nextId(), type: "swagath-locations" },
          { id: nextId(), type: "swagath-experience" },
        ],
      },
      {
        id: nextId(),
        name: "About & Tradition",
        pageTitle: "Decades Of Grand Tradition Since 1975",
        blocks: [
          { id: nextId(), type: "swagath-welcome" },
          { id: nextId(), type: "swagath-tradition" },
          { id: nextId(), type: "swagath-hospitality" },
        ],
      },
      {
        id: nextId(),
        name: "Journal",
        pageTitle: "Swagath Sansaar - Tales of Flavours",
        blocks: [
          { id: nextId(), type: "swagath-sansaar" },
          { id: nextId(), type: "swagath-faq" },
        ],
      },
    ];
  }

  if (
    initialTemplateId === "taj-dining" ||
    (siteName && siteName.toLowerCase().includes("taj")) ||
    initialBlocks.some((b) => b.type && b.type.startsWith("taj-"))
  ) {
    return [
      {
        id: nextId(),
        name: "Signature Dining",
        pageTitle: pageTitle || "Taj Dining | Haute Cuisine & Iconic Restaurants",
        blocks: [
          { id: nextId(), type: "taj-hero" },
          { id: nextId(), type: "taj-restaurants" },
          { id: nextId(), type: "taj-experiences" },
          { id: nextId(), type: "taj-chefs" },
          { id: nextId(), type: "taj-epicure" },
          { id: nextId(), type: "taj-faq" },
        ],
      },
      {
        id: nextId(),
        name: "Curated Experiences",
        pageTitle: "Taj Bespoke Private Feasts & High Tea",
        blocks: [
          { id: nextId(), type: "taj-experiences" },
          { id: nextId(), type: "taj-chefs" },
        ],
      },
      {
        id: nextId(),
        name: "Privileges & FAQ",
        pageTitle: "Taj Epicure Privileges & Guest Guide",
        blocks: [
          { id: nextId(), type: "taj-epicure" },
          { id: nextId(), type: "taj-faq" },
        ],
      },
    ];
  }

  if (
    initialTemplateId === "geetham-veg" ||
    (siteName && siteName.toLowerCase().includes("geetham")) ||
    initialBlocks.some((b) => b.type && b.type.startsWith("geetham-"))
  ) {
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "Namma Chennai Namma Geetham — 100% Pure Vegetarian",
        blocks: [
          mergeCustom({ id: nextId(), type: "geetham-hero" }),
          mergeCustom({ id: nextId(), type: "geetham-about" }),
          mergeCustom({ id: nextId(), type: "geetham-menu" }),
          mergeCustom({ id: nextId(), type: "geetham-specials" }),
          mergeCustom({ id: nextId(), type: "geetham-corporate-trust" }),
          mergeCustom({ id: nextId(), type: "geetham-testimonials" }),
          mergeCustom({ id: nextId(), type: "geetham-locations" }),
        ],
      },
      {
        id: nextId(),
        name: "About",
        pageTitle: "About Geetham Veg & Our Heritage",
        blocks: [
          { id: nextId(), type: "geetham-about" },
          { id: nextId(), type: "geetham-corporate-trust" },
        ],
      },
      {
        id: nextId(),
        name: "Menu",
        pageTitle: "Explore Geetham Menu",
        blocks: [
          { id: nextId(), type: "geetham-menu" },
          { id: nextId(), type: "geetham-specials" },
        ],
      },
      {
        id: nextId(),
        name: "Specials",
        pageTitle: "Geetham Chef Specials",
        blocks: [
          { id: nextId(), type: "geetham-specials" },
        ],
      },
      {
        id: nextId(),
        name: "Testimonials",
        pageTitle: "What Our Customers Say",
        blocks: [
          { id: nextId(), type: "geetham-testimonials" },
        ],
      },
      {
        id: nextId(),
        name: "Locations",
        pageTitle: "17 Chennai Locations",
        blocks: [
          { id: nextId(), type: "geetham-locations" },
        ],
      },
    ];
  }

  if (
    initialTemplateId === "saravana-bhavan" ||
    (siteName && siteName.toLowerCase().includes("saravana")) ||
    initialBlocks.some((b) => b.type && b.type.startsWith("saravana-bhavan"))
  ) {
    return [
      {
        id: nextId(),
        name: "Welcome",
        pageTitle: pageTitle || "World's Favourite South Indian Veg",
        blocks: [
          { id: nextId(), type: "saravana-bhavan-showcase" },
          { id: nextId(), type: "saravana-bhavan-menu" },
          { id: nextId(), type: "saravana-bhavan-story" },
          { id: nextId(), type: "saravana-bhavan-delight-frames" },
          { id: nextId(), type: "saravana-bhavan-outlets" },
          { id: nextId(), type: "saravana-bhavan-testimonials" },
          { id: nextId(), type: "saravana-bhavan-partner" },
        ],
      },
      {
        id: nextId(),
        name: "About Us",
        pageTitle: "Our Founder & 44-Year Heritage",
        blocks: [
          { id: nextId(), type: "saravana-bhavan-story" },
          { id: nextId(), type: "saravana-bhavan-delight-frames" },
          { id: nextId(), type: "saravana-bhavan-showcase" },
        ],
      },
      {
        id: nextId(),
        name: "Menu",
        pageTitle: "Piping Hot Authentic Delicacies",
        blocks: [
          { id: nextId(), type: "saravana-bhavan-menu" },
          { id: nextId(), type: "saravana-bhavan-delight-frames" },
        ],
      },
      {
        id: nextId(),
        name: "Delight Frames",
        pageTitle: "Moments, Sizzles & Traditions",
        blocks: [
          { id: nextId(), type: "saravana-bhavan-delight-frames" },
          { id: nextId(), type: "saravana-bhavan-testimonials" },
        ],
      },
      {
        id: nextId(),
        name: "Find Us",
        pageTitle: "Global Branches & Outlets in 24 Countries",
        blocks: [
          { id: nextId(), type: "saravana-bhavan-outlets" },
          { id: nextId(), type: "saravana-bhavan-partner" },
        ],
      },
      {
        id: nextId(),
        name: "Become A Partner",
        pageTitle: "Franchise & Global Expansions",
        blocks: [
          { id: nextId(), type: "saravana-bhavan-partner" },
          { id: nextId(), type: "saravana-bhavan-outlets" },
        ],
      },
    ];
  }

  if (
    initialTemplateId === "rameshwaram-cafe" ||
    (siteName && siteName.toLowerCase().includes("rameshwaram")) ||
    initialBlocks.some((b) => b.type && b.type.startsWith("rameshwaram-"))
  ) {
    return [
      {
        id: nextId(),
        name: "Welcome",
        pageTitle: pageTitle || "A taste of south indian soul!",
        blocks: [
          {
            id: nextId(),
            type: "rameshwaram-hero",
            badgeText: "100% Pure Cow Ghee · Continuous Service 6:30 AM – 1:00 AM",
            eyebrow: "Welcome to",
            title: "The Rameshwaram Cafe",
            tagline: "“A taste of south indian soul!”",
            description: "Bengaluru's celebrated culinary sensation. Piping-hot Thatte Idlis bathed in molten pure cow ghee, crisp buttery dosas with stone-ground podi, and aromatic degree filter kaapi brewed fresh around the clock.",
            orderBtnText: "Order Online Now",
            outletsBtnText: "Find 6 Outlets",
            scrollIndicatorText: "Scroll To Explore",
          },
          { id: nextId(), type: "rameshwaram-tradition" },
          { id: nextId(), type: "rameshwaram-kalam" },
          { id: nextId(), type: "rameshwaram-bridge" },
          { id: nextId(), type: "rameshwaram-founders" },
          { id: nextId(), type: "rameshwaram-menu" },
          { id: nextId(), type: "rameshwaram-outlets" },
          { id: nextId(), type: "rameshwaram-accolades" },
        ],
      },
      {
        id: nextId(),
        name: "Tradition",
        pageTitle: "Tradition on a Plate, Memories in Every Bite",
        blocks: [
          { id: nextId(), type: "rameshwaram-tradition" },
          { id: nextId(), type: "rameshwaram-menu" },
        ],
      },
      {
        id: nextId(),
        name: "Kalam Legacy",
        pageTitle: "Rooted in Rameshwaram, Inspired by Kalam",
        blocks: [
          { id: nextId(), type: "rameshwaram-kalam" },
          { id: nextId(), type: "rameshwaram-bridge" },
        ],
      },
      {
        id: nextId(),
        name: "Menu",
        pageTitle: "Piping Hot Ghee Specials & Kaapi",
        blocks: [
          { id: nextId(), type: "rameshwaram-menu" },
          { id: nextId(), type: "rameshwaram-tradition" },
        ],
      },
      {
        id: nextId(),
        name: "Outlets",
        pageTitle: "Our Outlets & Locations (6:30 AM – 1:00 AM)",
        blocks: [
          { id: nextId(), type: "rameshwaram-outlets" },
          { id: nextId(), type: "rameshwaram-menu" },
        ],
      },
      {
        id: nextId(),
        name: "Founders",
        pageTitle: "Guided by Vision, Grounded in Tradition",
        blocks: [
          { id: nextId(), type: "rameshwaram-founders" },
          { id: nextId(), type: "rameshwaram-accolades" },
        ],
      },
    ];
  }

  if (
    initialTemplateId === "punjab-grill" ||
    (siteName && (siteName.toLowerCase().includes("punjab") || siteName.toLowerCase().includes("indian grill") || siteName.toLowerCase().includes("grill"))) ||
    initialBlocks.some((b) => b.type && b.type.startsWith("punjab-grill"))
  ) {
    const defaultGalleryImages = [
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=75",
    ];
    return [
      {
        id: nextId(),
        name: "Home",
        pageTitle: pageTitle || "The Grand Regal Taste of Frontier & Punjab",
        blocks: [
          { id: nextId(), type: "punjab-grill-about" },
          { id: nextId(), type: "punjab-grill-showcase" },
          { id: nextId(), type: "punjab-grill-menu" },
          { id: nextId(), type: "punjab-grill-accolades" },
          { id: nextId(), type: "gallery", images: defaultGalleryImages.slice(0, 3) },
          { id: nextId(), type: "punjab-grill-outlets" },
          { id: nextId(), type: "punjab-grill-reservation" },
        ],
      },
      {
        id: nextId(),
        name: "Legacy",
        pageTitle: "The Legend of Sher-e-Punjab & Heritage",
        blocks: [
          { id: nextId(), type: "punjab-grill-legacy" },
          { id: nextId(), type: "punjab-grill-about" },
          { id: nextId(), type: "punjab-grill-showcase" },
        ],
      },
      {
        id: nextId(),
        name: "Menu",
        pageTitle: "Signature Royal Dawat Menu",
        blocks: [
          { id: nextId(), type: "punjab-grill-menu" },
        ],
      },
      {
        id: nextId(),
        name: "Outlets",
        pageTitle: "Our Outlets & Locations",
        blocks: [
          { id: nextId(), type: "punjab-grill-outlets" },
          { id: nextId(), type: "punjab-grill-reservation" },
        ],
      },
      {
        id: nextId(),
        name: "Gallery",
        pageTitle: "Royal Dining Ambiance & Gastronomy",
        blocks: [
          { id: nextId(), type: "gallery", images: defaultGalleryImages },
          { id: nextId(), type: "punjab-grill-accolades" },
        ],
      },
      {
        id: nextId(),
        name: "Reserve",
        pageTitle: "Priority Table Reservations",
        blocks: [
          { id: nextId(), type: "punjab-grill-reservation" },
          { id: nextId(), type: "punjab-grill-outlets" },
        ],
      },
    ];
  }

  const cloneBlock = (block) => {
    const cloned = { ...block, id: nextId() };
    if (cloned.items) cloned.items = cloned.items.map((it) => ({ ...it, id: nextId() }));
    if (cloned.rows) cloned.rows = cloned.rows.map((r) => ({ ...r }));
    if (cloned.images) cloned.images = [...cloned.images];
    return cloned;
  };

  const byType = (type) => initialBlocks.filter((b) => b.type === type);
  const textBlocks = byType("text");
  const menuBlocks = byType("menu");
  const hoursBlocks = byType("hours");
  const reservationBlocks = byType("reservation");
  const galleryBlocks = byType("gallery");

  const siteMenuMeta = getSiteSpecificMenuMeta(siteName, pageTitle, menuBlocks[0]?.title);
  // Business-aware welcome/about/reservation/contact copy so a hospital, hotel,
  // studio, etc. template doesn't inherit mismatched restaurant-style placeholder text.
  const contentCopy = getSiteContentCopy(siteMenuMeta.icon);

  const homeBlocks = [
    textBlocks.length
      ? cloneBlock(textBlocks[0])
      : { id: nextId(), type: "text", content: contentCopy.welcome, align: "left" },
  ];

  if (menuBlocks.length) {
    const topItems = menuBlocks[0].items.slice(0, 3).map((it) => ({ ...it, id: nextId() }));
    homeBlocks.push({
      id: nextId(),
      type: "menu",
      title: menuBlocks[0].title && menuBlocks[0].title !== "Popular Dishes" ? menuBlocks[0].title : siteMenuMeta.title,
      itemLabel: menuBlocks[0].itemLabel || siteMenuMeta.itemLabel,
      items: topItems,
    });
  }

  if (galleryBlocks.length) {
    const teaserImages = (galleryBlocks[0].images || []).filter(Boolean).slice(0, 3);
    if (teaserImages.length) {
      homeBlocks.push({ id: nextId(), type: "gallery", images: [...teaserImages] });
    }
  }

  const aboutBlocks = [
    ...contentCopy.aboutParagraphs.map((paragraph) => ({
      id: nextId(),
      type: "text",
      content: paragraph,
      align: "left",
    })),
    galleryBlocks.length ? cloneBlock(galleryBlocks[0]) : { id: nextId(), type: "gallery", images: [null, null, null] },
  ];

  const menuPageBlocks = menuBlocks.length
    ? menuBlocks.map(cloneBlock)
    : [
        {
          id: nextId(),
          type: "menu",
          title: siteMenuMeta.title,
          itemLabel: siteMenuMeta.itemLabel,
          items: [{ id: nextId(), name: siteMenuMeta.defaultName, desc: siteMenuMeta.defaultDesc, price: siteMenuMeta.defaultPrice }],
        },
      ];

  const reservationsBlocks = [
    { id: nextId(), type: "text", content: contentCopy.reservationsIntro, align: "left" },
    reservationBlocks.length ? cloneBlock(reservationBlocks[0]) : { id: nextId(), type: "reservation" },
  ];

  const contactBlocks = [
    { id: nextId(), type: "text", content: contentCopy.contactIntro, align: "left" },
    hoursBlocks.length
      ? cloneBlock(hoursBlocks[0])
      : { id: nextId(), type: "hours", rows: [{ day: "Monday – Friday", time: "9:00 AM – 9:00 PM" }] },
  ];

  // A dedicated Gallery page so the header has another real nav link and every
  // photo isn't crammed into the Home teaser strip.
  const galleryImages = (galleryBlocks[0]?.images || []).filter(Boolean);
  const galleryPageBlocks = [
    { id: nextId(), type: "text", content: contentCopy.galleryIntro, align: "left" },
    {
      id: nextId(),
      type: "gallery",
      images: galleryImages.length ? galleryImages : [null, null, null, null, null, null],
    },
  ];

  // Each page gets its own `pageTitle` (the Hero headline shown on that
  // page) so navigating between pages visibly changes the Hero, not just
  // the blocks underneath it.
  return [
    { id: nextId(), name: "Home", pageTitle: pageTitle || "Home", blocks: homeBlocks },
    { id: nextId(), name: "About", pageTitle: "About", blocks: aboutBlocks },
    { id: nextId(), name: siteMenuMeta.pageName || "Menu", pageTitle: siteMenuMeta.pageName || "Menu", blocks: menuPageBlocks },
    { id: nextId(), name: "Gallery", pageTitle: "Gallery", blocks: galleryPageBlocks },
    { id: nextId(), name: "Reservations", pageTitle: "Reservations", blocks: reservationsBlocks },
    { id: nextId(), name: "Contact", pageTitle: "Contact", blocks: contactBlocks },
  ];
}

export const RANDOM_SITE_BG_COLORS = [
  "#ffffff", // Clean Pure White
  "#0f172a", // Deep Midnight Slate
  "#18181b", // Charcoal Zinc
  "#042f2e", // Deep Teal Forest
  "#1e140d", // Dark Roasted Espresso
  "#0b132b", // Obsidian Navy
  "#1a102f", // Royal Dark Plum
  "#0c1a2e", // Deep Oceanic Sapphire
  "#111827", // Gunmetal Black
  "#1c1917", // Dark Smoked Stone
  "#16202c", // Deep Cyber Dusk
  "#1e293b", // Twilight Slate
  "#132a22", // Deep Emerald Pine
  "#26142c", // Midnight Mulberry
  "#1b1f38", // Deep Indigo Abyss
  "#1e1b4b", // Midnight Violet
  "#2e1065", // Deep Purple Nebula
];

export function getRandomSiteBgColor() {
  const nonWhite = RANDOM_SITE_BG_COLORS.filter((c) => c !== "#ffffff");
  return nonWhite[Math.floor(Math.random() * nonWhite.length)];
}

