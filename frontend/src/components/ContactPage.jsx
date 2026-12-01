import React, { useState, useRef } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Send,
  Building2,
  MapPin,
  Mail,
  Phone,
  Sparkles,
  Loader2
} from "lucide-react";
import { toast } from "../utils/toast.js";
import { submitEnquiry } from "@shared/utils/inquiriesStore.js";
import {
  validateName,
  validateEmail,
  validatePhone,
  validateTextarea,
} from "@shared/utils/formValidation.js";
import FormFieldError, {
  getInputValidationClass,
} from "@shared/components/FormFieldError.jsx";

/**
 * ContactPage
 *
 * Faithfully matches Image 2:
 * - Lush Frutiger Aero / Bliss landscape hero background with cumulus clouds and rolling green hills
 * - Lime-accented "( CONTACT )" tag with bold white "Get in Touch With Us" headline
 * - Frosted glassmorphism contact form card with neon lime "#2563eb" Submit button
 * - Clean white "Our Offices" section featuring San Francisco, CA headquarters
 * - Saves inquiries into CMS registry & notifies user with tactile feedback
 */
export default function ContactPage({ onBackToHome, mode = "default" }) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    businessName: "",
    message: "",
  });

  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const firstNameRef = useRef(null);
  const lastNameRef = useRef(null);
  const phoneRef = useRef(null);
  const emailRef = useRef(null);
  const messageRef = useRef(null);

  const errors = {
    firstName: touched.firstName ? validateName(formData.firstName, "First Name", 2, 80) : "",
    lastName: touched.lastName && formData.lastName ? validateName(formData.lastName, "Last Name", 2, 80) : "",
    phone: touched.phone && formData.phone ? validatePhone(formData.phone, false) : "",
    email: touched.email ? validateEmail(formData.email) : "",
    message: touched.message ? validateTextarea(formData.message, "Message", 5, 2000, true) : "",
  };

  const isCustomWebapp =
    mode === "custom-webapp" ||
    (typeof window !== "undefined" &&
      (window.location.hash.includes("custom") ||
        window.location.hash === "#custom-webapp"));

  const descriptionText = isCustomWebapp
    ? "We would love to hear your ideas and transform into custom websites. Please mention your business type and your website ideas in the message box."
    : "We would love to hear from you. Whether you have a question, feedback, or want to explore working together, our team is here to listen.";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      firstName: true,
      lastName: true,
      phone: true,
      email: true,
      message: true,
    });

    const fNameErr = validateName(formData.firstName, "First Name", 2, 80);
    if (fNameErr) {
      toast(fNameErr);
      firstNameRef.current?.focus();
      return;
    }

    if (formData.lastName && formData.lastName.trim()) {
      const lNameErr = validateName(formData.lastName, "Last Name", 2, 80);
      if (lNameErr) {
        toast(lNameErr);
        lastNameRef.current?.focus();
        return;
      }
    }

    if (formData.phone && formData.phone.trim()) {
      const phoneErr = validatePhone(formData.phone, false);
      if (phoneErr) {
        toast(phoneErr);
        phoneRef.current?.focus();
        return;
      }
    }

    const emailErr = validateEmail(formData.email);
    if (emailErr) {
      toast(emailErr);
      emailRef.current?.focus();
      return;
    }

    const msgErr = validateTextarea(formData.message, "Message", 5, 2000, true);
    if (msgErr) {
      toast(msgErr);
      messageRef.current?.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      await submitEnquiry({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        customerName: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || "N/A",
        businessName: formData.businessName.trim() || "Individual",
        subject: isCustomWebapp ? "Custom Website & Application Inquiry" : "Website & Solutions Inquiry",
        message: formData.message.trim(),
        isCustomWebapp,
        type: isCustomWebapp ? "digital_experience" : "general_contact",
      });
      setIsSubmitting(false);
      setSubmitted(true);
      toast("Thank you! Your inquiry has been sent to our team.");
    } catch (err) {
      console.warn("Error submitting inquiry:", err);
      setIsSubmitting(false);
      toast(err.message || "Failed to submit inquiry. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-white p-3 sm:p-6 md:p-10 flex flex-col items-center justify-center font-sans antialiased selection:bg-blue-600 selection:text-white">
      
      {/* Outer Floating Card matching Image 2 */}
      <div className="max-w-5xl w-full mx-auto rounded-[28px] sm:rounded-[36px] overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,0,0,0.12)] border border-slate-200/80 bg-white flex flex-col animate-in fade-in zoom-in-[0.98] duration-300">
        
        {/* ── TOP SECTION: LUSH LANDSCAPE & FORM ── */}
        <div className="relative w-full overflow-hidden p-6 sm:p-10 lg:p-14 min-h-[560px] flex flex-col justify-between">
          
          {/* Lush Green Hills and Blue Sky Landscape Background */}
          <div
            className="absolute inset-0 bg-cover bg-center pointer-events-none"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=80')`,
            }}
          />

          {/* Fallback & Atmosphere Gradient Overlay (Vibrant Sky Blue to Emerald Grass) */}
          <div
            className="absolute inset-0 pointer-events-none opacity-40 mix-blend-overlay"
            style={{
              background:
                "linear-gradient(180deg, #38bdf8 0%, #0284c7 45%, #65a30d 80%, #4d7c0f 100%)",
            }}
          />

          {/* Top Bar Navigation Pill Overlay */}
          <div className="relative z-20 flex items-center justify-between mb-8">
            <button
              type="button"
              onClick={onBackToHome}
              className="px-4 py-2 rounded-full bg-white/90 hover:bg-white text-slate-800 text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer backdrop-blur-md"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-slate-600" />
              <span>Back to Home</span>
            </button>

            <span className="text-[11px] font-bold text-white/90 uppercase tracking-widest bg-black/20 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20">
              Site Platform
            </span>
          </div>

          {/* Main Hero Grid: Left Headline + Right Form */}
          <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            
            {/* Left Column: Heading & Tag */}
            <div className="lg:col-span-6 text-left">
              <span className="inline-block text-sky-300 font-extrabold font-heading text-xs sm:text-sm tracking-widest uppercase mb-3 drop-shadow-sm">
                {isCustomWebapp ? "( HELLO )" : "( CONTACT )"}
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-[60px] font-black font-heading text-white tracking-tight leading-[1.06] drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)]">
                {isCustomWebapp ? (
                  <>
                    Start your
                    <br />
                    Digital Experience
                  </>
                ) : (
                  <>
                    Get in Touch
                    <br />
                    With Us
                  </>
                )}
              </h1>
              <p className="text-white/95 text-xs sm:text-sm max-w-md mt-4 sm:mt-5 leading-relaxed font-normal drop-shadow-[0_1px_4px_rgba(0,0,0,0.25)]">
                {descriptionText}
              </p>
            </div>

            {/* Right Column: Glassmorphism Form Card (Exact match to Image 2) */}
            <div className="lg:col-span-6 w-full max-w-md ml-auto">
              <div className="bg-white/92 backdrop-blur-xl rounded-[24px] sm:rounded-[28px] p-5 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.22),0_4px_16px_rgba(0,0,0,0.1)] border border-white/80">
                {submitted ? (
                  <div className="py-10 flex flex-col items-center text-center">
                    <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 shadow-sm animate-bounce">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                      Message Sent Successfully!
                    </h3>
                    <p className="text-xs text-slate-500 max-w-xs mt-1.5 leading-relaxed">
                      Thank you for reaching out. A platform representative will contact you within 24 hours.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({
                          firstName: "",
                          lastName: "",
                          phone: "",
                          email: "",
                          businessName: "",
                          message: "",
                        });
                      }}
                      className="mt-6 px-5 py-2.5 rounded-full bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3.5 text-left" noValidate>
                    {/* Row 1: First Name & Last Name */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-800 mb-1">
                          First Name *
                        </label>
                        <input
                          ref={firstNameRef}
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          onBlur={() => setTouched((p) => ({ ...p, firstName: true }))}
                          placeholder="Your first name"
                          required
                          className={getInputValidationClass(
                            errors.firstName,
                            touched.firstName,
                            "w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none transition-all"
                          )}
                        />
                        <FormFieldError error={errors.firstName} />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-800 mb-1">
                          Last Name
                        </label>
                        <input
                          ref={lastNameRef}
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          onBlur={() => setTouched((p) => ({ ...p, lastName: true }))}
                          placeholder="Your last name"
                          className={getInputValidationClass(
                            errors.lastName,
                            touched.lastName,
                            "w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none transition-all"
                          )}
                        />
                        <FormFieldError error={errors.lastName} />
                      </div>
                    </div>

                    {/* Row 2: Phone Number & Email Address */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-800 mb-1">
                          Phone Number
                        </label>
                        <input
                          ref={phoneRef}
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          onBlur={() => setTouched((p) => ({ ...p, phone: true }))}
                          placeholder="Your phone number"
                          className={getInputValidationClass(
                            errors.phone,
                            touched.phone,
                            "w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none transition-all"
                          )}
                        />
                        <FormFieldError error={errors.phone} />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-800 mb-1">
                          Email Address *
                        </label>
                        <input
                          ref={emailRef}
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                          placeholder="Your email address"
                          required
                          className={getInputValidationClass(
                            errors.email,
                            touched.email,
                            "w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none transition-all"
                          )}
                        />
                        <FormFieldError error={errors.email} />
                      </div>
                    </div>

                    {/* Row 3: Business Name */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-800 mb-1">
                        Business Name
                      </label>
                      <input
                        type="text"
                        name="businessName"
                        value={formData.businessName}
                        onChange={handleChange}
                        placeholder="Your business name"
                        className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] transition-all"
                      />
                    </div>

                    {/* Row 4: Message Textarea */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-slate-800">
                          Message *
                        </label>
                        <span className="text-[10px] text-slate-500">
                          {formData.message.length}/2000
                        </span>
                      </div>
                      <textarea
                        ref={messageRef}
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        onBlur={() => setTouched((p) => ({ ...p, message: true }))}
                        placeholder="Write a message (minimum 5 characters)..."
                        rows={3}
                        required
                        className={getInputValidationClass(
                          errors.message,
                          touched.message,
                          "w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none transition-all resize-none"
                        )}
                      />
                      <FormFieldError error={errors.message} />
                    </div>

                    {/* Submit Button (Vibrant Neon Lime Green #2563eb matching Image 2) */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold text-xs sm:text-sm py-3.5 rounded-full shadow-md hover:shadow-lg transition-all cursor-pointer tracking-tight mt-1 flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <span>Submit</span>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* ── BOTTOM SECTION: OUR OFFICES (Exact match to Image 2) ── */}
        <div className="bg-white px-8 sm:px-12 py-10 sm:py-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-t border-slate-100">
          
          {/* Left: Our Offices heading */}
          <div className="text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              Our Offices
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 font-normal">
              If you are nearby, you are always welcome to visit us.
            </p>
          </div>

          {/* Right: Address Block */}
          <div className="text-left md:text-right max-w-md">
            <span className="block text-[11px] font-bold tracking-widest uppercase text-slate-400">
              TAMIL NADU, INDIA
            </span>
            <p className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight leading-snug mt-1">
              Lavanya Complex, 9, Iyer Bungalow Moondrumavadi Main Rd, GR Nagar, Madurai, Tamil Nadu 625007
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}

