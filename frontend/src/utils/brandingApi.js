/**
 * brandingApi.js
 * Client-side helpers for the Business Branding API (/api/branding/:siteId)
 * Uses the shared apiClient so auth tokens are handled automatically.
 */
import { apiGet, apiPut, apiRequest, getStoredAccessToken } from "@shared/utils/apiClient.js";

/**
 * Fetch branding info for a site.
 * @param {string} siteId – MongoDB _id of the site
 * @returns {{ businessName: string, logoUrl: string|null, siteTitle: string }}
 */
export async function fetchBranding(siteId) {
  const res = await apiGet(`/api/branding/${siteId}`);
  return res.branding;
}

/**
 * Update businessName (and optionally a logoUrl already on the server) via JSON.
 * @param {string} siteId
 * @param {{ businessName?: string, logoUrl?: string|null }} data
 */
export async function updateBranding(siteId, data) {
  const res = await apiPut(`/api/branding/${siteId}`, data);
  return res.branding;
}

/**
 * Upload a logo file + optional businessName in one multipart request.
 * @param {string} siteId
 * @param {File}   file          – the File object from an <input type="file">
 * @param {string} [businessName] – optional name to set at the same time
 * @param {(pct: number) => void} [onProgress] – upload progress callback (0-100)
 * @returns {{ branding, file }}
 */
export async function uploadLogo(siteId, file, businessName, onProgress) {
  const token = getStoredAccessToken();
  const formData = new FormData();
  formData.append("logo", file);
  if (businessName !== undefined && businessName !== null) {
    formData.append("businessName", String(businessName).trim());
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/branding/${siteId}/logo`, true);
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.withCredentials = true;

    if (onProgress) {
      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
      });
    }

    xhr.onload = () => {
      let data;
      try { data = JSON.parse(xhr.responseText); } catch { data = {}; }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data);
      } else {
        reject(new Error(data?.message || `Upload failed (${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during logo upload"));
    xhr.send(formData);
  });
}

/**
 * Remove the logo from a site.
 * @param {string} siteId
 */
export async function deleteLogo(siteId) {
  const res = await apiRequest(`/api/branding/${siteId}/logo`, { method: "DELETE" });
  return res.branding;
}
