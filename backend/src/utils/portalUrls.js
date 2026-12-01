function resolvePublicOrigin(req) {
  if (process.env.APP_BASE_URL) {
    return String(process.env.APP_BASE_URL).replace(/\/+$/, "");
  }
  const host = String(req?.get?.("host") || "").trim();
  const isDirectBackendPort = /^(localhost|127\.0\.0\.1):500\d$/i.test(host);
  if (host && !isDirectBackendPort) {
    const proto = req.protocol || (process.env.VERCEL ? "https" : "http");
    return `${proto}://${host}`.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/+$/, "");
  }
  const firstClient = (process.env.CLIENT_ORIGIN || "").split(",")[0].trim();
  if (firstClient && firstClient !== "*") {
    return firstClient.replace(/\/+$/, "");
  }
  const frontendPort = process.env.FRONTEND_PORT || "5173";
  return `http://localhost:${frontendPort}`;
}

function buildLiveUrls(req, site, fallbackId = "") {
  const origin = resolvePublicOrigin(req);
  const slug = site?.subdomain || fallbackId;
  const directUrl = slug ? `${origin}/?site=${encodeURIComponent(slug)}` : null;

  const platformDomain = (process.env.PLATFORM_DOMAIN || "").trim().toLowerCase();
  const frontendPort = process.env.FRONTEND_PORT || "5173";
  let subdomainUrl = directUrl;
  if (site?.subdomain) {
    if (
      platformDomain &&
      !platformDomain.startsWith("localhost") &&
      !platformDomain.endsWith(".vercel.app")
    ) {
      subdomainUrl = `https://${site.subdomain}.${platformDomain}`;
    } else if (/^https?:\/\/localhost(:\d+)?$/i.test(origin)) {
      subdomainUrl = `http://${site.subdomain}.localhost:${frontendPort}`;
    }
  } else {
    subdomainUrl = null;
  }

  return {
    subdomainUrl,
    directUrl,
    customDomainUrl: site?.customDomain ? `https://${site.customDomain}` : null,
  };
}

function buildAdminUrl(req, extId) {
  const origin = resolvePublicOrigin(req);
  const query = extId ? `?websiteId=${encodeURIComponent(extId)}` : "";
  const isLocalMultiPort =
    !process.env.VERCEL && /^https?:\/\/(localhost|127\.0\.0\.1):(5173|500\d)$/i.test(origin);
  if (isLocalMultiPort) {
    const adminPort = process.env.ADMIN_PORT || "5174";
    return `http://localhost:${adminPort}/${query}`;
  }
  return `${origin}/admin/${query}`;
}

module.exports = {
  resolvePublicOrigin,
  buildLiveUrls,
  buildAdminUrl,
};
