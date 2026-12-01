import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Send,
  AlertCircle,
  CheckCircle2,
  Terminal,
  ArrowRight,
  ShieldAlert,
  Layers,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { createTicket } from "@shared/utils/ticketService.js";
import { toast } from "../utils/toast.js";
import {
  validateName,
  validateTextarea,
} from "@shared/utils/formValidation.js";
import FormFieldError, {
  getInputValidationClass,
} from "@shared/components/FormFieldError.jsx";
import { getPortalUrl } from "@shared/utils/portalUrls.js";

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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [touched, setTouched] = useState({});

  const fromNameRef = useRef(null);
  const issueRef = useRef(null);
  const descriptionRef = useRef(null);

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
      if (currentUser?.name && !fromName) {
        setFromName(currentUser.name);
      }
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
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
      const ticket = createTicket({
        fromName: fromName.trim(),
        issue: issue.trim(),
        description: description.trim(),
        severity,
        category,
      });

      setSubmittedTicket(ticket);
      toast.success(`Ticket ${ticket.id} submitted to Developer Panel`);
      
      // Reset form fields
      setIssue("");
      setDescription("");
      setTouched({});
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div className="w-full max-w-xl bg-[#0f1011] text-[#f7f8f8] border border-[#23252a] rounded-lg shadow-2xl overflow-hidden font-sans">
        {/* Modal Header (Linear aesthetic: dark graphite with hairline border) */}
        <div className="px-5 py-4 border-b border-[#23252a] flex items-center justify-between bg-[#141516]">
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
        <div className="p-5">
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
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Field 1: From Name */}
              <div>
                <label className="block text-xs font-medium text-[#d0d6e0] mb-1">
                  From Name <span className="text-[#ef4444]">*</span>
                </label>
                <input
                  ref={fromNameRef}
                  type="text"
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, fromName: true }))}
                  placeholder="e.g. Alex Rivers (Store Operations)"
                  className={getInputValidationClass(
                    errors.fromName,
                    touched.fromName && !errors.fromName,
                    "w-full px-3 py-2 text-xs rounded bg-[#141516] border text-[#f7f8f8] placeholder-[#62666d] outline-none transition-colors"
                  )}
                />
                <FormFieldError error={errors.fromName} />
              </div>

              {/* Field 2: Issue */}
              <div>
                <label className="block text-xs font-medium text-[#d0d6e0] mb-1">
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
                    "w-full px-3 py-2 text-xs rounded bg-[#141516] border text-[#f7f8f8] placeholder-[#62666d] outline-none transition-colors"
                  )}
                />
                <FormFieldError error={errors.issue} />
              </div>

              {/* Field 3: Description */}
              <div>
                <label className="block text-xs font-medium text-[#d0d6e0] mb-1">
                  Description <span className="text-[#ef4444]">*</span>
                </label>
                <textarea
                  ref={descriptionRef}
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, description: true }))}
                  placeholder="Detailed description of the bug, reproduction steps, error code or observed impact (min 10 characters)..."
                  className={getInputValidationClass(
                    errors.description,
                    touched.description && !errors.description,
                    "w-full px-3 py-2 text-xs rounded bg-[#141516] border text-[#f7f8f8] placeholder-[#62666d] outline-none transition-colors resize-none"
                  )}
                />
                <FormFieldError error={errors.description} />
              </div>

              {/* Priority & Category Grid */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-medium text-[#8a8f98] mb-1">
                    Severity / Priority
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded bg-[#141516] border border-[#23252a] text-[#f7f8f8] outline-none focus:border-[#5e6ad2]"
                  >
                    <option value="low">Low (Cosmetic / Minor)</option>
                    <option value="medium">Medium (Standard)</option>
                    <option value="high">High (Workflow Degraded)</option>
                    <option value="critical">Critical (Outage / Blocker)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#8a8f98] mb-1">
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

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#23252a]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded text-xs font-medium text-[#d0d6e0] hover:text-[#f7f8f8] hover:bg-[#1a1c22] border border-[#2e313b] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-1.5 px-4 py-2 rounded text-xs font-medium bg-[#5e6ad2] hover:bg-[#6c78e0] text-white transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? "Submitting..." : "Submit Ticket"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
