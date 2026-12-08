/**
 * Developer Ticket & Issue Management Service — Backed by MongoDB (/api/tickets)
 * Authenticated via apiClient across Admin (5174), Superadmin (5175), and Developer (5176).
 */
import { apiGet, apiPost, apiPatch, apiDelete, getStoredAccessToken } from "./apiClient.js";
import { uploadImageFile } from "./ecommerceApi.js";
import { getCurrentPortalApp } from "./portalUrls.js";

const BROADCAST_CHANNEL_NAME = "cms_dev_tickets_channel";

let inMemoryTickets = [];
let broadcastChannel = null;
if (typeof window !== "undefined" && "BroadcastChannel" in window) {
  try {
    broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
  } catch {}
}

export function getTickets() {
  return inMemoryTickets;
}

function updateAndNotify(tickets, broadcast = true) {
  inMemoryTickets = Array.isArray(tickets) ? tickets : [];
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("cms_tickets_updated", { detail: inMemoryTickets }));
    if (broadcast && broadcastChannel) {
      try {
        broadcastChannel.postMessage({ type: "TICKETS_UPDATED", tickets: inMemoryTickets });
      } catch {}
    }
  }
}

export async function syncTicketsFromAPI() {
  if (typeof window === "undefined" || !getStoredAccessToken()) return inMemoryTickets;
  try {
    const res = await apiGet("/api/tickets");
    const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
    if (JSON.stringify(inMemoryTickets) !== JSON.stringify(list)) {
      updateAndNotify(list, true);
    }
    return list;
  } catch (err) {
    console.warn("[ticketService] Failed syncing tickets from MongoDB:", err.message);
    return inMemoryTickets;
  }
}

function generateTicketId(existingTickets) {
  const nums = (existingTickets || [])
    .map((t) => {
      const match = t.id && t.id.match(/DEV-(\d+)/);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((n) => !isNaN(n));
  const max = nums.length > 0 ? Math.max(...nums) : 1042;
  return `DEV-${max + 1}`;
}

function normalizeAttachments(attachments) {
  if (!Array.isArray(attachments)) return [];
  return attachments
    .slice(0, 5)
    .map((item) => {
      if (!item) return null;
      if (typeof item === "string") {
        const url = item.trim();
        return url ? { url, name: "", mimetype: "", size: 0 } : null;
      }
      const url = typeof item.url === "string" ? item.url.trim() : "";
      if (!url) return null;
      return {
        url,
        name: typeof item.name === "string" ? item.name.trim().slice(0, 200) : "",
        mimetype: typeof item.mimetype === "string" ? item.mimetype.trim().slice(0, 80) : "",
        size: Number.isFinite(Number(item.size)) ? Math.max(0, Math.round(Number(item.size))) : 0,
      };
    })
    .filter(Boolean);
}

export async function uploadTicketImage(file) {
  if (!file) throw new Error("No image file provided.");
  const url = await uploadImageFile(file, "image");
  return {
    url,
    name: file.name || "screenshot.png",
    mimetype: file.type || "image/png",
    size: Number(file.size) || 0,
  };
}

function buildTicketPayload({
  fromName,
  issue,
  description,
  severity = "medium",
  category = "Operations",
  attachments = [],
}) {
  if (!fromName || !fromName.trim()) throw new Error("From Name is required.");
  if (!issue || !issue.trim()) throw new Error("Issue summary is required.");
  if (!description || !description.trim()) throw new Error("Description is required.");

  const current = getTickets();
  const id = generateTicketId(current);
  const now = new Date().toISOString();

  return {
    id,
    fromName: fromName.trim(),
    issue: issue.trim(),
    description: description.trim(),
    severity: ["critical", "high", "medium", "low"].includes(severity) ? severity : "medium",
    status: "open",
    category: category.trim() || "Operations",
    attachments: normalizeAttachments(attachments),
    createdAt: now,
    updatedAt: now,
    resolutionNotes: "",
    history: [{ timestamp: now, event: `Ticket logged by ${fromName.trim()}` }],
  };
}

export function createTicket(payload) {
  const newTicket = buildTicketPayload(payload);
  const current = getTickets();
  updateAndNotify([newTicket, ...current.filter((t) => t.id !== newTicket.id)], true);

  if (typeof window !== "undefined") {
    const endpoint = getCurrentPortalApp() === "admin" ? "/api/admin/tickets" : "/api/tickets";
    apiPost(endpoint, newTicket).catch((err) => {
      console.warn("[ticketService] Failed creating ticket in MongoDB:", err.message);
    });
  }

  return newTicket;
}

export async function createTicketAsync(payload) {
  const newTicket = buildTicketPayload(payload);
  const current = getTickets();
  updateAndNotify([newTicket, ...current.filter((t) => t.id !== newTicket.id)], true);

  if (typeof window !== "undefined") {
    const endpoint = getCurrentPortalApp() === "admin" ? "/api/admin/tickets" : "/api/tickets";
    try {
      const res = await apiPost(endpoint, newTicket);
      const saved = res?.data && typeof res.data === "object" ? { ...newTicket, ...res.data } : newTicket;
      const latest = getTickets();
      updateAndNotify([saved, ...latest.filter((t) => t.id !== saved.id)], true);
      return saved;
    } catch (err) {
      console.warn("[ticketService] Failed creating ticket in MongoDB:", err.message);
    }
  }

  return newTicket;
}

export function updateTicket(ticketId, updates = {}) {
  const current = [...getTickets()];
  const index = current.findIndex((t) => t.id === ticketId);
  if (index === -1) return null;

  const target = current[index];
  const now = new Date().toISOString();
  const history = [...(target.history || [])];

  if (updates.status && updates.status !== target.status) {
    history.push({ timestamp: now, event: `Status changed from ${target.status} to ${updates.status}` });
  }
  if (updates.resolutionNotes && updates.resolutionNotes !== target.resolutionNotes) {
    history.push({ timestamp: now, event: "Resolution notes updated" });
  }

  const updatedTicket = { ...target, ...updates, updatedAt: now, history };
  current[index] = updatedTicket;
  updateAndNotify(current, true);

  if (typeof window !== "undefined") {
    apiPatch(`/api/tickets/${encodeURIComponent(ticketId)}`, updates).catch((err) => {
      console.warn("[ticketService] Failed updating ticket in MongoDB:", err.message);
    });
  }
  return updatedTicket;
}

export function deleteTicket(ticketId) {
  const filtered = getTickets().filter((t) => t.id !== ticketId);
  updateAndNotify(filtered, true);
  if (typeof window !== "undefined") {
    apiDelete(`/api/tickets/${encodeURIComponent(ticketId)}`).catch((err) => {
      console.warn("[ticketService] Failed deleting ticket from MongoDB:", err.message);
    });
  }
  return filtered;
}

export function subscribeToTickets(callback) {
  if (typeof window === "undefined") return () => {};
  syncTicketsFromAPI().then((data) => {
    if (data && data.length > 0) callback(data);
  });

  const handleCustomEvent = (e) => callback(e.detail || getTickets());
  const handleBroadcast = (e) => {
    if (e.data?.type === "TICKETS_UPDATED") {
      updateAndNotify(e.data.tickets || getTickets(), false);
      callback(e.data.tickets || getTickets());
    }
  };
  const handleWindowFocus = () => {
    syncTicketsFromAPI().then((data) => {
      if (data) callback(data);
    });
  };

  window.addEventListener("cms_tickets_updated", handleCustomEvent);
  window.addEventListener("focus", handleWindowFocus);
  if (broadcastChannel) broadcastChannel.addEventListener("message", handleBroadcast);

  const pollId = setInterval(() => {
    syncTicketsFromAPI().then((data) => {
      if (data) callback(data);
    });
  }, 5000);

  return () => {
    clearInterval(pollId);
    window.removeEventListener("cms_tickets_updated", handleCustomEvent);
    window.removeEventListener("focus", handleWindowFocus);
    if (broadcastChannel) broadcastChannel.removeEventListener("message", handleBroadcast);
  };
}

export function exportTicketsAsJSON() {
  const tickets = getTickets();
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tickets, null, 2));
  const anchor = document.createElement("a");
  anchor.setAttribute("href", dataStr);
  anchor.setAttribute("download", `marqwon-dev-tickets-${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
