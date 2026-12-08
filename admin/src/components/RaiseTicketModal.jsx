import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Send,
  CheckCircle2,
  Terminal,
  ExternalLink,
  Loader2,
  ImagePlus,
  Trash2,
  Maximize2,
  UploadCloud,
} from "lucide-react";
import { createTicketAsync, uploadTicketImage } from "@shared/utils/ticketService.js";
import { toast } from "../utils/toast.js";
import {
  validateName,
  validateTextarea,
  validateFile,
} from "@shared/utils/formValidation.js";
import FormFieldError, {
  getInputValidationClass,
} from "@shared/components/FormFieldError.jsx";
import { getPortalUrl } from "@shared/utils/portalUrls.js";

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE_MB = 5;
const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
];

function formatFileSize(bytes = 0) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function RaiseTicketModal({
  isOpen,
  onClose,
  currentUser,
  onOpenDeveloperPanel,
}) {
  const [fromName, setFromName] = useState("");
  const [issue, setIssue] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("medium");
  const [category, setCategory] = useState("Operations");
  const [attachments, setAttachments] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [attachmentError, setAttachmentError] = useState("");
  const [previewImage, setPreviewImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [touched, setTouched] = useState({});

  const fromNameRef = useRef(null);
  const issueRef = useRef(null);
  const descriptionRef = useRef(null);
  const fileInputRef = useRef(null);
  const attachmentsRef = useRef([]);

  useEffect(() => {
    attachmentsRef.current = attachments;
  }, [attachments]);

  const clearAttachments = () => {
    attachmentsRef.current.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
    attachmentsRef.current = [];
    setAttachments([]);
    setAttachmentError("");
    setPreviewImage(null);
  };

  useEffect(() => {
    return () => {
      attachmentsRef.current.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, []);

  const errors = {
    fromName: touched.fromName ? validateName(fromName, "Reporter Name", 2, 80) : "",
    issue: touched.issue ? validateName(issue, "Issue Summary", 3, 120) : "",
    description: touched.description ? validateTextarea(description, "Description", 10, 3000, true) : "",
  };

  // Auto-fill reporter name from currentUser if available
  useEffect(() => {
    if (isOpen) {
      setSubmittedTicket(null);
      setTouched({});
      setAttachmentError("");
      setPreviewImage(null);
      if (currentUser?.name && !fromName) {
        setFromName(currentUser.name);
      }
    } else {
      clearAttachments();
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const addImageFiles = (fileList, { fromPaste = false } = {}) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const remaining = MAX_IMAGES - attachmentsRef.current.length;
    if (remaining <= 0) {
      const msg = `Maximum ${MAX_IMAGES} images allowed per ticket.`;
      setAttachmentError(msg);
      toast.error(msg);
      return;
    }

    const nextItems = [];
    let firstError = "";

    for (const file of incoming.slice(0, remaining)) {
      const validationError = validateFile(file, {
        maxSizeMB: MAX_IMAGE_SIZE_MB,
        allowedTypes: ALLOWED_IMAGE_TYPES,
      });
      if (validationError) {
        if (!firstError) firstError = validationError;
        continue;
      }

      const ext = (file.type && file.type.split("/")[1]) || "png";
      const fileName =
        file.name && file.name !== "image.png"
          ? file.name
          : `screenshot-${Date.now()}-${nextItems.length + 1}.${ext === "jpeg" ? "jpg" : ext}`;

      nextItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        name: fileName,
        size: file.size || 0,
      });
    }

    if (incoming.length > remaining && !firstError) {
      firstError = `Only ${remaining} more image${remaining === 1 ? "" : "s"} could be added (max ${MAX_IMAGES}).`;
    }

    if (firstError) {
      setAttachmentError(firstError);
      toast.error(firstError);
    } else {
      setAttachmentError("");
    }

    if (nextItems.length > 0) {
      setAttachments((prev) => [...prev, ...nextItems]);
      if (fromPaste) {
        toast.success(
          nextItems.length === 1
            ? "Screenshot pasted from clipboard"
            : `${nextItems.length} screenshots pasted from clipboard`
        );
      }
    }
  };

  const handleRemoveAttachment = (id) => {
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
    setAttachmentError("");
  };

  const handlePaste = (e) => {
    if (submittedTicket || isSubmitting) return;
    const items = Array.from(e.clipboardData?.items || []);
    const imageFiles = items
      .filter((item) => item.kind === "file" && item.type.startsWith("image/"))
      .map((item) => item.getAsFile())
      .filter(Boolean);

    if (imageFiles.length > 0) {
      e.preventDefault();
      addImageFiles(imageFiles, { fromPaste: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ fromName: true, issue: true, description: true });

    const nameErr = validateName(fromName, "Reporter Name", 2, 80);
    if (nameErr) {
      toast.error(nameErr);
      fromNameRef.current?.focus();
      return;
    }

    const issueErr = validateName(issue, "Issue Summary", 3, 120);
    if (issueErr) {
      toast.error(issueErr);
      issueRef.current?.focus();
      return;
    }

    const descErr = validateTextarea(description, "Description", 10, 3000, true);
    if (descErr) {
      toast.error(descErr);
      descriptionRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const uploadedAttachments =
        attachments.length > 0
          ? await Promise.all(attachments.map((att) => uploadTicketImage(att.file)))
          : [];

      const ticket = await createTicketAsync({
        fromName: fromName.trim(),
        issue: issue.trim(),
        description: description.trim(),
        severity,
        category,
        attachments: uploadedAttachments,
      });

      setSubmittedTicket(ticket);
      toast.success(`Ticket ${ticket.id} submitted to Developer Panel`);

      // Reset form fields
      setIssue("");
      setDescription("");
      setTouched({});
      clearAttachments();
    } catch (err) {
      toast.error(err.message || "Failed to submit ticket.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNavigateToDeveloperPanel = () => {
    onClose();
    if (onOpenDeveloperPanel) {
      onOpenDeveloperPanel(submittedTicket?.id);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-modal-title"
      onPaste={handlePaste}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#0f1011] text-[#f7f8f8] border border-[#23252a] rounded-lg shadow-2xl overflow-hidden font-sans">
        {/* Modal Header (Linear aesthetic: dark graphite with hairline border) */}
        <div className="px-5 py-3 border-b border-[#23252a] flex items-center justify-between bg-[#141516] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded bg-[#1c1d22] border border-[#2e313b] flex items-center justify-center text-[#d0d6e0]">
              <Terminal className="w-3.5 h-3.5 text-[#5e6ad2]" />
            </div>
            <div>
              <h2 id="ticket-modal-title" className="text-sm font-semibold tracking-tight text-[#f7f8f8]">
                Raise Ticket
              </h2>
              <p className="text-[11px] text-[#8a8f98]">
                Dispatches immediately to the Developer Panel queue
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-[#8a8f98] hover:text-[#f7f8f8] hover:bg-[#1f2127] transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto">
          {submittedTicket ? (
            /* Success confirmation screen */
            <div className="space-y-4 py-2">
              <div className="p-4 rounded border border-[#23252a] bg-[#141516] flex items-start gap-3">
                <div className="w-8 h-8 rounded bg-[#10b981]/10 border border-[#10b981]/30 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-[#10b981]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#5e6ad2] bg-[#5e6ad2]/10 px-2 py-0.5 rounded border border-[#5e6ad2]/20">
                      {submittedTicket.id}
                    </span>
                    <span className="text-xs font-medium text-[#10b981]">
                      Ticket Logged
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#f7f8f8] mt-1.5 truncate">
                    {submittedTicket.issue}
                  </h3>
                  <p className="text-xs text-[#8a8f98] mt-0.5 line-clamp-2">
                    {submittedTicket.description}
                  </p>
                  {Array.isArray(submittedTicket.attachments) && submittedTicket.attachments.length > 0 && (
                    <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                      {submittedTicket.attachments.map((att, idx) => (
                        <img
                          key={`${att.url}-${idx}`}
                          src={att.url}
                          alt={att.name || `Screenshot ${idx + 1}`}
                          className="w-12 h-9 object-cover rounded border border-[#2e313b] bg-[#0f1011]"
                        />
                      ))}
                      <span className="text-[11px] text-[#8a8f98]">
                        {submittedTicket.attachments.length} screenshot{submittedTicket.attachments.length === 1 ? "" : "s"} attached
                      </span>
                    </div>
                  )}
                  <div className="mt-3 text-[11px] text-[#8a8f98] flex items-center gap-2">
                    <span>Reporter: <strong className="text-[#d0d6e0]">{submittedTicket.fromName}</strong></span>
                    <span>•</span>
                    <span className="uppercase text-[10px] tracking-wider text-[#d0d6e0] font-mono">
                      Priority: {submittedTicket.severity}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-[#8a8f98]">
                  Dispatched to Developer Console
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={getPortalUrl("developer", "#tickets")}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-[#5e6ad2] hover:bg-[#4d59be] text-white transition-colors cursor-pointer shadow-xs"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Open Developer Panel</span>
                    <ExternalLink className="w-3 h-3 ml-0.5" />
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-1.5 rounded text-xs font-medium bg-[#1c1d22] hover:bg-[#2e313b] text-white transition-colors cursor-pointer border border-[#2e313b]"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Ticket Creation Form */
            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              {/* Row 1: From Name, Severity & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-medium text-[#d0d6e0] mb-1">
                    From Name <span className="text-[#ef4444]">*</span>
                  </label>
                  <input
                    ref={fromNameRef}
                    type="text"
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    onBlur={() => setTouched((p) => ({ ...p, fromName: true }))}
                    placeholder="e.g. Alex Rivers"
                    className={getInputValidationClass(
                      errors.fromName,
                      touched.fromName && !errors.fromName,
                      "w-full px-2.5 py-1.5 text-xs rounded bg-[#141516] border text-[#f7f8f8] placeholder-[#62666d] outline-none transition-colors"
                    )}
                  />
                  <FormFieldError error={errors.fromName} />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-medium text-[#d0d6e0] mb-1">
                    Severity
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded bg-[#141516] border border-[#23252a] text-[#f7f8f8] outline-none focus:border-[#5e6ad2]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-medium text-[#d0d6e0] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded bg-[#141516] border border-[#23252a] text-[#f7f8f8] outline-none focus:border-[#5e6ad2]"
                  >
                    <option value="Operations">Operations</option>
                    <option value="Inventory & Orders">Inventory & Orders</option>
                    <option value="Checkout & Payments">Checkout & Payments</option>
                    <option value="CDN & Assets">CDN & Assets</option>
                    <option value="Backend & API">Backend & API</option>
                    <option value="Storefront UI">Storefront UI</option>
                  </select>
                </div>
              </div>

              {/* Field 2: Issue */}
              <div>
                <label className="block text-[11px] font-medium text-[#d0d6e0] mb-1">
                  Issue Summary <span className="text-[#ef4444]">*</span>
                </label>
                <input
                  ref={issueRef}
                  type="text"
                  value={issue}
                  onChange={(e) => setIssue(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, issue: true }))}
                  placeholder="e.g. Bulk order status update failing on website #3"
                  className={getInputValidationClass(
                    errors.issue,
                    touched.issue && !errors.issue,
                    "w-full px-2.5 py-1.5 text-xs rounded bg-[#141516] border text-[#f7f8f8] placeholder-[#62666d] outline-none transition-colors"
                  )}
                />
                <FormFieldError error={errors.issue} />
              </div>

              {/* Field 3: Description */}
              <div>
                <label className="block text-[11px] font-medium text-[#d0d6e0] mb-1">
                  Description <span className="text-[#ef4444]">*</span>
                </label>
                <textarea
                  ref={descriptionRef}
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, description: true }))}
                  placeholder="Detailed description of the bug, reproduction steps, error code or observed impact (min 10 characters)..."
                  className={getInputValidationClass(
                    errors.description,
                    touched.description && !errors.description,
                    "w-full px-2.5 py-1.5 text-xs rounded bg-[#141516] border text-[#f7f8f8] placeholder-[#62666d] outline-none transition-colors resize-none"
                  )}
                />
                <FormFieldError error={errors.description} />
              </div>

              {/* Field 4: Screenshots & Images */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-medium text-[#d0d6e0]">
                    Screenshots / Images{" "}
                    <span className="text-[10px] font-normal text-[#8a8f98]">(Optional)</span>
                  </label>
                  <span className="text-[10px] font-mono text-[#8a8f98]">
                    {attachments.length}/{MAX_IMAGES} • Max {MAX_IMAGE_SIZE_MB}MB each
                  </span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.length) {
                      addImageFiles(e.target.files);
                    }
                    e.target.value = "";
                  }}
                />

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (attachments.length < MAX_IMAGES) fileInputRef.current?.click();
                  }}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && attachments.length < MAX_IMAGES) {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer?.files?.length) {
                      addImageFiles(e.dataTransfer.files);
                    }
                  }}
                  className={`rounded-md border border-dashed px-3 py-2 transition-colors flex items-center justify-between gap-2.5 ${
                    attachments.length >= MAX_IMAGES
                      ? "border-[#23252a] bg-[#141516]/60 opacity-60 cursor-not-allowed"
                      : isDragging
                      ? "border-[#5e6ad2] bg-[#5e6ad2]/10 cursor-copy"
                      : "border-[#2e313b] bg-[#141516] hover:border-[#5e6ad2]/70 hover:bg-[#181a1f] cursor-pointer"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded bg-[#1c1d22] border border-[#2e313b] flex items-center justify-center shrink-0 text-[#5e6ad2]">
                      {isDragging ? (
                        <UploadCloud className="w-3.5 h-3.5" />
                      ) : (
                        <ImagePlus className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#d0d6e0] truncate">
                        {attachments.length >= MAX_IMAGES
                          ? "Maximum 5 images attached"
                          : "Click, drag & drop, or paste (Ctrl+V) screenshots"}
                      </p>
                      <p className="text-[10px] text-[#8a8f98] truncate">
                        PNG, JPG, WebP or GIF
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-1 rounded text-[11px] font-medium bg-[#1c1d22] border border-[#2e313b] text-[#d0d6e0] shrink-0">
                    Browse
                  </span>
                </div>

                {attachmentError && (
                  <p className="mt-1 text-[11px] text-[#ef4444]">{attachmentError}</p>
                )}

                {attachments.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-2">
                    {attachments.map((att) => (
                      <div
                        key={att.id}
                        className="group relative rounded-md border border-[#23252a] bg-[#141516] overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setPreviewImage({ url: att.previewUrl, name: att.name })}
                          className="block w-full h-14 bg-[#0b0c0d] overflow-hidden cursor-pointer"
                          title={`Preview ${att.name}`}
                        >
                          <img
                            src={att.previewUrl}
                            alt={att.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-150"
                          />
                        </button>
                        <div className="px-1.5 py-1 flex items-center justify-between gap-1 border-t border-[#23252a]">
                          <p className="text-[9px] text-[#d0d6e0] truncate" title={att.name}>
                            {formatFileSize(att.size)}
                          </p>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setPreviewImage({ url: att.previewUrl, name: att.name })}
                              className="p-0.5 rounded text-[#8a8f98] hover:text-[#f7f8f8] hover:bg-[#1f2127] cursor-pointer"
                              aria-label={`Preview ${att.name}`}
                              title="Preview image"
                            >
                              <Maximize2 className="w-2.5 h-2.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveAttachment(att.id)}
                              className="p-0.5 rounded text-[#8a8f98] hover:text-[#ef4444] hover:bg-[#1f2127] cursor-pointer"
                              aria-label={`Remove ${att.name}`}
                              title="Remove image"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-[#23252a]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 rounded text-xs font-medium text-[#d0d6e0] hover:text-[#f7f8f8] hover:bg-[#1a1c22] border border-[#2e313b] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded text-xs font-medium bg-[#5e6ad2] hover:bg-[#6c78e0] text-white transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isSubmitting
                      ? attachments.length > 0
                        ? "Uploading & Submitting..."
                        : "Submitting..."
                      : "Submit Ticket"}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Screenshot Lightbox Preview */}
      {previewImage && (
        <div
          className="fixed inset-0 z-60 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-[#141516] border border-[#2e313b] rounded-lg overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-2.5 border-b border-[#23252a] flex items-center justify-between gap-4">
              <span className="text-xs font-medium text-[#d0d6e0] truncate">
                {previewImage.name}
              </span>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="p-1 rounded text-[#8a8f98] hover:text-[#f7f8f8] hover:bg-[#1f2127] cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-2 bg-[#0b0c0d] flex items-center justify-center overflow-auto">
              <img
                src={previewImage.url}
                alt={previewImage.name}
                className="max-w-full max-h-[78vh] object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
