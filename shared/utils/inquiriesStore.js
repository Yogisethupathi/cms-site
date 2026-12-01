/**
 * Unified Inquiries Store — Backed permanently by MongoDB (/api/enquiries)
 * with live BroadcastChannel & CustomEvent reactivity across Frontend, Admin, and Super Admin.
 */
import { apiGet, apiPost, apiPatch, apiDelete } from "./apiClient.js";
import { submitFeedback } from "./feedbackStore.js";

const CHANNEL_NAME = "marqwon_cms_enquiries_sync";
let memoryEnquiriesCache = [];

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

function broadcastSync(enquiries, sendChannel = true) {
  memoryEnquiriesCache = Array.isArray(enquiries) ? enquiries : [];
  if (sendChannel) {
    const channel = getBroadcastChannel();
    if (channel) {
      try {
        channel.postMessage({ type: "ENQUIRIES_UPDATED", data: memoryEnquiriesCache });
      } catch {}
    }
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("cms-enquiries-updated", { detail: memoryEnquiriesCache }));
  }
}

export async function getEnquiries() {
  try {
    const data = await apiGet("/api/enquiries");
    const list = Array.isArray(data) ? data : data?.data || data?.enquiries || [];
    broadcastSync(list, false);
    return list;
  } catch (err) {
    console.warn("[InquiriesStore] Failed fetching enquiries from MongoDB:", err.message);
    return memoryEnquiriesCache;
  }
}

export async function submitEnquiry(payload) {
  const fName = payload.firstName?.trim() || "";
  const lName = payload.lastName?.trim() || "";
  const fullName = payload.customerName?.trim() || `${fName} ${lName}`.trim() || "Website Visitor";
  const refId = `ENQ-${Math.floor(1000 + Math.random() * 9000)}`;

  const newEnquiry = {
    id: `enq_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    referenceId: refId,
    firstName: fName,
    lastName: lName,
    customerName: fullName,
    customerEmail: payload.customerEmail?.trim() || payload.email?.trim() || "inquiry@client.com",
    customerPhone: payload.customerPhone?.trim() || payload.phone?.trim() || "N/A",
    businessName: payload.businessName?.trim() || "Individual / Startup",
    subject: payload.subject || (payload.isCustomWebapp ? "Custom Website & Application Inquiry" : "Website & Solutions Inquiry"),
    message: payload.message?.trim() || "",
    type: payload.type || (payload.isCustomWebapp ? "digital_experience" : "general_contact"),
    receivedAt: new Date().toISOString(),
    status: "New",
    adminNotes: "",
    updatedAt: new Date().toISOString(),
  };

  const created = await apiPost("/api/enquiries", newEnquiry);
  const savedItem = created?.id ? created : newEnquiry;
  broadcastSync([savedItem, ...memoryEnquiriesCache.filter((e) => e.id !== savedItem.id)], true);

  submitFeedback({
    userName: savedItem.customerName,
    userEmail: savedItem.customerEmail,
    category: payload.isCustomWebapp ? "UI & Design" : "General",
    rating: 5,
    title: `[${savedItem.referenceId}] ${savedItem.subject} (${savedItem.businessName})`,
    message: `Phone: ${savedItem.customerPhone}\nBusiness: ${savedItem.businessName}\nType: ${savedItem.type}\n\n${savedItem.message}`,
    deviceInfo: typeof window !== "undefined" ? `${window.innerWidth}x${window.innerHeight} • ${savedItem.type}` : "Web Contact Form",
  }).catch(() => {});

  return savedItem;
}

export async function updateEnquiryStatus(id, status, adminNotes) {
  const updated = await apiPatch(`/api/enquiries/${encodeURIComponent(id)}`, { status, adminNotes });
  const next = memoryEnquiriesCache.map((e) =>
    e.id === id ? { ...e, ...(status ? { status } : {}), ...(adminNotes !== undefined ? { adminNotes } : {}), updatedAt: new Date().toISOString() } : e
  );
  broadcastSync(next, true);
  return updated;
}

export async function deleteEnquiry(id) {
  await apiDelete(`/api/enquiries/${encodeURIComponent(id)}`);
  broadcastSync(memoryEnquiriesCache.filter((e) => e.id !== id), true);
  return true;
}

export function subscribeEnquiries(callback) {
  const handleCustomEvent = (e) => {
    if (e.detail) callback(e.detail);
  };
  const channel = getBroadcastChannel();
  const handleChannelMessage = (e) => {
    if (e.data && e.data.type === "ENQUIRIES_UPDATED") {
      memoryEnquiriesCache = e.data.data || [];
      callback(memoryEnquiriesCache);
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("cms-enquiries-updated", handleCustomEvent);
  }
  if (channel) {
    channel.addEventListener("message", handleChannelMessage);
  }
  return () => {
    if (typeof window !== "undefined") {
      window.removeEventListener("cms-enquiries-updated", handleCustomEvent);
    }
    if (channel) {
      channel.removeEventListener("message", handleChannelMessage);
    }
  };
}
