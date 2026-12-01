/**
 * Unified Feedback Store — Backed permanently by MongoDB (/api/feedback)
 * with live BroadcastChannel & CustomEvent reactivity across Frontend, Admin, and Super Admin.
 */
import { apiGet, apiPost, apiPatch, apiDelete } from "./apiClient.js";

const CHANNEL_NAME = "cms_feedback_sync";
let memoryFeedbackCache = [];

let channelInstance = null;
function getBroadcastChannel() {
  if (typeof window === "undefined" || !("BroadcastChannel" in window)) return null;
  if (!channelInstance) {
    try {
      channelInstance = new BroadcastChannel(CHANNEL_NAME);
    } catch {
      channelInstance = null;
    }
  }
  return channelInstance;
}

function broadcastSync(feedbacks, sendChannel = true) {
  memoryFeedbackCache = Array.isArray(feedbacks) ? feedbacks : [];
  if (sendChannel) {
    const channel = getBroadcastChannel();
    if (channel) {
      try {
        channel.postMessage({ type: "FEEDBACK_UPDATED", data: memoryFeedbackCache });
      } catch {}
    }
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("cms-feedback-updated", { detail: memoryFeedbackCache }));
  }
}

export async function getFeedbacks() {
  try {
    const data = await apiGet("/api/feedback");
    const list = Array.isArray(data) ? data : data?.data || [];
    broadcastSync(list, false);
    return list;
  } catch (err) {
    console.warn("[FeedbackStore] Failed fetching feedbacks from MongoDB:", err.message);
    return memoryFeedbackCache;
  }
}

export async function submitFeedback(payload) {
  const newFeedback = {
    id: `FB-${Math.floor(2000 + Math.random() * 8000)}`,
    userName: payload.userName?.trim() || "Anonymous Contributor",
    userEmail: payload.userEmail?.trim() || "feedback@cms-platform.io",
    category: payload.category || "General",
    rating: Number(payload.rating) || 5,
    title: payload.title?.trim() || "Platform Experience Feedback",
    message: payload.message?.trim() || "",
    status: "pending",
    adminNotes: "",
    deviceInfo: payload.deviceInfo || (typeof window !== "undefined" ? `${window.innerWidth}x${window.innerHeight} • ${navigator.platform || "Web"}` : "Web"),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const created = await apiPost("/api/feedback", newFeedback);
  const item = created?.id ? created : newFeedback;
  broadcastSync([item, ...memoryFeedbackCache.filter((f) => f.id !== item.id)], true);
  return item;
}

export async function updateFeedbackStatus(id, status, adminNotes) {
  const updated = await apiPatch(`/api/feedback/${encodeURIComponent(id)}`, { status, adminNotes });
  const next = memoryFeedbackCache.map((f) =>
    f.id === id ? { ...f, ...(status ? { status } : {}), ...(adminNotes !== undefined ? { adminNotes } : {}), updatedAt: new Date().toISOString() } : f
  );
  broadcastSync(next, true);
  return updated;
}

export async function deleteFeedback(id) {
  await apiDelete(`/api/feedback/${encodeURIComponent(id)}`);
  broadcastSync(memoryFeedbackCache.filter((f) => f.id !== id), true);
  return true;
}

export function subscribeFeedback(callback) {
  if (typeof window === "undefined") return () => {};
  const handleCustom = (e) => {
    if (Array.isArray(e.detail)) callback(e.detail);
  };
  const channel = getBroadcastChannel();
  const handleChannel = (e) => {
    if (e.data?.type === "FEEDBACK_UPDATED" && Array.isArray(e.data.data)) {
      memoryFeedbackCache = e.data.data;
      callback(memoryFeedbackCache);
    }
  };
  window.addEventListener("cms-feedback-updated", handleCustom);
  if (channel) channel.addEventListener("message", handleChannel);
  return () => {
    window.removeEventListener("cms-feedback-updated", handleCustom);
    if (channel) channel.removeEventListener("message", handleChannel);
  };
}
