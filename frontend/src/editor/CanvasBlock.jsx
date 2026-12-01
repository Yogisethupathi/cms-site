import { useContext, useState } from "react";
import { PromptContext, BlockToolbar, toEmbeddable } from "./editorPresetsData.jsx";
import {
  HospitalDoctorsBlock, CafeMenuBoardBlock, HotelSuitesBlock, SaasCloudBlock,
  PunjabGrillShowcaseBlock, PunjabGrillMenuBoardBlock, PunjabGrillAccoladesBlock,
  PunjabGrillOutletsBlock, PunjabGrillReservationBlock, PunjabGrillAboutBlock,
  PunjabGrillLegacyStoryBlock, SaravanaBhavanShowcaseBlock, SaravanaBhavanMenuBoardBlock,
  SaravanaBhavanStoryBlock, SaravanaBhavanOutletsBlock, SaravanaBhavanDelightFramesBlock,
  SaravanaBhavanPartnerBlock, SaravanaBhavanTestimonialsBlock, RameshwaramHeroBlock,
  RameshwaramTraditionBlock, RameshwaramKalamBlock, RameshwaramBridgeBlock,
  RameshwaramFoundersBlock, RameshwaramMenuBoardBlock, RameshwaramOutletsBlock,
  RameshwaramAccoladesBlock
} from "../components/SiteTemplateBlocks.jsx";
import {
  TheobromaHeroCarouselBlock, TheobromaProductsBlock, TheobromaPromosBlock,
  TheobromaRangeBlock, TheobromaLoyaltyBlock, TheobromaTestimonialsBlock
} from "../components/TheobromaTemplateBlocks.jsx";
import {
  DaryaganjHeroAboutBlock, DaryaganjFounderBlock, DaryaganjIconicDishesBlock,
  DaryaganjMenuConceptBlock, DaryaganjRatingsBlock, DaryaganjStudioBlock,
  DaryaganjAwardsBlock, DaryaganjSensesBlock
} from "../components/DaryaganjTemplateBlocks.jsx";
import {
  SaffronHeroBlock, SaffronIntroBlock, SaffronChairmanBlock,
  SaffronDelicacyBlock, SaffronDiscoverBannerBlock, SaffronNewsBlock,
  SaffronFavouritesBlock, SaffronFranchiseBlock, SaffronGalleryBlock,
  SaffronTestimonialsBlock, SaffronInstagramBlock
} from "../components/SaffronTemplateBlocks.jsx";
import {
  GeethamHeroBlock, GeethamAboutBlock, GeethamMenuBlock,
  GeethamSpecialsBlock, GeethamCorporateTrustBlock,
  GeethamTestimonialsBlock, GeethamLocationsBlock
} from "../components/GeethamVegTemplateBlocks.jsx";
import {
  SwagathHeroBlock, SwagathWelcomeBlock, SwagathHospitalityBlock,
  SwagathTraditionBlock, SwagathOccasionsBlock, SwagathMenuBlock,
  SwagathExperienceGalleryBlock, SwagathSansaarBlock, SwagathFaqBlock,
  SwagathLocationsBlock
} from "../components/SwagathTemplateBlocks.jsx";
import MapBlock from "../components/MapBlock.jsx";
import {
  AtelierHeroBlock, AtelierIntroBlock, AtelierFeatureBlock,
  AtelierGalleryBlock, AtelierMailingBlock, AtelierGroupBlock,
  AtelierAboutBlock, AtelierDepartmentsBlock, AtelierBenefitsBlock,
  AtelierGiftCardBlock
} from "../components/AtelierDiningTemplateBlocks.jsx";
import {
  DentalHeroBlock, DentalIntroBlock, DentalServicesBlock,
  DentalCredentialsBlock, DentalWhyBlock, DentalStatsBlock,
  DentalPricingBlock, DentalTeamBlock, DentalReviewsBlock,
  DentalCtaBlock, DentalMapBlock
} from "../components/DentalTemplateBlocks.jsx";
import {
  CareHeroBlock, CareStatsBlock, CareSpecialtiesBlock,
  CareDoctorsBlock, CarePackagesBlock, CareEmergencyBlock,
  CareTestimonialsBlock, CareNewsBlock, CareLocationsBlock,
  CareBookingBlock
} from "../components/CareSpringHospitalBlocks.jsx";
import {
  GrandHeroBlock, GrandOffersBlock, GrandShowcaseBlock,
  GrandCategoriesBlock, GrandRestaurantsBlock, GrandDestinationsBlock,
  GrandExperiencesBlock, GrandWellnessBlock
} from "../components/GrandHotelTemplateBlocks.jsx";
import {
  BayleafHeroBlock, BayleafFeaturesBlock, BayleafOutletsBlock,
  BayleafProductsBlock, BayleafStoryGridBlock, BayleafReservationBlock,
  BayleafAboutBlock, BayleafBrandBlock, BayleafPressBlock,
  BayleafMenuBlock, BayleafContactBlock
} from "../components/BayleafCafeTemplateBlocks.jsx";
import {
  OpenhouseHeroBlock, OpenhouseInfoBlock, OpenhouseStoryBlock,
  OpenhouseCategoriesBlock, OpenhouseBlogBlock, OpenhouseReservationBlock,
  OpenhouseAboutBlock, OpenhouseChefBlock, OpenhouseBookingBlock,
  OpenhouseGalleryBlock, OpenhouseLocationBlock
} from "../components/OpenhouseCafeTemplateBlocks.jsx";
import {
  BigCupHeroBlock, BigCupCatalogBlock, BigCupBestsellersBlock,
  BigCupLocationBlock
} from "../components/BigCupTemplateBlocks.jsx";
import {
  ZamZamHeroBlock, ZamZamProductsBlock, ZamZamCollectionsBlock,
  ZamZamAboutBlock, ZamZamPromosBlock
} from "../components/ZamZamTemplateBlocks.jsx";
import {
  FinderHeroBlock, FinderCategoriesBlock, FinderListingsBlock,
  FinderHowBlock, FinderReviewsBlock
} from "../components/GymFinderTemplateBlocks.jsx";
import {
  GymHeroBlock, GymBenefitsBlock, GymAboutBlock,
  GymProgramsBlock, GymPlansBlock, GymCtaBlock
} from "../components/GymTemplateBlocks.jsx";
import {
  MartHeroBlock, MartCardsBlock, MartRowsBlock
} from "../components/MartElectronicsTemplateBlocks.jsx";
import {
  ElectroStoreHeroBlock, ElectroStoreOffersBlock, ElectroStoreDealsBlock,
  ElectroStoreCategoriesBlock, ElectroStoreBannersBlock,
  ElectroStoreCatalogBlock, ElectroStoreSupportBlock
} from "../components/ElectroStoreTemplateBlocks.jsx";
import {
  SweetsHeroBlock, SweetsProductsBlock, SweetsCollectionsBlock,
  SweetsAboutBlock, SweetsBannersBlock
} from "../components/SweetsShopTemplateBlocks.jsx";
import {
  CakeStudioHeroBlock, CakeStudioCategoriesBlock, CakeStudioProductsBlock,
  CakeStudioBestsellersBlock, CakeStudioTrustBlock, CakeStudioPromoBlock,
  CakeStudioReelsBlock
} from "../components/CakeStudioTemplateBlocks.jsx";
import {
  PrincessHeroBlock, PrincessTreatDelightsBlock, PrincessCategoriesBlock,
  PrincessWorldBlock, PrincessTrendingBlock, PrincessStrikingStylesBlock,
  PrincessRareTimelessBlock, PrincessRealBridesBlock, PrincessAssuranceBlock,
  PrincessAtelierFilmBlock, PrincessSanctuarySpotlightBlock,
  PrincessMilestonesBlock, PrincessFlashSaleBlock, PrincessFaqBlock,
  PrincessVipNewsletterBlock
} from "../components/PrincessTemplateBlocks.jsx";
import {
  TajHeroBlock, TajSignatureRestaurantsBlock, TajCuratedExperiencesBlock,
  TajMasterChefsBlock, TajEpicureMembershipBlock, TajDiningFaqBlock
} from "../components/TajDiningTemplateBlocks.jsx";
import BakeryAboutGlass from "../components/BakeryAboutGlass.jsx";
import SiteFormBlock from "../components/SiteFormBlock.jsx";
import SiteCartBlock from "../components/SiteCartBlock.jsx";
import GenericMenuBlock from "../components/GenericMenuBlock.jsx";
import ToolkitText from "../components/ToolkitText.jsx";
import { renderStickerOrIcon } from "../stickersAndIcons.jsx";
import {
  Link2, Pencil, Trash2, Image as ImageIcon, Code2, Triangle,
  X, Clock, CalendarCheck, Images, Plus, ChevronsUpDown, List,
  GalleryHorizontal, Users, Frame, Youtube, Calendar, ChevronLeft,
  ChevronRight, Instagram, Facebook, Twitter, Linkedin, AlignLeft,
  AlignCenter, AlignRight, Move, RotateCcw, Video, Menu, MessageCircle
} from "lucide-react";

// Purely visual reservation form — inputs work locally, but nothing is
// sent anywhere. Clicking the button just shows an inline confirmation.
export function ReservationForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="max-w-md bg-green-50 border border-green-200 rounded-xl p-6 text-green-800 text-sm animate-in fade-in duration-150">
        Thanks! Your table request has been noted — we'll confirm by email.
        <button onClick={() => setSent(false)} className="block mt-2 text-green-700 underline text-xs font-medium">
          Make another request
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
      className="max-w-md grid grid-cols-2 gap-3"
    >
      <input placeholder="Name" className="col-span-2 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" />
      <input type="date" className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 text-gray-600" />
      <input type="time" className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 text-gray-600" />
      <select defaultValue="2" className="col-span-2 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 text-gray-600">
        {[1, 2, 3, 4, 5, 6, "7+"].map((n) => (
          <option key={n} value={n}>{n} guest{n === 1 ? "" : "s"}</option>
        ))}
      </select>
      <button type="submit" className="col-span-2 mt-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-xs transition-colors">
        Request a table
      </button>
    </form>
  );
}


// One inserted content block on the canvas
export default function CanvasBlock({
  block,
  onDelete,
  onUpdate,
  onBrowseImage,
  pageBlocks,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  isFirst,
  isLast,
  themeTextColor = "#000000",
  previewMode = false,
  siteId = null,
  onOpenSectionBg = null,
  siteBgColor = "",
  heroData = null,
  cartBgColor = "",
  cartTextColor = "",
}) {
  const requestPrompt = useContext(PromptContext);
  const toolbarProps = {
    onDelete,
    onMoveUp,
    onMoveDown,
    onDuplicate,
    isFirst,
    isLast,
    blockType: block.type,
    block,
    onUpdate,
    onOpenSectionBg,
  };

  // ── STICKER & DUOTONE ICON BLOCK ──
  if (block.type === "sticker" || block.type === "icon") {
    const size = block.size || "md";
    const sizeMap = {
      sm: { w: 76, h: 76 },
      md: { w: 128, h: 128 },
      lg: { w: 180, h: 180 },
      xl: { w: 240, h: 240 },
    };
    const currentSize = sizeMap[size] || sizeMap.md;
    const align = block.align || "center";
    let alignClass = "justify-center";
    if (align === "left") alignClass = "justify-start";
    else if (align === "right") alignClass = "justify-end";

    const tilt = block.tilt ?? -3;
    const isPeeledSticker = block.subType && block.subType.startsWith("sticker-");

    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {/* Floating Sticker Customization Controls */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 right-14 z-20 flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-xl shadow-md border border-slate-200">
          {/* Size buttons */}
          <div className="flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg text-[10px] font-bold text-slate-600">
            {["sm", "md", "lg", "xl"].map((s) => (
              <button
                key={s}
                onClick={() => onUpdate((b) => ({ ...b, size: s }))}
                className={`px-1.5 py-0.5 rounded transition-colors ${size === s ? "bg-white text-blue-600 shadow-2xs font-black" : "hover:text-slate-900"}`}
                title={`Size ${s.toUpperCase()}`}
              >
                {s.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="w-px h-3.5 bg-slate-200" />

          {/* Alignment */}
          <div className="flex items-center gap-0.5 text-slate-500">
            <button
              onClick={() => onUpdate((b) => ({ ...b, align: "left" }))}
              className={`p-1 rounded hover:bg-slate-100 ${align === "left" ? "text-blue-600 bg-slate-100" : ""}`}
              title="Align Left"
            >
              <AlignLeft className="w-3 h-3" />
            </button>
            <button
              onClick={() => onUpdate((b) => ({ ...b, align: "center" }))}
              className={`p-1 rounded hover:bg-slate-100 ${align === "center" ? "text-blue-600 bg-slate-100" : ""}`}
              title="Align Center"
            >
              <AlignCenter className="w-3 h-3" />
            </button>
            <button
              onClick={() => onUpdate((b) => ({ ...b, align: "right" }))}
              className={`p-1 rounded hover:bg-slate-100 ${align === "right" ? "text-blue-600 bg-slate-100" : ""}`}
              title="Align Right"
            >
              <AlignRight className="w-3 h-3" />
            </button>
          </div>

          <div className="w-px h-3.5 bg-slate-200" />

          {/* Playful Tilt angle */}
          <button
            onClick={() => onUpdate((b) => ({ ...b, tilt: ((b.tilt ?? -3) + 6 > 12 ? -12 : (b.tilt ?? -3) + 6) }))}
            className="text-[10px] font-bold text-slate-600 hover:text-blue-600 px-1.5 py-0.5 rounded bg-slate-100 hover:bg-blue-50 flex items-center gap-1"
            title="Tilt sticker angle"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>{tilt}°</span>
          </button>

          <div className="w-px h-3.5 bg-slate-200" />

          {/* Layer Z-Index Control */}
          <div className="flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-bold text-slate-600">
            <span className="text-[9px] text-slate-400">Z</span>
            <button
              onClick={() => onUpdate((b) => ({ ...b, zIndex: Math.max(1, (b.zIndex || 20) - 5) }))}
              className="hover:text-blue-600 px-0.5"
              title="Decrease layer z-index"
            >
              -
            </button>
            <span className="font-mono text-teal-600">{block.zIndex || 20}</span>
            <button
              onClick={() => onUpdate((b) => ({ ...b, zIndex: Math.min(99, (b.zIndex || 20) + 5) }))}
              className="hover:text-blue-600 px-0.5"
              title="Increase layer z-index"
            >
              +
            </button>
          </div>

          <div className="w-px h-3.5 bg-slate-200" />

          {/* Switch to Floating Anywhere (Canva Style) */}
          <button
            onClick={() =>
              onUpdate((b) => ({
                ...b,
                mode: "floating",
                position: b.position || { x: 380, y: 220 },
                zIndex: b.zIndex || 35,
              }))
            }
            className="px-2 py-0.5 rounded-md bg-teal-50 hover:bg-teal-100 text-teal-700 text-[10px] font-bold flex items-center gap-1 transition-colors"
            title="Switch to Canva-style free floating placement anywhere on page"
          >
            <Move className="w-2.5 h-2.5" />
            <span>Float Anywhere</span>
          </button>
        </div>

        {/* The Sticker / Icon Viewport */}
        <div className={`w-full flex items-center ${alignClass}`}>
          <div
            style={{
              width: `${currentSize.w}px`,
              height: `${currentSize.h}px`,
              transform: `rotate(${tilt}deg)`,
              transition: "transform 0.15s ease-out, width 0.15s ease-out, height 0.15s ease-out",
            }}
            className="relative cursor-pointer group/sticker hover:scale-105"
          >
            {renderStickerOrIcon(block, {
              fill: block.fill,
              accent: block.accent,
              stroke: block.stroke,
              companyName: block.companyName,
              slogan: block.slogan,
              estYear: block.estYear,
              subText: block.subText,
              src: block.src,
            })}

            {/* In-place edit trigger for peeled stickers */}
            {isPeeledSticker && (
              <button
                onClick={async (e) => {
                  e.stopPropagation();
                  const nextName = await requestPrompt("Edit Sticker Title / Name", block.companyName || "COMPANY NAME");
                  if (nextName !== null) {
                    const nextSlogan = await requestPrompt("Edit Sticker Slogan / Tagline", block.slogan || "YOUR SLOGAN GOES HERE");
                    const nextYear = await requestPrompt("Edit Sticker Badge / Year", block.estYear || "EST. 2026");
                    onUpdate((b) => ({
                      ...b,
                      companyName: nextName.trim() || b.companyName,
                      slogan: nextSlogan !== null ? nextSlogan.trim() : b.slogan,
                      estYear: nextYear !== null ? nextYear.trim() : b.estYear,
                    }));
                  }
                }}
                className="opacity-0 group-hover/sticker:opacity-100 absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-[9px] font-semibold px-2.5 py-0.5 rounded-full shadow-lg transition-all whitespace-nowrap hover:bg-slate-900 flex items-center gap-1"
              >
                <Pencil className="w-2.5 h-2.5" />
                <span>Edit Text</span>
              </button>
            )}
          </div>
        </div>

        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "hospital-doctors") {
    return (
      <div className="relative group">
        <HospitalDoctorsBlock block={block} onUpdate={onUpdate} previewMode={false} />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "cafe-menu") {
    return (
      <div className="relative group">
        <CafeMenuBoardBlock block={block} onUpdate={onUpdate} previewMode={false} siteId={siteId || cartSiteId || "cafe"} />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "hotel-suites") {
    return (
      <div className="relative group">
        <HotelSuitesBlock block={block} onUpdate={onUpdate} previewMode={false} />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "saas-cloud") {
    return (
      <div className="relative group">
        <SaasCloudBlock block={block} onUpdate={onUpdate} previewMode={false} />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "punjab-grill-about") {
    return (
      <div className="relative group">
        <PunjabGrillAboutBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "punjab-grill-showcase") {
    return (
      <div className="relative group">
        <PunjabGrillShowcaseBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "punjab-grill-menu") {
    return (
      <div className="relative group">
        <PunjabGrillMenuBoardBlock block={block} onUpdate={onUpdate} previewMode={previewMode} siteId={siteId || cartSiteId || "punjab-grill"} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "punjab-grill-accolades") {
    return (
      <div className="relative group">
        <PunjabGrillAccoladesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "punjab-grill-outlets") {
    return (
      <div className="relative group">
        <PunjabGrillOutletsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "punjab-grill-reservation") {
    return (
      <div className="relative group">
        <PunjabGrillReservationBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "punjab-grill-legacy") {
    return (
      <div className="relative group">
        <PunjabGrillLegacyStoryBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saravana-bhavan-showcase") {
    return (
      <div className="relative group">
        <SaravanaBhavanShowcaseBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saravana-bhavan-menu") {
    return (
      <div className="relative group">
        <SaravanaBhavanMenuBoardBlock block={block} onUpdate={onUpdate} previewMode={previewMode} siteId={siteId || "saravana-bhavan"} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "cart") {
    return (
      <div className="relative group">
        <SiteCartBlock
          block={block}
          onUpdate={onUpdate}
          previewMode={previewMode}
          siteId={siteId || cartSiteId || "rameshwaram-cafe"}
          cartBgColor={cartBgColor}
          cartTextColor={cartTextColor}
          onOpenMenu={() => {
            const menuEl =
              document.getElementById("rameshwaram-menu-section") ||
              document.getElementById("saravana-menu-section") ||
              document.getElementById("punjab-grill-menu-section");
            if (menuEl) {
              menuEl.scrollIntoView({ behavior: "smooth" });
            }
          }}
          onOpenCartDrawer={() => {
            if (typeof window !== "undefined") {
              window.dispatchEvent(
                new CustomEvent("open_site_cart_drawer", { detail: { siteId: siteId || cartSiteId || "rameshwaram-cafe" } })
              );
            }
          }}
        />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saravana-bhavan-story") {
    return (
      <div className="relative group">
        <SaravanaBhavanStoryBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saravana-bhavan-delight-frames") {
    return (
      <div className="relative group">
        <SaravanaBhavanDelightFramesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saravana-bhavan-outlets") {
    return (
      <div className="relative group">
        <SaravanaBhavanOutletsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saravana-bhavan-testimonials") {
    return (
      <div className="relative group">
        <SaravanaBhavanTestimonialsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saravana-bhavan-partner") {
    return (
      <div className="relative group">
        <SaravanaBhavanPartnerBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "rameshwaram-hero") {
    return (
      <div className="relative group">
        <RameshwaramHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "rameshwaram-tradition") {
    return (
      <div className="relative group">
        <RameshwaramTraditionBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "rameshwaram-kalam") {
    return (
      <div className="relative group">
        <RameshwaramKalamBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "rameshwaram-bridge") {
    return (
      <div className="relative group">
        <RameshwaramBridgeBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "rameshwaram-founders") {
    return (
      <div className="relative group">
        <RameshwaramFoundersBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "rameshwaram-menu") {
    return (
      <div className="relative group">
        <RameshwaramMenuBoardBlock
          block={block}
          onUpdate={onUpdate}
          previewMode={previewMode}
          siteId={siteId || cartSiteId || "rameshwaram-cafe"}
        />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "rameshwaram-outlets") {
    return (
      <div className="relative group">
        <RameshwaramOutletsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "rameshwaram-accolades") {
    return (
      <div className="relative group">
        <RameshwaramAccoladesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "menu") {
    return (
      <div className="relative group">
        <GenericMenuBlock
          block={block}
          onUpdate={onUpdate}
          previewMode={previewMode}
          siteId={siteId}
        />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "theobroma-hero") {
    return (
      <div className="relative group">
        <TheobromaHeroCarouselBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "theobroma-products") {
    return (
      <div className="relative group">
        <TheobromaProductsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "theobroma-promos") {
    return (
      <div className="relative group">
        <TheobromaPromosBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "theobroma-range") {
    return (
      <div className="relative group">
        <TheobromaRangeBlock block={block} onUpdate={onUpdate} previewMode={previewMode} siteId={siteId || "theobroma"} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "theobroma-loyalty") {
    return (
      <div className="relative group">
        <TheobromaLoyaltyBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "theobroma-testimonials") {
    return (
      <div className="relative group">
        <TheobromaTestimonialsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "daryaganj-hero-about") {
    return (
      <div className="relative group">
        <DaryaganjHeroAboutBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "daryaganj-founder") {
    return (
      <div className="relative group">
        <DaryaganjFounderBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "daryaganj-iconic-dishes") {
    return (
      <div className="relative group">
        <DaryaganjIconicDishesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "daryaganj-menu-concept") {
    return (
      <div className="relative group">
        <DaryaganjMenuConceptBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "daryaganj-ratings") {
    return (
      <div className="relative group">
        <DaryaganjRatingsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "daryaganj-studio") {
    return (
      <div className="relative group">
        <DaryaganjStudioBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "daryaganj-awards") {
    return (
      <div className="relative group">
        <DaryaganjAwardsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "daryaganj-senses") {
    return (
      <div className="relative group">
        <DaryaganjSensesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  /* ── Saffron Restaurant Clone Blocks ── */
  if (block.type === "saffron-hero") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SaffronHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saffron-intro") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SaffronIntroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saffron-chairman") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SaffronChairmanBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saffron-delicacy") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SaffronDelicacyBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saffron-discover") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SaffronDiscoverBannerBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saffron-news") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SaffronNewsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saffron-favourites") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SaffronFavouritesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saffron-franchise") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SaffronFranchiseBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saffron-gallery") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SaffronGalleryBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saffron-testimonials") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SaffronTestimonialsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "saffron-instagram") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SaffronInstagramBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  /* ── Swagath Restaurant Clone Blocks ── */
  if (block.type === "swagath-hero") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SwagathHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "swagath-welcome") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SwagathWelcomeBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "swagath-hospitality") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SwagathHospitalityBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "swagath-tradition") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SwagathTraditionBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "swagath-occasions") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SwagathOccasionsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "swagath-menu") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SwagathMenuBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "swagath-experience") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SwagathExperienceGalleryBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "swagath-sansaar") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SwagathSansaarBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "swagath-faq") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SwagathFaqBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "swagath-locations") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <SwagathLocationsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  /* ── Princess Luxury Indian Bridal Jewellery Clone Blocks ── */
  if (block.type === "princess-hero") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-treat-delights") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessTreatDelightsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-categories") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessCategoriesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-world") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessWorldBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-trending") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessTrendingBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-striking-styles") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessStrikingStylesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-rare-timeless") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessRareTimelessBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-real-brides") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessRealBridesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-assurance") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessAssuranceBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-atelier-film") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessAtelierFilmBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-sanctuary-spotlight") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessSanctuarySpotlightBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-milestones") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessMilestonesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-flash-sale") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessFlashSaleBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-faq") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessFaqBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "princess-newsletter") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <PrincessVipNewsletterBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  /* ── Taj Hotels Fine Dining Clone Blocks ── */
  if (block.type === "taj-hero") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <TajHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "taj-restaurants") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <TajSignatureRestaurantsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "taj-experiences") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <TajCuratedExperiencesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "taj-chefs") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <TajMasterChefsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "taj-epicure") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <TajEpicureMembershipBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "taj-faq") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <TajDiningFaqBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  /* ── Geetham Veg Dedicated Authentic Clone Blocks ── */
  if (block.type === "geetham-hero") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <GeethamHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "geetham-about") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <GeethamAboutBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "geetham-menu") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <GeethamMenuBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "geetham-specials") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <GeethamSpecialsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "geetham-corporate-trust") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <GeethamCorporateTrustBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "geetham-testimonials") {
    return (
      <div className="relative group overflow-x-hidden w-full max-w-full">
        <GeethamTestimonialsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "geetham-locations") {
    return (
      <div className="relative group overflow-visible w-full max-w-full">
        <GeethamLocationsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bakery-about") {
    return (
      <div className="relative group">
        <BakeryAboutGlass block={block} onUpdate={onUpdate} previewMode={previewMode} backdropImage={block.backdropImage} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

    if (block.type === "cakestudio-bestsellers") {
    return (
      <div className="relative group">
        <CakeStudioBestsellersBlock block={block} onUpdate={onUpdate} previewMode={previewMode} siteId={siteId || "cake-studio"} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "cakestudio-trust") {
    return (
      <div className="relative group">
        <CakeStudioTrustBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "cakestudio-promo") {
    return (
      <div className="relative group">
        <CakeStudioPromoBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "cakestudio-reels") {
    return (
      <div className="relative group">
        <CakeStudioReelsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "sweets-hero") {
    return (
      <div className="relative group">
        <SweetsHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "sweets-products") {
    return (
      <div className="relative group">
        <SweetsProductsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} siteId={siteId || "sweets-shop"} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "sweets-collections") {
    return (
      <div className="relative group">
        <SweetsCollectionsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "sweets-about") {
    return (
      <div className="relative group">
        <SweetsAboutBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "sweets-banners") {
    return (
      <div className="relative group">
        <SweetsBannersBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "finder-hero") {
    return (
      <div className="relative group">
        <FinderHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "finder-categories") {
    return (
      <div className="relative group">
        <FinderCategoriesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "finder-listings") {
    return (
      <div className="relative group">
        <FinderListingsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "finder-how") {
    return (
      <div className="relative group">
        <FinderHowBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "finder-reviews") {
    return (
      <div className="relative group">
        <FinderReviewsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "gym-hero") {
    return (
      <div className="relative group">
        <GymHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "gym-benefits") {
    return (
      <div className="relative group">
        <GymBenefitsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "gym-about") {
    return (
      <div className="relative group">
        <GymAboutBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "gym-programs") {
    return (
      <div className="relative group">
        <GymProgramsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "gym-plans") {
    return (
      <div className="relative group">
        <GymPlansBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "gym-cta") {
    return (
      <div className="relative group">
        <GymCtaBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "mart-hero") {
    return (
      <div className="relative group">
        <MartHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "mart-cards") {
    return (
      <div className="relative group">
        <MartCardsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "mart-rows") {
    return (
      <div className="relative group">
        <MartRowsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} siteId={siteId || "mart-electronics"} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "electro-hero") {
    return (
      <div className="relative group">
        <ElectroStoreHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "electro-offers") {
    return (
      <div className="relative group">
        <ElectroStoreOffersBlock block={block} onUpdate={onUpdate} previewMode={previewMode} siteId={siteId || "electro-store"} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "electro-deals") {
    return (
      <div className="relative group">
        <ElectroStoreDealsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} siteId={siteId || "electro-store"} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "electro-categories") {
    return (
      <div className="relative group">
        <ElectroStoreCategoriesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "electro-banners") {
    return (
      <div className="relative group">
        <ElectroStoreBannersBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "electro-catalog") {
    return (
      <div className="relative group">
        <ElectroStoreCatalogBlock block={block} onUpdate={onUpdate} previewMode={previewMode} siteId={siteId || "electro-store"} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "electro-support") {
    return (
      <div className="relative group">
        <ElectroStoreSupportBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "zamzam-hero") {
    return (
      <div className="relative group">
        <ZamZamHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "zamzam-products") {
    return (
      <div className="relative group">
        <ZamZamProductsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} siteId={siteId || "zam-zam-sweets"} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "zamzam-collections") {
    return (
      <div className="relative group">
        <ZamZamCollectionsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "zamzam-about") {
    return (
      <div className="relative group">
        <ZamZamAboutBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "zamzam-banners") {
    return (
      <div className="relative group">
        <ZamZamPromosBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bigcup-hero") {
    return (
      <div className="relative group">
        <BigCupHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bigcup-catalog") {
    return (
      <div className="relative group">
        <BigCupCatalogBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bigcup-bestsellers") {
    return (
      <div className="relative group">
        <BigCupBestsellersBlock block={block} onUpdate={onUpdate} previewMode={previewMode} siteId={siteId || "big-cup-cafe"} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bigcup-location") {
    return (
      <div className="relative group">
        <BigCupLocationBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "atelier-hero") {
    return (
      <div className="relative group">
        <AtelierHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "atelier-intro") {
    return (
      <div className="relative group">
        <AtelierIntroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "atelier-feature") {
    return (
      <div className="relative group">
        <AtelierFeatureBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "atelier-gallery") {
    return (
      <div className="relative group">
        <AtelierGalleryBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "atelier-mailing") {
    return (
      <div className="relative group">
        <AtelierMailingBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "atelier-group") {
    return (
      <div className="relative group">
        <AtelierGroupBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "atelier-about") {
    return (
      <div className="relative group">
        <AtelierAboutBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "atelier-departments") {
    return (
      <div className="relative group">
        <AtelierDepartmentsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "atelier-benefits") {
    return (
      <div className="relative group">
        <AtelierBenefitsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "atelier-giftcard") {
    return (
      <div className="relative group">
        <AtelierGiftCardBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "grand-hero") {
    return (
      <div className="relative group">
        <GrandHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "grand-offers") {
    return (
      <div className="relative group">
        <GrandOffersBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "grand-showcase") {
    return (
      <div className="relative group">
        <GrandShowcaseBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "grand-categories") {
    return (
      <div className="relative group">
        <GrandCategoriesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "grand-restaurants") {
    return (
      <div className="relative group">
        <GrandRestaurantsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "grand-destinations") {
    return (
      <div className="relative group">
        <GrandDestinationsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "grand-experiences") {
    return (
      <div className="relative group">
        <GrandExperiencesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "grand-wellness") {
    return (
      <div className="relative group">
        <GrandWellnessBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "dn-hero") {
    return (
      <div className="relative group">
        <DentalHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "dn-intro") {
    return (
      <div className="relative group">
        <DentalIntroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "dn-services") {
    return (
      <div className="relative group">
        <DentalServicesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "dn-credentials") {
    return (
      <div className="relative group">
        <DentalCredentialsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "dn-why") {
    return (
      <div className="relative group">
        <DentalWhyBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "dn-stats") {
    return (
      <div className="relative group">
        <DentalStatsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "dn-pricing") {
    return (
      <div className="relative group">
        <DentalPricingBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "dn-team") {
    return (
      <div className="relative group">
        <DentalTeamBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "dn-reviews") {
    return (
      <div className="relative group">
        <DentalReviewsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "dn-cta") {
    return (
      <div className="relative group">
        <DentalCtaBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "dn-map") {
    return (
      <div className="relative group">
        <DentalMapBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "care-hero") {
    return (
      <div className="relative group">
        <CareHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "care-stats") {
    return (
      <div className="relative group">
        <CareStatsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "care-specialties") {
    return (
      <div className="relative group">
        <CareSpecialtiesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "care-doctors") {
    return (
      <div className="relative group">
        <CareDoctorsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "care-packages") {
    return (
      <div className="relative group">
        <CarePackagesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "care-emergency") {
    return (
      <div className="relative group">
        <CareEmergencyBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "care-testimonials") {
    return (
      <div className="relative group">
        <CareTestimonialsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "care-news") {
    return (
      <div className="relative group">
        <CareNewsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "care-locations") {
    return (
      <div className="relative group">
        <CareLocationsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "care-booking") {
    return (
      <div className="relative group">
        <CareBookingBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bayleaf-hero") {
    return (
      <div className="relative group">
        <BayleafHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bayleaf-features") {
    return (
      <div className="relative group">
        <BayleafFeaturesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bayleaf-outlets") {
    return (
      <div className="relative group">
        <BayleafOutletsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bayleaf-products") {
    return (
      <div className="relative group">
        <BayleafProductsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bayleaf-story") {
    return (
      <div className="relative group">
        <BayleafStoryGridBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bayleaf-reservation") {
    return (
      <div className="relative group">
        <BayleafReservationBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bayleaf-about") {
    return (
      <div className="relative group">
        <BayleafAboutBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bayleaf-brand") {
    return (
      <div className="relative group">
        <BayleafBrandBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bayleaf-press") {
    return (
      <div className="relative group">
        <BayleafPressBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bayleaf-menu") {
    return (
      <div className="relative group">
        <BayleafMenuBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "bayleaf-contact") {
    return (
      <div className="relative group">
        <BayleafContactBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "openhouse-hero") {
    return (
      <div className="relative group">
        <OpenhouseHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "openhouse-info") {
    return (
      <div className="relative group">
        <OpenhouseInfoBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "openhouse-story") {
    return (
      <div className="relative group">
        <OpenhouseStoryBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "openhouse-categories") {
    return (
      <div className="relative group">
        <OpenhouseCategoriesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "openhouse-blog") {
    return (
      <div className="relative group">
        <OpenhouseBlogBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "openhouse-reservation") {
    return (
      <div className="relative group">
        <OpenhouseReservationBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "openhouse-about") {
    return (
      <div className="relative group">
        <OpenhouseAboutBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "openhouse-chef") {
    return (
      <div className="relative group">
        <OpenhouseChefBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "openhouse-booking") {
    return (
      <div className="relative group">
        <OpenhouseBookingBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "openhouse-gallery") {
    return (
      <div className="relative group">
        <OpenhouseGalleryBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "openhouse-location") {
    return (
      <div className="relative group">
        <OpenhouseLocationBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "cakestudio-hero") {
    return (
      <div className="relative group">
        <CakeStudioHeroBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "cakestudio-categories") {
    return (
      <div className="relative group">
        <CakeStudioCategoriesBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "cakestudio-products") {
    return (
      <div className="relative group">
        <CakeStudioProductsBlock block={block} onUpdate={onUpdate} previewMode={previewMode} siteId={siteId || "cake-studio"} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "map") {
    return (
      <div className="relative group">
        <MapBlock block={block} onUpdate={onUpdate} previewMode={previewMode} />
        {!previewMode && <BlockToolbar {...toolbarProps} />}
      </div>
    );
  }

  if (block.type === "hours") {
    const updateRow = (idx, field, value) => {
      onUpdate((b) => ({
        ...b,
        rows: b.rows.map((r, i) => (i === idx ? { ...r, [field]: value } : r)),
      }));
    };
    const addRow = () => {
      onUpdate((b) => ({ ...b, rows: [...b.rows, { day: "Day", time: "Hours" }] }));
    };
    const removeRow = (idx) => {
      onUpdate((b) => ({ ...b, rows: b.rows.filter((_, i) => i !== idx) }));
    };
    return (
      <div className="relative group px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-gray-500" />
          <div className="text-2xl font-bold text-black">Hours</div>
        </div>
        <div className="max-w-md divide-y divide-gray-100">
          {block.rows.map((row, idx) => (
            <div key={idx} className="group/row flex items-center justify-between py-2.5 gap-4">
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateRow(idx, "day", e.currentTarget.textContent)}
                className="outline-none text-black font-semibold"
              >
                {row.day}
              </div>
              <div className="flex items-center gap-2">
                <div
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateRow(idx, "time", e.currentTarget.textContent)}
                  className="outline-none text-black font-medium text-right"
                >
                  {row.time}
                </div>
                <button
                  onClick={() => removeRow(idx)}
                  className="hidden group-hover/row:flex w-5 h-5 rounded hover:bg-red-50 hover:text-red-600 items-center justify-center text-gray-400 shrink-0 transition-colors"
                  title="Remove row"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <button onClick={addRow} className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 mt-3 font-semibold">
          <Plus className="w-4 h-4" /> Add row
        </button>
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "reservation") {
    return (
      <div className="relative group px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center gap-2 mb-5">
          <CalendarCheck className="w-5 h-5 text-gray-400" />
          <div className="text-2xl font-light text-gray-900">Reserve a table</div>
        </div>
        <ReservationForm />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "form") {
    return (
      <div className="relative group">
        <SiteFormBlock
          block={block}
          onUpdate={onUpdate}
          previewMode={previewMode}
          siteId={siteId}
          themeTextColor={themeTextColor}
          siteBgColor={siteBgColor}
          heroData={heroData}
          onMoveUp={toolbarProps.onMoveUp}
          onMoveDown={toolbarProps.onMoveDown}
          onDuplicate={toolbarProps.onDuplicate}
          onDelete={toolbarProps.onDelete}
          isFirst={toolbarProps.isFirst}
          isLast={toolbarProps.isLast}
          onOpenSectionBg={toolbarProps.onOpenSectionBg}
        />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "gallery") {
    const images = block.images && block.images.length ? block.images : Array.from({ length: block.count || 3 }, () => null);
    const setImageAt = (idx, url) => {
      onUpdate((b) => {
        const base = b.images && b.images.length ? [...b.images] : Array.from({ length: b.count || 3 }, () => null);
        base[idx] = url;
        return { images: base };
      });
    };
    const removeImageAt = (idx) => {
      onUpdate((b) => {
        const base = b.images && b.images.length ? [...b.images] : Array.from({ length: b.count || 3 }, () => null);
        if (base.length <= 1) {
          base[idx] = null;
          return { images: base };
        }
        const next = base.filter((_, i) => i !== idx);
        return { images: next };
      });
    };
    const addSlot = () => {
      onBrowseImage((dataUrl) => {
        onUpdate((b) => {
          const base = b.images && b.images.length ? [...b.images] : Array.from({ length: b.count || 3 }, () => null);
          return { images: [...base, dataUrl] };
        });
      });
    };
    return (
      <div className="relative group px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center gap-2 mb-4">
          <Images className="w-5 h-5 text-gray-400" />
          <div className="text-2xl font-light text-gray-900">Gallery</div>
        </div>
        <div className="flex gap-3 flex-wrap sm:flex-nowrap">
          {images.map((url, i) =>
            url ? (
              <div key={i} className="relative group/tile flex-1 min-w-[120px] aspect-square rounded-xl overflow-hidden border border-gray-200 shadow-xs">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/0 group-hover/tile:bg-black/40 flex items-center justify-center gap-2 opacity-0 group-hover/tile:opacity-100 transition-all">
                  <button
                    onClick={() => onBrowseImage((dataUrl) => setImageAt(i, dataUrl))}
                    className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 flex items-center justify-center shadow"
                    title="Replace photo"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => removeImageAt(i)}
                    className="w-8 h-8 rounded-full bg-white/90 hover:bg-red-50 text-red-600 flex items-center justify-center shadow"
                    title="Remove photo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                key={i}
                onClick={() => onBrowseImage((dataUrl) => setImageAt(i, dataUrl))}
                className="flex-1 min-w-[120px] aspect-square bg-gray-50 border border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-1.5 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/20 transition-all"
              >
                <ImageIcon className="w-6 h-6" />
                <span className="text-[11px] font-medium">Browse photo</span>
              </button>
            )
          )}
        </div>
        {images.length < 6 && (
          <button onClick={addSlot} className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 mt-3 font-medium">
            <Plus className="w-4 h-4" /> Add photo
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  // Text Box Block — with horizontal alignment, fluid moving, and rich typography
  if (block.type === "text") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <ToolkitText
          id={`block-${block.id}-text`}
          label="Text Block"
          value={block.content || ""}
          onChange={(val) => onUpdate(() => ({ content: val }))}
          align={block.align || "left"}
          onAlignChange={(align) => onUpdate(() => ({ align }))}
          color={block.color || themeTextColor || "#000000"}
          onColorChange={(color) => onUpdate(() => ({ color }))}
          scale={block.scale || 1}
          onScaleChange={(scale) => onUpdate(() => ({ scale }))}
          previewMode={previewMode}
          tag="div"
          className="outline-none text-lg rounded-xl px-3 py-2 -mx-3 -my-2 border border-transparent hover:border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-text transition-all"
          style={{
            fontSize: block.fontSize || undefined,
            color: block.color || themeTextColor || "#000000",
            "--custom-text-color": block.color || themeTextColor || "#000000",
          }}
        />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "image") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {block.src ? (
          <div
            style={{ width: block.imageWidth || undefined, maxWidth: "100%" }}
            className="relative inline-block max-w-md group/img rounded-xl overflow-hidden border border-gray-200"
          >
            <img src={block.src} alt="" className="max-w-full h-auto block object-cover" />
            <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/35 flex items-center justify-center gap-2 opacity-0 group-hover/img:opacity-100 transition-all rounded">
              <button
                onClick={() => onBrowseImage((dataUrl) => onUpdate(() => ({ src: dataUrl })))}
                className="flex items-center gap-1.5 bg-white/95 hover:bg-white px-3 py-1.5 rounded-full text-sm text-gray-800 shadow transition-colors"
                title="Replace image"
              >
                <Pencil className="w-3.5 h-3.5" /> Replace
              </button>
              <button
                onClick={() => onUpdate(() => ({ src: null }))}
                className="flex items-center gap-1.5 bg-white/95 hover:bg-red-50 px-3 py-1.5 rounded-full text-sm text-red-600 shadow transition-colors"
                title="Remove image"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => onBrowseImage((dataUrl) => onUpdate(() => ({ src: dataUrl })))}
            className="aspect-video max-w-md w-full bg-gray-50 border border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/20 transition-all"
          >
            <ImageIcon className="w-8 h-8" />
            <span className="text-sm font-medium">Click to browse for an image</span>
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "video") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {block.src ? (
          <div className="relative inline-block max-w-md group/vid rounded-xl overflow-hidden border border-gray-200 bg-black">
            <video src={block.src} className="max-w-full h-auto block" controls muted loop playsInline />
            <div className="absolute inset-0 bg-black/0 group-hover/vid:bg-black/35 flex items-center justify-center gap-2 opacity-0 group-hover/vid:opacity-100 transition-all rounded pointer-events-none">
              <button
                onClick={() => onBrowseImage((dataUrl) => onUpdate(() => ({ src: dataUrl })), "video/*")}
                className="pointer-events-auto flex items-center gap-1.5 bg-white/95 hover:bg-white px-3 py-1.5 rounded-full text-sm text-gray-800 shadow transition-colors"
                title="Replace video"
              >
                <Pencil className="w-3.5 h-3.5" /> Replace
              </button>
              <button
                onClick={() => onUpdate(() => ({ src: null }))}
                className="pointer-events-auto flex items-center gap-1.5 bg-white/95 hover:bg-red-50 px-3 py-1.5 rounded-full text-sm text-red-600 shadow transition-colors"
                title="Remove video"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => onBrowseImage((dataUrl) => onUpdate(() => ({ src: dataUrl })), "video/*")}
            className="aspect-video max-w-md w-full bg-gray-50 border border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/20 transition-all"
          >
            <Video className="w-8 h-8" />
            <span className="text-sm font-medium">Click to browse for a video</span>
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "embed") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {block.url ? (
          <div className="max-w-2xl">
            <div className="aspect-video w-full rounded-xl border border-gray-200 overflow-hidden bg-gray-50 shadow-xs">
              <iframe src={toEmbeddable(block.url)} className="w-full h-full" title="Embedded content" />
            </div>
            <button
              onClick={async () => {
                const url = await requestPrompt("Change embed URL", block.url);
                if (url && url.trim()) onUpdate(() => ({ url: url.trim() }));
              }}
              className="mt-2 flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              <Pencil className="w-3.5 h-3.5" /> Change embed
            </button>
          </div>
        ) : (
          <button
            onClick={async () => {
              const url = await requestPrompt("Paste a URL to embed (YouTube, Google Maps, etc.)");
              if (url && url.trim()) onUpdate(() => ({ url: url.trim() }));
            }}
            className="max-w-md w-full bg-gray-50 border border-dashed border-gray-300 rounded-xl p-6 flex items-center gap-3 text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
          >
            <Code2 className="w-5 h-5" /> Click to paste an embed URL
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "drive") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {block.url ? (
          <a
            href={block.url}
            target="_blank"
            rel="noreferrer"
            className="max-w-md bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3 text-gray-700 hover:border-blue-400 transition-colors shadow-xs"
          >
            <Triangle className="w-5 h-5 text-green-600 shrink-0" fill="#34A853" />
            <span className="truncate font-medium">{block.name || "Drive file"}</span>
          </a>
        ) : (
          <button
            onClick={async () => {
              const url = await requestPrompt("Paste a Google Drive file link");
              if (!url || !url.trim()) return;
              const name = (await requestPrompt("File name to display", "Drive file")) || "Drive file";
              onUpdate(() => ({ url: url.trim(), name: name.trim() }));
            }}
            className="max-w-md w-full bg-gray-50 border border-dashed border-gray-300 rounded-xl p-6 flex items-center gap-3 text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
          >
            <Triangle className="w-5 h-5 text-green-600" fill="#34A853" /> Click to attach a Drive file
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "whatsapp") {
    const cleanPhone = (block.phone || "").replace(/[^0-9]/g, "");
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(block.message || "Hello! I am reaching out from your website.")}`;
    return (
      <div className="relative group px-6 sm:px-10 py-8 border-b border-gray-100 hover:bg-emerald-50/20 transition-colors">
        <div className="max-w-xl mx-auto bg-gradient-to-br from-emerald-50 via-white to-emerald-50/40 border border-emerald-200/80 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col items-center text-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#25D366] text-white flex items-center justify-center shadow-lg shadow-emerald-500/25">
            <MessageCircle className="w-8 h-8 fill-current" />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-800">
              {block.title || "Chat with Us on WhatsApp"}
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md">
              {block.subtitle || "Have questions or need instant support? Message our team directly on WhatsApp."}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 w-full">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!previewMode) {
                  e.preventDefault();
                  showToast("In preview/published mode, this launches WhatsApp directly");
                }
              }}
              className="inline-flex items-center gap-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white font-semibold px-6 py-3 rounded-xl shadow-md transition-all active:scale-95 text-sm sm:text-base cursor-pointer"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>{block.buttonText || "Message on WhatsApp"}</span>
            </a>
          </div>
          {!previewMode && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-3 border-t border-emerald-100/80 w-full text-xs text-slate-400">
              <span className="font-medium text-slate-600">Phone: {block.phone || "Not configured"}</span>
              <span>•</span>
              <button
                type="button"
                onClick={async () => {
                  const num = await requestPrompt("Edit WhatsApp phone number with country code (e.g. +91 98765 43210):", block.phone || "");
                  if (num !== null) {
                    const msg = await requestPrompt("Edit pre-filled message:", block.message || "");
                    onUpdate(() => ({ phone: num.trim(), message: msg || "" }));
                    showToast("WhatsApp details updated");
                  }
                }}
                className="text-emerald-700 hover:underline font-semibold"
              >
                Configure Number & Message
              </button>
            </div>
          )}
        </div>
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "layout") {
    const images = block.images || [];
    const texts = block.texts || [];

    const setImageAt = (idx, url) => {
      onUpdate((b) => {
        const imgs = [...(b.images || [])];
        imgs[idx] = url;
        return { images: imgs };
      });
    };
    const removeImageAt = (idx) => {
      onUpdate((b) => {
        const imgs = [...(b.images || [])];
        imgs[idx] = null;
        return { images: imgs };
      });
    };
    const setTextAt = (idx, field, value) => {
      onUpdate((b) => {
        const t = (b.texts || []).map((x) => ({ ...x }));
        t[idx] = { ...t[idx], [field]: value };
        return { texts: t };
      });
    };

    const ImgSlot = ({ idx, className = "" }) =>
      images[idx] ? (
        <div className={`relative group/img overflow-hidden rounded-xl border border-gray-200 shadow-xs ${className}`}>
          <img src={images[idx]} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/35 flex items-center justify-center gap-2 opacity-0 group-hover/img:opacity-100 transition-all">
            <button
              onClick={() => onBrowseImage((dataUrl) => setImageAt(idx, dataUrl))}
              className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 flex items-center justify-center shadow"
              title="Replace image"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => removeImageAt(idx)}
              className="w-8 h-8 rounded-full bg-white/90 hover:bg-red-50 text-red-600 flex items-center justify-center shadow"
              title="Remove image"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => onBrowseImage((dataUrl) => setImageAt(idx, dataUrl))}
          className={`bg-gray-50 border border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-1.5 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/20 transition-all ${className}`}
        >
          <ImageIcon className="w-6 h-6" />
          <span className="text-xs font-medium">Click to browse</span>
        </button>
      );

    const TextSlot = ({ idx, className = "" }) => (
      <div className={className}>
        <div
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => setTextAt(idx, "heading", e.currentTarget.textContent)}
          className="outline-none text-xl font-bold text-black rounded-lg px-2 -mx-2 py-0.5 -my-0.5 border border-transparent hover:border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-text transition-colors"
        >
          {texts[idx]?.heading}
        </div>
        <div
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => setTextAt(idx, "body", e.currentTarget.textContent)}
          className="outline-none text-sm text-black/90 mt-2 rounded-lg px-2 -mx-2 py-0.5 -my-0.5 border border-transparent hover:border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-text transition-colors leading-relaxed"
        >
          {texts[idx]?.body}
        </div>
      </div>
    );

    let content;
    switch (block.variant) {
      case "img-left-text-right":
        content = (
          <div className="flex gap-8 items-center">
            <ImgSlot idx={0} className="w-1/2 aspect-[4/3]" />
            <TextSlot idx={0} className="w-1/2" />
          </div>
        );
        break;
      case "img-img-row":
        content = (
          <div className="flex gap-4">
            <ImgSlot idx={0} className="w-1/2 aspect-square" />
            <ImgSlot idx={1} className="w-1/2 aspect-square" />
          </div>
        );
        break;
      case "img-img-col-left":
        content = (
          <div className="flex gap-4">
            <div className="w-1/2 flex flex-col gap-4">
              <ImgSlot idx={0} className="aspect-video" />
              <ImgSlot idx={1} className="aspect-video" />
            </div>
            <ImgSlot idx={2} className="w-1/2" />
          </div>
        );
        break;
      case "img-center":
        content = (
          <div className="flex justify-center">
            <ImgSlot idx={0} className="w-2/3 aspect-video" />
          </div>
        );
        break;
      case "img-row-3":
        content = (
          <div className="flex gap-4">
            <ImgSlot idx={0} className="flex-1 aspect-square" />
            <ImgSlot idx={1} className="flex-1 aspect-square" />
            <ImgSlot idx={2} className="flex-1 aspect-square" />
          </div>
        );
        break;
      case "img-2col-text":
        content = (
          <div className="flex gap-8">
            <div className="w-1/2 flex flex-col gap-3">
              <ImgSlot idx={0} className="aspect-video" />
              <TextSlot idx={0} />
            </div>
            <div className="w-1/2 flex flex-col gap-3">
              <ImgSlot idx={1} className="aspect-video" />
              <TextSlot idx={1} />
            </div>
          </div>
        );
        break;
      default:
        content = null;
    }

    return (
      <div className="relative group px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {content}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "collapsible") {
    const expanded = block.expanded !== false;
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <button
          onClick={() => onUpdate((b) => ({ expanded: !(b.expanded !== false) }))}
          className="w-full flex items-center gap-2 text-left"
        >
          <ChevronsUpDown className={`w-4 h-4 text-gray-500 shrink-0 transition-transform ${expanded ? "" : "-rotate-90"}`} />
          <div
            contentEditable
            suppressContentEditableWarning
            onClick={(e) => e.stopPropagation()}
            onBlur={(e) => onUpdate(() => ({ title: e.currentTarget.textContent }))}
            className="outline-none text-lg font-bold text-black rounded px-1 -mx-1 hover:bg-gray-50 focus:ring-2 focus:ring-blue-100 flex-1"
          >
            {block.title}
          </div>
        </button>
        {expanded && (
          <div
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdate(() => ({ content: e.currentTarget.textContent }))}
            className="outline-none text-black text-sm mt-2 pl-6 rounded px-1 -mx-1 py-0.5 -my-0.5 border border-transparent hover:border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-text transition-colors"
          >
            {block.content}
          </div>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "toc") {
    const LABELERS = {
      text: (b) => (b.content || "").slice(0, 40) || "Text",
      menu: (b) => b.title || "Menu",
      hours: () => "Hours",
      reservation: () => "Reservations",
      gallery: () => "Gallery",
      image: () => "Photo",
      embed: () => "Embedded content",
      drive: (b) => b.name || "Drive file",
      layout: (b) => (b.texts && b.texts[0] && b.texts[0].heading) || "Section",
      collapsible: (b) => b.title || "Section",
      button: (b) => b.label || "Button",
      social: () => "Follow us",
      youtube: () => "Video",
      calendar: (b) => b.name || "Calendar",
      carousel: () => "Photo carousel",
    };
    const entries = (pageBlocks || [])
      .filter((b) => b.id !== block.id && LABELERS[b.type])
      .map((b) => ({ id: b.id, label: LABELERS[b.type](b) }));

    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center gap-2 mb-3">
          <List className="w-5 h-5 text-gray-500" />
          <div className="text-lg font-bold text-black">Table of contents</div>
        </div>
        {entries.length === 0 ? (
          <p className="text-sm text-slate-600">Add more blocks to this page and they'll show up here.</p>
        ) : (
          <ul className="space-y-1.5">
            {entries.map((e) => (
              <li key={e.id}>
                <button
                  onClick={() => document.getElementById(`block-${e.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className="text-sm text-blue-600 hover:underline text-left font-medium"
                >
                  {e.label}
                </button>
              </li>
            ))}
          </ul>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "carousel") {
    const images = block.images && block.images.length ? block.images : [null, null, null];
    const index = Math.min(block.index || 0, images.length - 1);
    const goTo = (i) => onUpdate(() => ({ index: (i + images.length) % images.length }));
    const setImageAt = (idx, url) => {
      onUpdate((b) => {
        const imgs = [...(b.images && b.images.length ? b.images : [null, null, null])];
        imgs[idx] = url;
        return { images: imgs };
      });
    };
    const removeSlide = (idx) => {
      onUpdate((b) => {
        const imgs = [...(b.images && b.images.length ? b.images : [null, null, null])];
        if (imgs.length <= 1) return b;
        imgs.splice(idx, 1);
        const newIndex = Math.min(b.index || 0, imgs.length - 1);
        return { images: imgs, index: newIndex };
      });
    };
    const addSlide = () => onUpdate((b) => ({ images: [...(b.images || images), null] }));
    return (
      <div className="relative group px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center gap-2 mb-4">
          <GalleryHorizontal className="w-5 h-5 text-gray-400" />
          <div className="text-lg font-medium text-gray-900">Image carousel</div>
        </div>
        <div className="relative max-w-xl mx-auto">
          {images[index] ? (
            <div className="relative group/img aspect-video rounded-xl overflow-hidden border border-gray-200 shadow-xs">
              <img src={images[index]} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/30 flex items-center justify-center gap-2 opacity-0 group-hover/img:opacity-100 transition-all">
                <button
                  onClick={() => onBrowseImage((dataUrl) => setImageAt(index, dataUrl))}
                  className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 flex items-center justify-center shadow"
                  title="Replace slide"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                {images.length > 1 && (
                  <button
                    onClick={() => removeSlide(index)}
                    className="w-8 h-8 rounded-full bg-white/90 hover:bg-red-50 text-red-600 flex items-center justify-center shadow"
                    title="Delete slide"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <button
              onClick={() => onBrowseImage((dataUrl) => setImageAt(index, dataUrl))}
              className="w-full aspect-video bg-gray-50 border border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/20 transition-all"
            >
              <ImageIcon className="w-8 h-8" />
              <span className="text-sm font-medium">Click to browse for a photo</span>
            </button>
          )}
          {images.length > 1 && (
            <>
              <button
                onClick={() => goTo(index - 1)}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 shadow flex items-center justify-center text-gray-700 hover:bg-white"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => goTo(index + 1)}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 shadow flex items-center justify-center text-gray-700 hover:bg-white"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
        <div className="flex items-center justify-center gap-1.5 mt-3">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === index ? "bg-gray-800 scale-125" : "bg-gray-300 hover:bg-gray-400"}`}
            />
          ))}
        </div>
        {images.length < 6 && (
          <div className="flex justify-center mt-3">
            <button onClick={addSlide} className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium">
              <Plus className="w-4 h-4" /> Add slide
            </button>
          </div>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "button") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="inline-flex items-center gap-2">
          <div
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdate(() => ({ label: e.currentTarget.textContent }))}
            className="outline-none inline-block px-5 py-2.5 rounded-full bg-gray-900 text-white text-sm font-medium cursor-text shadow-sm"
          >
            {block.label}
          </div>
          <button
            onClick={async () => {
              const url = await requestPrompt("Link this button to", block.url || "https://");
              if (url && url.trim()) onUpdate(() => ({ url: url.trim() }));
            }}
            title={block.url ? `Linked to ${block.url}` : "Set link"}
            className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Link2 className="w-4 h-4" />
          </button>
        </div>
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "divider") {
    return (
      <div className="relative group px-10 py-4 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <hr className="border-t border-gray-300" />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "spacer") {
    const height = block.height || 56;
    return (
      <div className="relative group px-10 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div style={{ height }} className="flex items-center justify-center">
          <div className="hidden group-hover:flex items-center gap-1.5 bg-gray-100 rounded-full px-1 py-1 shadow-xs">
            {[24, 56, 120].map((h) => (
              <button
                key={h}
                onClick={() => onUpdate(() => ({ height: h }))}
                className={`px-2.5 py-1 rounded-full text-xs font-medium ${height === h ? "bg-gray-800 text-white" : "text-gray-500 hover:bg-gray-200"}`}
              >
                {h === 24 ? "S" : h === 56 ? "M" : "L"}
              </button>
            ))}
          </div>
        </div>
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "social") {
    const PLATFORM_ICONS = { instagram: Instagram, facebook: Facebook, twitter: Twitter, linkedin: Linkedin };
    const ALL_PLATFORMS = ["instagram", "facebook", "twitter", "linkedin"];
    const links = block.links && block.links.length ? block.links : [{ platform: "instagram", url: "" }, { platform: "facebook", url: "" }, { platform: "twitter", url: "" }];
    const setLink = async (idx) => {
      const current = links[idx];
      const url = await requestPrompt(`Link for ${current.platform}`, current.url || "https://");
      if (url === null) return;
      onUpdate((b) => {
        const arr = [...(b.links && b.links.length ? b.links : links)];
        arr[idx] = { ...arr[idx], url: url.trim() };
        return { links: arr };
      });
    };
    const removePlatform = (idx) => {
      onUpdate((b) => {
        const arr = (b.links && b.links.length ? b.links : links).filter((_, i) => i !== idx);
        return { links: arr };
      });
    };
    const addPlatform = () => {
      const used = links.map((l) => l.platform);
      const next = ALL_PLATFORMS.find((p) => !used.includes(p));
      if (!next) return;
      onUpdate((b) => ({ links: [...(b.links && b.links.length ? b.links : links), { platform: next, url: "" }] }));
    };
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center gap-3 flex-wrap">
          {links.map((l, i) => {
            const Icon = PLATFORM_ICONS[l.platform] || Users;
            return (
              <div key={i} className="relative group/social">
                <button
                  onClick={() => setLink(i)}
                  title={l.url ? l.url : `Set ${l.platform} link`}
                  className={`w-9 h-9 rounded-full flex items-center justify-center border ${l.url ? "border-gray-300 text-gray-700 bg-white" : "border-dashed border-gray-300 text-gray-300"} hover:border-blue-400 hover:text-blue-500 transition-colors`}
                >
                  <Icon className="w-4 h-4" />
                </button>
                {links.length > 1 && (
                  <button
                    onClick={(e) => { e.stopPropagation(); removePlatform(i); }}
                    className="hidden group-hover/social:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-gray-600 hover:bg-red-500 text-white items-center justify-center shadow"
                    title="Remove platform"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            );
          })}
          {links.length < ALL_PLATFORMS.length && (
            <button
              onClick={addPlatform}
              title="Add another platform"
              className="w-9 h-9 rounded-full flex items-center justify-center border border-dashed border-gray-300 text-gray-300 hover:border-blue-400 hover:text-blue-500 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
        </div>
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "placeholder") {
    return (
      <div className="relative group px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="w-full aspect-[3/1] rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 text-gray-300">
          <Frame className="w-7 h-7" />
          <span className="text-sm font-medium">Reserved space — swap this for your own content</span>
        </div>
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "youtube") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {block.url ? (
          <div className="max-w-2xl">
            <div className="aspect-video w-full rounded-xl border border-gray-200 overflow-hidden bg-gray-50 shadow-xs">
              <iframe src={toEmbeddable(block.url)} className="w-full h-full" title="YouTube video" allowFullScreen />
            </div>
            <button
              onClick={async () => {
                const url = await requestPrompt("Change YouTube URL", block.url);
                if (url && url.trim()) onUpdate(() => ({ url: url.trim() }));
              }}
              className="mt-2 flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              <Pencil className="w-3.5 h-3.5" /> Change video
            </button>
          </div>
        ) : (
          <button
            onClick={async () => {
              const url = await requestPrompt("Paste a YouTube video URL");
              if (url && url.trim()) onUpdate(() => ({ url: url.trim() }));
            }}
            className="max-w-md w-full bg-gray-50 border border-dashed border-gray-300 rounded-xl p-6 flex items-center gap-3 text-gray-500 hover:border-red-400 hover:text-red-500 transition-colors"
          >
            <Youtube className="w-5 h-5 text-red-500" /> Click to paste a YouTube URL
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "calendar") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {block.url ? (
          <a
            href={block.url}
            target="_blank"
            rel="noreferrer"
            className="max-w-md bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3 text-gray-700 hover:border-blue-400 transition-colors shadow-xs"
          >
            <Calendar className="w-5 h-5 text-blue-600 shrink-0" />
            <span className="truncate font-medium">{block.name || "Calendar"}</span>
          </a>
        ) : (
          <button
            onClick={async () => {
              const url = await requestPrompt("Paste a Google Calendar link");
              if (!url || !url.trim()) return;
              const name = (await requestPrompt("Calendar name to display", "Restaurant hours calendar")) || "Calendar";
              onUpdate(() => ({ url: url.trim(), name: name.trim() }));
            }}
            className="max-w-md w-full bg-gray-50 border border-dashed border-gray-300 rounded-xl p-6 flex items-center gap-3 text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
          >
            <Calendar className="w-5 h-5 text-blue-600" /> Click to attach a calendar
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  return null;
}
