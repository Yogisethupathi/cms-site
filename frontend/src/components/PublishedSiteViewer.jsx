import React, { useState, useEffect, lazy, Suspense } from "react";
import SiteNotFoundPage from "./SiteNotFoundPage.jsx";
import LazyLoader from "./LazyLoader.jsx";
import { Globe, ArrowLeft, ExternalLink, ShieldCheck, Sparkles } from "lucide-react";

const Editor = lazy(() => import("../Editor.jsx"));

/**
 * PublishedSiteViewer - Subdomain Public Resolution Renderer
 * 
 * Fetches the frozen published snapshot corresponding to the requested subdomain.
 * Guarantees that visitors only see the verified published version and never unfinished editor drafts.
 */
export default function PublishedSiteViewer({ subdomain, onExit }) {
  const [loading, setLoading] = useState(true);
  const [siteData, setSiteData] = useState(null);
  const [meta, setMeta] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!subdomain) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);
    setNotFound(false);

    // 1. Fetch from Public API (relative /api works in production & Vite proxy; localhost:5000 fallback only on local dev)
    const apiPath = `/api/public/sites/by-subdomain/${encodeURIComponent(subdomain)}`;
    const isLocalHost =
      typeof window !== "undefined" &&
      (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
    const candidates = isLocalHost ? [apiPath, `http://localhost:5000${apiPath}`] : [apiPath];
    (async () => {
      for (const url of candidates) {
        try {
          const res = await fetch(url, { cache: "no-store" });
          const ct = res.headers?.get?.("content-type") || "";
          if (res.ok && ct.includes("application/json")) {
            const data = await res.json();
            if (data?.success && data?.site) return data;
          }
        } catch {}
      }
      throw new Error("Site not found or unpublished");
    })()
      .then((data) => {
        if (!isMounted) return;
        if (data.success && data.site) {
          const s = data.site;
          setSiteData({
            ...s,
            siteName: s.siteName || s.title || s.name || "Published Website",
            templateId: s.templateId || (s.blocks && s.blocks.some(b => b.type && b.type.startsWith("princess-")) ? "princess-jewelery" : s.templateId),
            cartBg: s.cartBg || s.cartBgColor || "",
            cartText: s.cartText || s.cartTextColor || "",
          });
          setMeta(data.meta || { projectId: s.id || s.clientId });
          setNotFound(false);
        } else {
          setNotFound(true);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setNotFound(true);
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [subdomain]);

  if (loading) {
    return (
      <LazyLoader
        message="Loading Published Storefront..."
        subtitle={`Resolving ${subdomain || "site"} configuration and live catalog...`}
      />
    );
  }

  if (notFound || !siteData) {
    return (
      <SiteNotFoundPage
        subdomain={subdomain}
        onReturnHome={onExit || (() => { window.location.href = window.location.origin; })}
      />
    );
  }

  return (
    <div className="relative min-h-screen">
      {/* Render Public Frozen Site matching the Editor configuration verbatim */}
      <Suspense fallback={<LazyLoader message="Rendering Storefront..." />}>
        <Editor
          key={`${subdomain}:${meta?.publishedVersion || siteData.publishedVersion || 1}`}
          siteId={siteData.clientId || meta?.projectId || 1}
          initialSiteName={siteData.siteName || "Published Website"}
          initialPageTitle={siteData.pageTitle || ""}
          initialHeroColor={siteData.heroColor || "#2f3b40"}
          initialHeroImage={siteData.heroImage || null}
          initialHeroVideo={siteData.heroVideo || null}
          initialBlocks={siteData.blocks || []}
          initialPages={Array.isArray(siteData.pages) ? siteData.pages : null}
          initialSiteMode={siteData.siteMode || null}
          initialLogo={siteData.logo !== undefined ? siteData.logo : null}
          initialSiteBgColor={siteData.siteBgColor || "#ffffff"}
          initialShowHeader={siteData.showHeader}
          initialHeaderData={siteData.headerData || null}
          initialShowHero={siteData.showHero}
          initialHeroData={siteData.heroData || null}
          initialActiveTemplateId={siteData.activeTemplate || null}
          initialThemeFont={siteData.themeFont || null}
          initialTitleSize={siteData.titleSize}
          initialFontWeight={siteData.fontWeight || null}
          initialFontStyle={siteData.fontStyle || null}
          initialBodySize={siteData.bodySize || null}
          initialTextColor={siteData.textColor || null}
          initialHeroPositions={siteData.heroPositions || null}
          initialCartBgColor={siteData.cartBg || siteData.cartBgColor || ""}
          initialCartTextColor={siteData.cartText || siteData.cartTextColor || ""}
          initialToastBgColor={siteData.toastBg || siteData.toastBgColor || ""}
          initialToastTextColor={siteData.toastText || siteData.toastTextColor || ""}
          initialPageTitleAlign={siteData.pageTitleAlign || "left"}
          initialTemplateId={siteData.templateId || null}
          initialPreviewMode={true}
          isPublicView={true}
          onExitPreview={() => {
            if (onExit) onExit();
            else window.location.href = window.location.origin;
          }}
        />
      </Suspense>
    </div>
  );
}

