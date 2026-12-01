import React, { useState, useEffect } from "react";
import { apiGet, apiPut, apiPost } from "@shared/utils/apiClient.js";
import {
  Key,
  Clock,
  ShieldCheck,
  Copy,
  Check,
  Save,
  CreditCard,
  Eye,
  EyeOff,
  RefreshCw,
  Zap,
} from "lucide-react";

export default function CMSSettingsView({
  darkMode = false,
}) {
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedPub, setCopiedPub] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [showPrimaryKey, setShowPrimaryKey] = useState(false);
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);
  const [paymentSaved, setPaymentSaved] = useState(false);
  const [testStatus, setTestStatus] = useState("idle"); // "idle" | "testing" | "success" | "error"

  const [syncInterval, setSyncInterval] = useState("15");
  const [retryAttempts, setRetryAttempts] = useState("3");
  const [savedSuccess, setSavedSuccess] = useState(false);

  const primaryApiKey = "cms_live_sec_892019842109841289";

  // Persistent Payment Gateway configuration (loaded safely from MongoDB; secrets NEVER returned in plaintext)
  const [paymentConfig, setPaymentConfig] = useState({
    provider: "stripe",
    environment: "live",
    secretKey: "",
    publishableKey: "",
    webhookSecret: "",
    secretKeyPreview: "",
    webhookSecretPreview: "",
    hasSecretKey: false,
    hasWebhookSecret: false,
    enabled: true,
    captureMode: "automatic",
  });

  useEffect(() => {
    apiGet("/api/settings/payment")
      .then((res) => {
        if (res?.success && res.payment) {
          setPaymentConfig((prev) => ({
            ...prev,
            ...res.payment,
            secretKey: res.payment.secretKeyPreview || "",
            webhookSecret: res.payment.webhookSecretPreview || "",
          }));
        }
      })
      .catch(() => {});
    apiGet("/api/settings/sync")
      .then((res) => {
        if (res?.success && res.syncConfig) {
          if (res.syncConfig.syncInterval) setSyncInterval(res.syncConfig.syncInterval);
          if (res.syncConfig.retryAttempts) setRetryAttempts(res.syncConfig.retryAttempts);
        }
      })
      .catch(() => {});
  }, []);

  const handleCopy = (text, field = "primary") => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    if (field === "primary") {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } else if (field === "secret") {
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    } else if (field === "pub") {
      setCopiedPub(true);
      setTimeout(() => setCopiedPub(false), 2000);
    } else if (field === "webhook") {
      setCopiedWebhook(true);
      setTimeout(() => setCopiedWebhook(false), 2000);
    }
  };

  const handleSavePaymentConfig = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    try {
      const res = await apiPut("/api/settings/payment", paymentConfig);
      if (res?.success && res.payment) {
        setPaymentConfig((prev) => ({
          ...prev,
          ...res.payment,
          secretKey: res.payment.secretKeyPreview || prev.secretKey,
          webhookSecret: res.payment.webhookSecretPreview || prev.webhookSecret,
        }));
      }
      window.dispatchEvent(new CustomEvent("cms_payment_credentials_updated", { detail: res?.payment || {} }));
      setPaymentSaved(true);
      setTimeout(() => setPaymentSaved(false), 3000);
    } catch (err) {
      console.error("Failed saving encrypted payment gateway config:", err);
    }
  };

  const handleTestConnection = async () => {
    setTestStatus("testing");
    try {
      const res = await apiPost("/api/settings/payment/test", { secretKey: paymentConfig.secretKey });
      setTestStatus(res?.success ? "success" : "error");
    } catch {
      setTestStatus("error");
    }
    setTimeout(() => setTestStatus("idle"), 3500);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await apiPut("/api/settings/sync", { syncInterval, retryAttempts });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch (err) {
      console.error("Failed saving sync settings:", err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl pb-16">
      {/* Page Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#0f172a]">
          Platform Settings
        </h1>
        <p className="text-xs md:text-sm text-[#475569] mt-1 font-medium">
          Configure synchronization frequencies, telemetry polling policies, and API keys.
        </p>
      </div>

      {/* Save Success Notice */}
      {savedSuccess && (
        <div className="clay-card p-3.5 bg-emerald-50/70 border-emerald-200 text-emerald-900 text-xs flex items-center gap-2.5 animate-in fade-in duration-150">
          <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" />
          <span className="font-semibold">
            Configuration saved successfully and synced across active worker threads.
          </span>
        </div>
      )}

      {/* 2. API Security & Gateway Authentication */}
      <div className="clay-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Key className="w-4 h-4 text-[#0f172a]" />
          <div>
            <h3 className="font-bold text-sm tracking-tight text-[#0f172a]">
              Platform Gateway API Credentials
            </h3>
            <span className="text-xs text-[#64748b]">
              Cryptographic keys for authenticated REST API multi-store synchronization
            </span>
          </div>
        </div>

        <div className="space-y-3.5 mt-4 text-xs">
          <div>
            <label className="font-semibold block text-[#0f172a] mb-1.5 tracking-tight">
              Primary Client Integration API Key
            </label>
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1">
                <input
                  type={showPrimaryKey ? "text" : "password"}
                  readOnly
                  value={primaryApiKey}
                  className="clay-inset w-full px-3.5 py-2.5 pr-10 text-[#0f172a] font-mono text-xs select-all outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPrimaryKey(!showPrimaryKey)}
                  title={showPrimaryKey ? "Hide key" : "Show key"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#64748b] hover:text-[#0f172a] transition-colors"
                >
                  {showPrimaryKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(primaryApiKey, "primary")}
                className="clay-btn px-3.5 py-2.5 text-[#0f172a] font-semibold text-xs flex items-center gap-1.5 shrink-0"
              >
                {copiedKey ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#64748b]" />
                )}
                <span>{copiedKey ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <p className="text-[11px] text-[#64748b] mt-1.5">
              Secures all cross-domain telemetry and real-time order notifications.
            </p>
          </div>
        </div>
      </div>

      {/* 2.5 Payment Gateway API Credentials & CMS Control */}
      <div className="clay-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#0f172a]" />
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="font-bold text-sm tracking-tight text-[#0f172a]">
                  Payment Gateway API Credentials
                </h3>
                <span className="clay-pill text-[11px] font-semibold text-[#0f172a]">
                  {paymentConfig.enabled
                    ? paymentConfig.environment === "live" ? "Production Live" : "Sandbox Test"
                    : "Disabled"}
                </span>
              </div>
              <span className="text-xs text-[#64748b]">
                Secure payment API keys & credentials for processing checkout orders and controlling CMS sites
              </span>
            </div>
          </div>

          {/* Quick Save Button */}
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={handleSavePaymentConfig}
              className={`clay-btn-primary px-3.5 py-2 font-semibold text-xs flex items-center gap-1.5 ${
                paymentSaved ? "bg-emerald-600 border-emerald-700 text-white" : ""
              }`}
            >
              {paymentSaved ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved to CMS</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Payment API</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Configuration Form Body */}
        <div className="space-y-4 text-xs">
          {/* Provider Selection & Environment Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#d8e1ea]">
            <div>
              <label className="font-semibold block mb-1.5 tracking-tight text-[#0f172a]">
                Payment Gateway Provider
              </label>
              <select
                value={paymentConfig.provider}
                onChange={(e) => setPaymentConfig({ ...paymentConfig, provider: e.target.value })}
                className="clay-inset w-full px-3.5 py-2.5 text-xs text-[#0f172a] font-medium outline-none cursor-pointer"
              >
                <option value="stripe">Stripe (Cards, Apple Pay, Google Pay, Global)</option>
                <option value="razorpay">Razorpay (UPI, Netbanking, Cards, EMI)</option>
                <option value="paypal">PayPal Commerce Gateway</option>
                <option value="square">Square Payments</option>
                <option value="custom">Custom Payment API / Webhook</option>
              </select>
            </div>

            <div>
              <label className="font-semibold block mb-1.5 tracking-tight text-[#0f172a]">
                Operating Environment
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentConfig({ ...paymentConfig, environment: "live" })}
                  className={`flex-1 py-2 px-3 font-semibold text-xs transition-all ${
                    paymentConfig.environment === "live"
                      ? "clay-btn-primary"
                      : "clay-btn text-[#64748b]"
                  }`}
                >
                  Live Mode
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentConfig({ ...paymentConfig, environment: "test" })}
                  className={`flex-1 py-2 px-3 font-semibold text-xs transition-all ${
                    paymentConfig.environment === "test"
                      ? "clay-btn-primary"
                      : "clay-btn text-[#64748b]"
                  }`}
                >
                  Sandbox / Test
                </button>
              </div>
            </div>
          </div>

          {/* Primary Secret API Key */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold block tracking-tight text-[#0f172a]">
                Primary Secret API Key
              </label>
              <span className="text-[11px] text-[#64748b]">
                {paymentConfig.provider === "stripe"
                  ? "Starts with sk_live_ or sk_test_"
                  : paymentConfig.provider === "razorpay"
                  ? "Key Secret from Dashboard"
                  : "Private Authentication API Key"}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1">
                <input
                  type={showSecretKey ? "text" : "password"}
                  value={paymentConfig.secretKey}
                  onChange={(e) => setPaymentConfig({ ...paymentConfig, secretKey: e.target.value })}
                  placeholder={paymentConfig.environment === "live" ? "sk_live_..." : "sk_test_..."}
                  className="clay-inset w-full px-3.5 py-2.5 pr-10 font-mono text-xs text-[#0f172a] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowSecretKey(!showSecretKey)}
                  title={showSecretKey ? "Hide key" : "Show key"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#64748b] hover:text-[#0f172a] transition-colors"
                >
                  {showSecretKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(paymentConfig.secretKey, "secret")}
                className="clay-btn px-3.5 py-2.5 text-[#0f172a] font-semibold text-xs flex items-center gap-1.5 shrink-0"
              >
                {copiedSecret ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#64748b]" />
                )}
                <span>{copiedSecret ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <p className="text-[11px] text-[#64748b] mt-1.5">
              Secures all cross-domain checkout charges, refund requests, and authenticated order callbacks.
            </p>
          </div>

          {/* Publishable / Client Integration Key */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold block tracking-tight text-[#0f172a]">
                Publishable Client API Key
              </label>
              <span className="text-[11px] text-[#64748b]">
                {paymentConfig.provider === "stripe" ? "Starts with pk_live_ or pk_test_" : "Public Key ID"}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <input
                type="text"
                value={paymentConfig.publishableKey}
                onChange={(e) => setPaymentConfig({ ...paymentConfig, publishableKey: e.target.value })}
                placeholder={paymentConfig.environment === "live" ? "pk_live_..." : "pk_test_..."}
                className="clay-inset flex-1 px-3.5 py-2.5 font-mono text-xs text-[#0f172a] outline-none"
              />
              <button
                type="button"
                onClick={() => handleCopy(paymentConfig.publishableKey, "pub")}
                className="clay-btn px-3.5 py-2.5 text-[#0f172a] font-semibold text-xs flex items-center gap-1.5 shrink-0"
              >
                {copiedPub ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#64748b]" />
                )}
                <span>{copiedPub ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <p className="text-[11px] text-[#64748b] mt-1.5">
              Injected into published CMS site checkout modals for secure customer payment tokenization.
            </p>
          </div>

          {/* Webhook Signing Secret */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold block tracking-tight text-[#0f172a]">
                Webhook Signing Secret (Optional)
              </label>
              <span className="text-[11px] text-[#64748b]">
                Real-time transaction synchronization
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1">
                <input
                  type={showWebhookSecret ? "text" : "password"}
                  value={paymentConfig.webhookSecret}
                  onChange={(e) => setPaymentConfig({ ...paymentConfig, webhookSecret: e.target.value })}
                  placeholder="whsec_..."
                  className="clay-inset w-full px-3.5 py-2.5 pr-10 font-mono text-xs text-[#0f172a] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowWebhookSecret(!showWebhookSecret)}
                  title={showWebhookSecret ? "Hide secret" : "Show secret"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#64748b] hover:text-[#0f172a] transition-colors"
                >
                  {showWebhookSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(paymentConfig.webhookSecret, "webhook")}
                className="clay-btn px-3.5 py-2.5 text-[#0f172a] font-semibold text-xs flex items-center gap-1.5 shrink-0"
              >
                {copiedWebhook ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#64748b]" />
                )}
                <span>{copiedWebhook ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <p className="text-[11px] text-[#64748b] mt-1.5">
              Verifies instant webhook dispatch events (payment_intent.succeeded) to mark CMS orders as paid.
            </p>
          </div>

          {/* CMS Site Control & Test Connection */}
          <div className="pt-4 border-t border-[#d8e1ea] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={paymentConfig.enabled}
                onChange={(e) => setPaymentConfig({ ...paymentConfig, enabled: e.target.checked })}
                className="w-4 h-4 rounded accent-[#0f172a] cursor-pointer"
              />
              <span className="text-xs font-semibold text-[#0f172a]">
                Enable active payment processing across all published CMS websites
              </span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTestConnection}
                className="clay-btn px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5"
              >
                {testStatus === "testing" ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : testStatus === "success" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                )}
                <span>
                  {testStatus === "testing"
                    ? "Validating API..."
                    : testStatus === "success"
                    ? "API Key Valid & Connected"
                    : testStatus === "error"
                    ? "Key Format Invalid"
                    : "Test Connection"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Background Synchronization Polling Policy */}
      <form
        onSubmit={handleSave}
        className="clay-card p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-[#0f172a]" />
          <div>
            <h3 className="font-bold text-sm tracking-tight text-[#0f172a]">
              Automated Sync & Fallback Polling
            </h3>
            <span className="text-xs text-[#64748b]">
              Scheduled background polling and automated telemetry refreshes
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-xs">
          <div>
            <label className="font-semibold block text-[#0f172a] mb-1.5 tracking-tight">
              Synchronization Frequency
            </label>
            <select
              value={syncInterval}
              onChange={(e) => setSyncInterval(e.target.value)}
              className="clay-inset w-full px-3.5 py-2.5 text-[#0f172a] font-medium outline-none cursor-pointer"
            >
              <option value="5">Every 5 minutes (Real-time)</option>
              <option value="15">Every 15 minutes (Recommended)</option>
              <option value="30">Every 30 minutes</option>
              <option value="60">Hourly</option>
            </select>
          </div>

          <div>
            <label className="font-semibold block text-[#0f172a] mb-1.5 tracking-tight">
              Automatic Retry Attempts on 5xx Error
            </label>
            <select
              value={retryAttempts}
              onChange={(e) => setRetryAttempts(e.target.value)}
              className="clay-inset w-full px-3.5 py-2.5 text-[#0f172a] font-medium outline-none cursor-pointer"
            >
              <option value="1">1 Attempt</option>
              <option value="3">3 Attempts with Exponential Backoff</option>
              <option value="5">5 Attempts</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end mt-6 pt-4 border-t border-[#d8e1ea]">
          <button
            type="submit"
            className="clay-btn-primary inline-flex items-center gap-2 px-5 py-2.5 font-semibold text-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
