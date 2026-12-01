import React, { useState, useEffect } from "react";
import {
  SwagathSiteHeader,
  SwagathHeroBlock,
  SwagathWelcomeBlock,
  SwagathHospitalityBlock,
  SwagathTraditionBlock,
  SwagathOccasionsBlock,
  SwagathMenuBlock,
  SwagathExperienceGalleryBlock,
  SwagathSansaarBlock,
  SwagathFaqBlock,
  SwagathLocationsBlock,
  SwagathSiteFooter,
  SwagathTableBookingModal,
  SWAGATH_ASSETS
} from "./components/SwagathTemplateBlocks.jsx";
import SiteCartDrawer from "./components/SiteCartDrawer.jsx";

/**
 * SwagathClonePage
 * Full-fidelity, standalone, pixel-perfect clone of https://swagath.in/
 * "India's Premier Chain of Private Restaurants"
 */
export default function SwagathClonePage({ onBackToDashboard }) {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedOutlet, setSelectedOutlet] = useState("Defence Colony Market");

  useEffect(() => {
    // Set document title
    document.title = "India's Premier Chain of Private Restaurants | Swagath";

    // Inject Google Fonts for Gilda Display and Hind
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Gilda+Display&family=Hind:wght@400;500;600;700&display=swap";
    document.head.appendChild(link);

    return () => {
      if (link.parentNode) link.parentNode.removeChild(link);
    };
  }, []);

  const openBookingForOutlet = (outletName) => {
    if (outletName) setSelectedOutlet(outletName);
    setIsBookingOpen(true);
  };

  const dummyBlock = (id, type) => ({ id, type });

  return (
    <div className="min-h-screen bg-[#000000] text-white selection:bg-[#8F2925] selection:text-white font-sans antialiased">
      {/* Top Banner Bar for CMS pairing */}
      {onBackToDashboard && (
        <div className="bg-[#8F2925] text-white px-4 py-2 text-xs flex items-center justify-between sticky top-0 z-50 border-b border-black/30 shadow-md">
          <div className="flex items-center gap-2">
            <span className="font-bold tracking-wider uppercase">Swagath Authentic Clone</span>
            <span className="hidden sm:inline text-white/70">| Cloned from swagath.in</span>
          </div>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="bg-black/40 hover:bg-black text-white px-3 py-1 rounded text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            ← Back to CMS Dashboard
          </button>
        </div>
      )}

      {/* Official Sticky Header & Slide-out Drawer */}
      <SwagathSiteHeader
        siteName="Swagath"
        previewMode={true}
        standalone={true}
        onLocateClick={() => {
          const el = document.querySelector("#locations");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }}
        onBookTableClick={() => setIsBookingOpen(true)}
      />

      {/* 1. Hero Section */}
      <SwagathHeroBlock
        block={dummyBlock(1, "swagath-hero")}
        previewMode={true}
        onUpdate={() => {}}
        onScrollClick={() => {
          const el = document.querySelector("#welcome");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }}
      />

      {/* 2. Welcome & Hindi Vertical Calligraphy Pillars + Flowing Food Marquee */}
      <SwagathWelcomeBlock
        block={dummyBlock(2, "swagath-welcome")}
        previewMode={true}
        onUpdate={() => {}}
      />

      {/* 3. Hospitality & Private Dining Section with Animated Rotating S-Badge */}
      <SwagathHospitalityBlock
        block={dummyBlock(3, "swagath-hospitality")}
        previewMode={true}
        onUpdate={() => {}}
        onBookDiningClick={() => setIsBookingOpen(true)}
      />

      {/* 4. Decades of Grand Tradition (Archival Timeline of Jayaram Banan) */}
      <SwagathTraditionBlock
        block={dummyBlock(4, "swagath-tradition")}
        previewMode={true}
        onUpdate={() => {}}
      />

      {/* 5. Special Occasions & Featured Outlets Showcase */}
      <SwagathOccasionsBlock
        block={dummyBlock(5, "swagath-occasions")}
        previewMode={true}
        onUpdate={() => {}}
        onLocateClick={() => {
          const el = document.querySelector("#locations");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }}
      />

      {/* 6. Comprehensive Menu with Real Prices, Filters & Cart Integration */}
      <SwagathMenuBlock
        block={dummyBlock(6, "swagath-menu")}
        previewMode={true}
        onUpdate={() => {}}
      />

      {/* 7. Elegant Dining Experience Gallery with 13 Photos & Lightbox */}
      <SwagathExperienceGalleryBlock
        block={dummyBlock(7, "swagath-experience")}
        previewMode={true}
        onUpdate={() => {}}
      />

      {/* 8. Swagath Sansaar (Blog Articles, Behind the Kitchen Stories) */}
      <SwagathSansaarBlock
        block={dummyBlock(8, "swagath-sansaar")}
        previewMode={true}
        onUpdate={() => {}}
      />

      {/* 9. Frequently Asked Questions Accordion */}
      <SwagathFaqBlock
        block={dummyBlock(9, "swagath-faq")}
        previewMode={true}
        onUpdate={() => {}}
      />

      {/* 10. Multi-State Restaurant Locator (Delhi, Haryana, Punjab, UP, Chandigarh) */}
      <SwagathLocationsBlock
        block={dummyBlock(10, "swagath-locations")}
        previewMode={true}
        onUpdate={() => {}}
        onBookTableClick={openBookingForOutlet}
      />

      {/* 11. Official Footer */}
      <SwagathSiteFooter siteName="Swagath" />

      {/* Interactive Table Booking Modal */}
      <SwagathTableBookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        initialOutlet={selectedOutlet}
      />

      {/* Slide-out Cart Drawer */}
      <SiteCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        siteName="Swagath Restaurant"
      />
    </div>
  );
}
