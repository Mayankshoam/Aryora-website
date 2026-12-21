"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Lock, ShieldCheck, Upload } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import {
  AYOR_PLANS,
  PLAN_CALCULATOR_BOUNDS,
  PLAN_TAGLINE,
  PlanId,
  calculatePlanSummary,
  clampPlanMonthlyAmount,
  formatPlanINR,
} from "@/config/plans";
import {
  ID_TYPE_LABELS,
  IdType,
  PlanEnrollmentFormInput,
  validateConsents,
  validateStepA,
  validateStepB,
  validateStepC,
} from "@/lib/planValidation";
import { maskLast4 } from "@/lib/plansCrypto";
import { trackEvent } from "@/lib/analytics/events";

interface PlanEnrollClientProps {
  initialPlan: PlanId;
  initialAmount: number;
}

interface SuccessResult {
  reference: string;
  planName: string;
  monthlyAmount: number;
  youPay: number;
  ayorAdds: number;
  totalCredit: number;
  maskedId: string;
  maskedBankAccount: string;
}

const STEPS = [
  { key: 0, label: "Step A", title: "Your plan" },
  { key: 1, label: "Step B", title: "About you" },
  { key: 2, label: "Step C", title: "Verify and refunds" },
  { key: 3, label: "Review", title: "Confirm & start" },
];

export default function PlanEnrollClient({
  initialPlan,
  initialAmount,
}: PlanEnrollClientProps) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<PlanEnrollmentFormInput>({
    planId: initialPlan,
    monthlyAmount: clampPlanMonthlyAmount(initialAmount),
    fullName: "",
    mobile: "",
    email: "",
    recipientName: "",
    recipientMobile: "",
    idType: "pan",
    idNumber: "",
    bankHolderName: "",
    bankAccountNumber: "",
    confirmBankAccountNumber: "",
    ifsc: "",
    consentTerms: false,
    consentPrivacy: false,
  });
  const [idFile, setIdFile] = useState<File | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const [successData, setSuccessData] = useState<SuccessResult | null>(null);

  const summary = calculatePlanSummary(form.planId, form.monthlyAmount);

  useEffect(() => {
    trackEvent("plan_enroll_start", {
      plan_id: initialPlan,
      monthly_amount: clampPlanMonthlyAmount(initialAmount),
    });
  }, [initialPlan, initialAmount]);

  useEffect(() => {
    setErrors({});
    setServerError(null);
  }, [step]);

  const focusFirstError = (errMap: Record<string, string>) => {
    const firstKey = Object.keys(errMap)[0];
    if (!firstKey) return;
    const idMap: Record<string, string> = {
      monthlyAmount: "enroll-monthly-number",
      fullName: "enroll-full-name",
      mobile: "enroll-mobile",
      email: "enroll-email",
      recipientName: "enroll-recipient-name",
      recipientMobile: "enroll-recipient-mobile",
      idType: "enroll-id-type",
      idNumber: "enroll-id-number",
      idDocument: "enroll-id-file",
      bankHolderName: "enroll-bank-holder",
      bankAccountNumber: "enroll-bank-account",
      confirmBankAccountNumber: "enroll-bank-confirm",
      ifsc: "enroll-ifsc",
      consentTerms: "enroll-consent-terms",
      consentPrivacy: "enroll-consent-privacy",
    };
    const targetId = idMap[firstKey];
    if (targetId) {
      requestAnimationFrame(() => {
        document.getElementById(targetId)?.focus();
      });
    }
  };

  const handleBlurField = (fieldName: string) => {
    let stepErrs: Record<string, string> = {};
    if (step === 0) stepErrs = validateStepA(form);
    else if (step === 1) stepErrs = validateStepB(form);
    else if (step === 2) {
      stepErrs = validateStepC(
        form,
        idFile ? { name: idFile.name, size: idFile.size, type: idFile.type } : null
      );
    }

    setErrors((prev) => {
      const next = { ...prev };
      if (stepErrs[fieldName]) {
        next[fieldName] = stepErrs[fieldName];
      } else {
        delete next[fieldName];
      }
      return next;
    });
  };

  const handleNext = () => {
    let stepErrs: Record<string, string> = {};
    if (step === 0) stepErrs = validateStepA(form);
    else if (step === 1) stepErrs = validateStepB(form);
    else if (step === 2) {
      stepErrs = validateStepC(
        form,
        idFile ? { name: idFile.name, size: idFile.size, type: idFile.type } : null
      );
    }

    if (Object.keys(stepErrs).length > 0) {
      setErrors(stepErrs);
      focusFirstError(stepErrs);
      return;
    }

    setErrors({});
    trackEvent("plan_enroll_step_completed", {
      step: STEPS[step]?.label || String(step),
      plan_id: form.planId,
    });
    setStep((s) => Math.min(3, s + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current) return;

    const allErrors = {
      ...validateStepA(form),
      ...validateStepB(form),
      ...validateStepC(
        form,
        idFile ? { name: idFile.name, size: idFile.size, type: idFile.type } : null
      ),
      ...validateConsents(form),
    };

    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      focusFirstError(allErrors);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setServerError(null);

    try {
      const fd = new FormData();
      fd.set("planId", form.planId);
      fd.set("monthlyAmount", String(form.monthlyAmount));
      fd.set("fullName", form.fullName.trim());
      fd.set("mobile", form.mobile.trim());
      fd.set("email", form.email.trim());
      fd.set("recipientName", form.recipientName.trim());
      fd.set("recipientMobile", form.recipientMobile.trim());
      fd.set("idType", form.idType);
      fd.set("idNumber", form.idNumber.trim());
      fd.set("bankHolderName", form.bankHolderName.trim());
      fd.set("bankAccountNumber", form.bankAccountNumber.replace(/\s+/g, ""));
      fd.set("confirmBankAccountNumber", form.confirmBankAccountNumber.replace(/\s+/g, ""));
      fd.set("ifsc", form.ifsc.trim().toUpperCase());
      fd.set("consentTerms", String(form.consentTerms));
      fd.set("consentPrivacy", String(form.consentPrivacy));
      fd.set("companyWebsite", honeypot);
      if (idFile) fd.set("idDocument", idFile);

      const res = await fetch("/api/plans/enroll", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();

      if (!res.ok || !json.ok) {
        if (json.fieldErrors && typeof json.fieldErrors === "object") {
          setErrors(json.fieldErrors);
          focusFirstError(json.fieldErrors);
        }
        setServerError(json.error || "Unable to complete enrolment. Please check your entries.");
        return;
      }

      trackEvent("plan_enroll_success", {
        plan_id: form.planId,
        monthly_amount: form.monthlyAmount,
        reference: String(json.reference || ""),
      });
      setSuccessData(json as SuccessResult);
    } catch {
      setServerError("Network error while booking your plan. Please try again.");
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (successData) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-8 py-12 md:py-20 space-y-8">
        <Breadcrumbs
          items={[
            { label: "Ayor Plans", href: "/plans" },
            { label: "Enrolment Confirmed" },
          ]}
        />

        <div className="bg-white border border-[#0E382B]/40 rounded-2xl p-6 sm:p-10 space-y-6 shadow-sm">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-[#0E382B]">
            <ShieldCheck size={16} />
            <span>Plan Booked</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl text-[#111111] font-medium leading-tight">
            Welcome to Ayor. Your plan is booked.
          </h1>
          <p className="text-sm sm:text-base text-[#2E2E2E] leading-relaxed max-w-[70ch]">
            Welcome to Ayor. Your plan is booked. We have sent your plan details and first instalment link to your mobile and email.
          </p>

          <div className="bg-[#FAF7F2] border border-[#EAE5DE] rounded-xl p-5 grid sm:grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-[#404040] uppercase tracking-wider text-[10px] font-semibold">
                Plan Reference Number
              </p>
              <p className="font-mono text-base font-bold text-[#0E382B] mt-0.5">
                {successData.reference}
              </p>
            </div>
            <div>
              <p className="text-[#404040] uppercase tracking-wider text-[10px] font-semibold">
                Selected Plan
              </p>
              <p className="font-semibold text-sm text-[#111111] mt-0.5">
                {successData.planName} · {formatPlanINR(successData.monthlyAmount)}/mo
              </p>
            </div>
            <div>
              <p className="text-[#404040] uppercase tracking-wider text-[10px] font-semibold">
                Verified ID (Masked)
              </p>
              <p className="font-mono text-sm text-[#111111] mt-0.5">{successData.maskedId}</p>
            </div>
            <div>
              <p className="text-[#404040] uppercase tracking-wider text-[10px] font-semibold">
                Refund Bank Account (Masked)
              </p>
              <p className="font-mono text-sm text-[#111111] mt-0.5">
                {successData.maskedBankAccount}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold transition-colors"
            >
              Explore Jewellery
            </Link>
            <Link
              href="/customize"
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl border border-[#DDD8D0] bg-white hover:border-[#0E382B] text-[#111111] text-xs uppercase tracking-wider font-semibold transition-colors"
            >
              Open 3D Ring Studio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-content mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-14 space-y-8">
      <Breadcrumbs
        items={[
          { label: "Ayor Plans", href: "/plans" },
          { label: "Enrol" },
        ]}
      />

      <div className="max-w-[70ch] space-y-2">
        <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#7A4B33]">
          {PLAN_TAGLINE}
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl text-[#111111] font-medium leading-tight">
          Enrol in {AYOR_PLANS[form.planId].name}
        </h1>
      </div>

      {/* Progress Indicator */}
      <nav aria-label="Enrolment progress" className="grid grid-cols-4 gap-2 sm:gap-3">
        {STEPS.map((s) => {
          const isCurrent = step === s.key;
          const isCompleted = step > s.key;
          return (
            <button
              key={s.key}
              type="button"
              disabled={s.key > step}
              onClick={() => {
                if (s.key <= step) setStep(s.key);
              }}
              className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-left transition-colors duration-200 ${
                isCurrent
                  ? "border-[#0E382B] bg-[#0E382B] text-white"
                  : isCompleted
                  ? "border-[#0E382B]/40 bg-[#FAF7F2] text-[#111111] cursor-pointer"
                  : "border-[#EAE5DE] bg-white text-[#525252] cursor-default"
              }`}
            >
              <span className="block text-[10px] uppercase tracking-wider font-semibold">
                {isCompleted ? "Done · " : ""}
                {s.label}
              </span>
              <span className="block font-serif text-sm sm:text-base font-medium truncate">
                {s.title}
              </span>
            </button>
          );
        })}
      </nav>

      <form onSubmit={handleSubmit} noValidate className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Main Step Card */}
        <div className="lg:col-span-8 bg-white border border-[#DDD8D0] rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Honeypot field hidden from human users */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="enroll-honeypot">Company Website</label>
            <input
              id="enroll-honeypot"
              name="companyWebsite"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          {serverError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-300 text-xs sm:text-sm text-[#8F1D1D] font-medium"
            >
              {serverError}
            </div>
          )}

          {/* STEP A: YOUR PLAN */}
          {step === 0 && (
            <div className="space-y-6">
              <h2 className="font-serif text-2xl text-[#111111]">Step A: Your plan</h2>

              <div className="grid sm:grid-cols-2 gap-4" role="radiogroup" aria-label="Choose plan">
                {(["glow", "heirloom"] as PlanId[]).map((id) => {
                  const p = AYOR_PLANS[id];
                  const active = form.planId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setForm((prev) => ({ ...prev, planId: id }))}
                      className={`min-h-[56px] p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? "border-[#0E382B] bg-[#FAF7F2] ring-1 ring-[#0E382B]"
                          : "border-[#DDD8D0] bg-white hover:border-[#0E382B]"
                      }`}
                    >
                      <span className="block font-serif text-lg font-medium text-[#111111]">
                        {p.name}
                      </span>
                      <span className="block text-xs text-[#2E2E2E] mt-1">
                        {p.bonusDescription}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label
                    htmlFor="enroll-monthly-number"
                    className="text-xs uppercase tracking-wider font-semibold text-[#111111]"
                  >
                    Monthly Instalment (₹2,000 – ₹25,000)
                  </label>
                  <div className="flex items-center border border-[#DDD8D0] rounded-xl px-3 min-h-[44px]">
                    <span className="text-sm font-medium text-[#2E2E2E] mr-1">₹</span>
                    <input
                      id="enroll-monthly-number"
                      name="monthlyAmount"
                      type="number"
                      min={PLAN_CALCULATOR_BOUNDS.min}
                      max={PLAN_CALCULATOR_BOUNDS.max}
                      step={PLAN_CALCULATOR_BOUNDS.step}
                      value={form.monthlyAmount}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          monthlyAmount: Number(e.target.value) || PLAN_CALCULATOR_BOUNDS.min,
                        }))
                      }
                      onBlur={() => {
                        setForm((prev) => ({
                          ...prev,
                          monthlyAmount: clampPlanMonthlyAmount(prev.monthlyAmount),
                        }));
                        handleBlurField("monthlyAmount");
                      }}
                      className="w-24 text-sm font-semibold text-[#111111] bg-transparent focus:outline-none"
                    />
                  </div>
                </div>

                <label htmlFor="enroll-monthly-slider" className="sr-only">
                  Monthly amount slider
                </label>
                <input
                  id="enroll-monthly-slider"
                  name="monthlyAmountSlider"
                  type="range"
                  min={PLAN_CALCULATOR_BOUNDS.min}
                  max={PLAN_CALCULATOR_BOUNDS.max}
                  step={PLAN_CALCULATOR_BOUNDS.step}
                  value={clampPlanMonthlyAmount(form.monthlyAmount)}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, monthlyAmount: Number(e.target.value) }))
                  }
                  className="w-full h-2 rounded-full bg-[#EAE5DE] accent-[#0E382B] cursor-pointer"
                />
                {errors.monthlyAmount && (
                  <p className="text-xs text-[#9E1C1C]" role="alert">
                    {errors.monthlyAmount}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP B: ABOUT YOU */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl text-[#111111]">Step B: About you</h2>

              <div>
                <label
                  htmlFor="enroll-full-name"
                  className="block text-xs uppercase tracking-wider font-semibold text-[#111111] mb-1.5"
                >
                  Full Name (as on photo ID)
                </label>
                <input
                  id="enroll-full-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                  onBlur={() => handleBlurField("fullName")}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DDD8D0] text-sm text-[#111111] bg-white"
                />
                {errors.fullName && (
                  <p className="text-xs text-[#9E1C1C] mt-1" role="alert">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="enroll-mobile"
                    className="block text-xs uppercase tracking-wider font-semibold text-[#111111] mb-1.5"
                  >
                    Mobile Number (10-digit Indian)
                  </label>
                  <input
                    id="enroll-mobile"
                    name="mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={13}
                    required
                    value={form.mobile}
                    onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
                    onBlur={() => handleBlurField("mobile")}
                    placeholder="9876543210"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DDD8D0] text-sm text-[#111111] bg-white"
                  />
                  {errors.mobile && (
                    <p className="text-xs text-[#9E1C1C] mt-1" role="alert">
                      {errors.mobile}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="enroll-email"
                    className="block text-xs uppercase tracking-wider font-semibold text-[#111111] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="enroll-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    onBlur={() => handleBlurField("email")}
                    placeholder="you@example.com"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DDD8D0] text-sm text-[#111111] bg-white"
                  />
                  {errors.email && (
                    <p className="text-xs text-[#9E1C1C] mt-1" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              {form.planId === "heirloom" && (
                <div className="pt-4 border-t border-[#EAE5DE] space-y-4">
                  <p className="text-xs uppercase tracking-wider font-semibold text-[#7A4B33]">
                    Heirloom Gift Recipient Details
                  </p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="enroll-recipient-name"
                        className="block text-xs uppercase tracking-wider font-semibold text-[#111111] mb-1.5"
                      >
                        Gift Recipient Name
                      </label>
                      <input
                        id="enroll-recipient-name"
                        name="recipientName"
                        type="text"
                        required
                        value={form.recipientName}
                        onChange={(e) => setForm((p) => ({ ...p, recipientName: e.target.value }))}
                        onBlur={() => handleBlurField("recipientName")}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DDD8D0] text-sm text-[#111111] bg-white"
                      />
                      {errors.recipientName && (
                        <p className="text-xs text-[#9E1C1C] mt-1" role="alert">
                          {errors.recipientName}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="enroll-recipient-mobile"
                        className="block text-xs uppercase tracking-wider font-semibold text-[#111111] mb-1.5"
                      >
                        Gift Recipient Mobile
                      </label>
                      <input
                        id="enroll-recipient-mobile"
                        name="recipientMobile"
                        type="tel"
                        inputMode="numeric"
                        maxLength={13}
                        required
                        value={form.recipientMobile}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, recipientMobile: e.target.value }))
                        }
                        onBlur={() => handleBlurField("recipientMobile")}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DDD8D0] text-sm text-[#111111] bg-white"
                      />
                      {errors.recipientMobile && (
                        <p className="text-xs text-[#9E1C1C] mt-1" role="alert">
                          {errors.recipientMobile}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP C: VERIFY AND REFUNDS */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <h2 className="font-serif text-2xl text-[#111111]">Step C: Verify and refunds</h2>
                <p className="text-xs sm:text-sm text-[#2E2E2E] bg-[#FAF7F2] border border-[#EAE5DE] rounded-xl p-3.5 leading-relaxed">
                  Ayor is not a bank. We need your ID to verify you and your bank details only to send any refund safely.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="enroll-id-type"
                    className="block text-xs uppercase tracking-wider font-semibold text-[#111111] mb-1.5"
                  >
                    Photo ID Type
                  </label>
                  <select
                    id="enroll-id-type"
                    name="idType"
                    value={form.idType}
                    onChange={(e) => setForm((p) => ({ ...p, idType: e.target.value as IdType }))}
                    onBlur={() => handleBlurField("idType")}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DDD8D0] text-sm text-[#111111] bg-white"
                  >
                    {Object.entries(ID_TYPE_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="enroll-id-number"
                    className="block text-xs uppercase tracking-wider font-semibold text-[#111111] mb-1.5"
                  >
                    ID Number (Encrypted)
                  </label>
                  <input
                    id="enroll-id-number"
                    name="idNumber"
                    type="text"
                    autoComplete="off"
                    required
                    value={form.idNumber}
                    onChange={(e) => setForm((p) => ({ ...p, idNumber: e.target.value }))}
                    onBlur={() => handleBlurField("idNumber")}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DDD8D0] text-sm text-[#111111] bg-white uppercase"
                  />
                  {errors.idNumber && (
                    <p className="text-xs text-[#9E1C1C] mt-1" role="alert">
                      {errors.idNumber}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="enroll-id-file"
                  className="block text-xs uppercase tracking-wider font-semibold text-[#111111] mb-1.5"
                >
                  Upload Photo ID (JPG, PNG, or PDF · max 5 MB)
                </label>
                <div className="border border-dashed border-[#C5BFB3] rounded-xl p-4 bg-[#FAF7F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs text-[#2E2E2E]">
                    <Upload size={16} className="text-[#0E382B] shrink-0" />
                    <span>{idFile ? `${idFile.name} (${Math.round(idFile.size / 1024)} KB)` : "No file selected"}</span>
                  </div>
                  <input
                    id="enroll-id-file"
                    name="idDocument"
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setIdFile(file);
                      setTimeout(() => handleBlurField("idDocument"), 0);
                    }}
                    className="text-xs text-[#111111] file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border file:border-[#DDD8D0] file:bg-white file:text-xs file:font-semibold file:text-[#111111] cursor-pointer"
                  />
                </div>
                {errors.idDocument && (
                  <p className="text-xs text-[#9E1C1C] mt-1" role="alert">
                    {errors.idDocument}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-[#EAE5DE] space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="enroll-bank-holder"
                      className="block text-xs uppercase tracking-wider font-semibold text-[#111111] mb-1.5"
                    >
                      Bank Account Holder Name
                    </label>
                    <input
                      id="enroll-bank-holder"
                      name="bankHolderName"
                      type="text"
                      autoComplete="name"
                      required
                      value={form.bankHolderName}
                      onChange={(e) => setForm((p) => ({ ...p, bankHolderName: e.target.value }))}
                      onBlur={() => handleBlurField("bankHolderName")}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DDD8D0] text-sm text-[#111111] bg-white"
                    />
                    {errors.bankHolderName && (
                      <p className="text-xs text-[#9E1C1C] mt-1" role="alert">
                        {errors.bankHolderName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-ifsc"
                      className="block text-xs uppercase tracking-wider font-semibold text-[#111111] mb-1.5"
                    >
                      IFSC Code (11 characters)
                    </label>
                    <input
                      id="enroll-ifsc"
                      name="ifsc"
                      type="text"
                      maxLength={11}
                      autoComplete="off"
                      required
                      value={form.ifsc}
                      onChange={(e) => setForm((p) => ({ ...p, ifsc: e.target.value.toUpperCase() }))}
                      onBlur={() => handleBlurField("ifsc")}
                      placeholder="SBIN0001234"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DDD8D0] text-sm text-[#111111] bg-white uppercase font-mono"
                    />
                    {errors.ifsc && (
                      <p className="text-xs text-[#9E1C1C] mt-1" role="alert">
                        {errors.ifsc}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="enroll-bank-account"
                      className="block text-xs uppercase tracking-wider font-semibold text-[#111111] mb-1.5"
                    >
                      Bank Account Number
                    </label>
                    <input
                      id="enroll-bank-account"
                      name="bankAccountNumber"
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      required
                      value={form.bankAccountNumber}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, bankAccountNumber: e.target.value }))
                      }
                      onBlur={() => handleBlurField("bankAccountNumber")}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DDD8D0] text-sm text-[#111111] bg-white font-mono"
                    />
                    {errors.bankAccountNumber && (
                      <p className="text-xs text-[#9E1C1C] mt-1" role="alert">
                        {errors.bankAccountNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-bank-confirm"
                      className="block text-xs uppercase tracking-wider font-semibold text-[#111111] mb-1.5"
                    >
                      Confirm Bank Account Number
                    </label>
                    <input
                      id="enroll-bank-confirm"
                      name="confirmBankAccountNumber"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      required
                      value={form.confirmBankAccountNumber}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, confirmBankAccountNumber: e.target.value }))
                      }
                      onBlur={() => handleBlurField("confirmBankAccountNumber")}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DDD8D0] text-sm text-[#111111] bg-white font-mono"
                    />
                    {errors.confirmBankAccountNumber && (
                      <p className="text-xs text-[#9E1C1C] mt-1" role="alert">
                        {errors.confirmBankAccountNumber}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: REVIEW & CONSENTS */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-serif text-2xl text-[#111111]">Review your enrolment</h2>

              <div className="bg-[#FAF7F2] border border-[#EAE5DE] rounded-xl p-5 grid sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[#404040] block">Plan &amp; Instalment</span>
                  <span className="font-semibold text-sm text-[#111111]">
                    {summary.planName} · {formatPlanINR(summary.monthlyAmount)}/month
                  </span>
                </div>
                <div>
                  <span className="text-[#404040] block">Customer</span>
                  <span className="font-semibold text-sm text-[#111111]">
                    {form.fullName} · {form.mobile}
                  </span>
                </div>
                <div>
                  <span className="text-[#404040] block">Photo ID (Masked)</span>
                  <span className="font-semibold text-sm text-[#111111]">
                    {ID_TYPE_LABELS[form.idType]} · {maskLast4(form.idNumber)}
                  </span>
                </div>
                <div>
                  <span className="text-[#404040] block">Refund Bank Account (Masked)</span>
                  <span className="font-semibold text-sm text-[#111111]">
                    {maskLast4(form.bankAccountNumber)} · {form.ifsc}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    id="enroll-consent-terms"
                    name="consentTerms"
                    type="checkbox"
                    checked={form.consentTerms}
                    onChange={(e) => setForm((p) => ({ ...p, consentTerms: e.target.checked }))}
                    className="mt-1 h-4 w-4 accent-[#0E382B] shrink-0"
                  />
                  <span className="text-xs sm:text-sm text-[#111111] leading-relaxed">
                    I have read and accept the{" "}
                    <Link href="/plans/terms" target="_blank" className="underline font-semibold text-[#0E382B]">
                      Terms and Conditions
                    </Link>{" "}
                    of the Ayor Glow Plan and Ayor Heirloom Gift.
                  </span>
                </label>
                {errors.consentTerms && (
                  <p className="text-xs text-[#9E1C1C]" role="alert">
                    {errors.consentTerms}
                  </p>
                )}

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    id="enroll-consent-privacy"
                    name="consentPrivacy"
                    type="checkbox"
                    checked={form.consentPrivacy}
                    onChange={(e) => setForm((p) => ({ ...p, consentPrivacy: e.target.checked }))}
                    className="mt-1 h-4 w-4 accent-[#0E382B] shrink-0"
                  />
                  <span className="text-xs sm:text-sm text-[#111111] leading-relaxed">
                    I agree that Ayor may collect and store my ID and bank details only to verify my identity, process refunds and meet legal duties. I understand I can ask for them to be deleted when Ayor no longer needs them by law.
                  </span>
                </label>
                {errors.consentPrivacy && (
                  <p className="text-xs text-[#9E1C1C]" role="alert">
                    {errors.consentPrivacy}
                  </p>
                )}
              </div>

              <p className="text-xs text-[#404040] flex items-start gap-2">
                <Lock size={14} className="shrink-0 mt-0.5 text-[#0E382B]" />
                <span>
                  Your ID number and bank account number are encrypted with AES-256-GCM before storage and your ID document is stored in a private bucket. Write to us anytime to request deletion once legal retention obligations end.
                </span>
              </p>
            </div>
          )}

          {/* Step Navigation Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EAE5DE]">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#DDD8D0] hover:border-[#111111] text-xs uppercase tracking-wider font-semibold text-[#111111] cursor-pointer"
              >
                Back
              </button>
            ) : (
              <Link
                href="/plans"
                className="min-h-[44px] inline-flex items-center px-3 text-xs uppercase tracking-wider font-semibold text-[#404040] hover:text-[#111111]"
              >
                ← Back to Plans
              </Link>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[48px] px-7 py-3 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer"
              >
                Continue
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="min-h-[48px] px-8 py-3 rounded-xl bg-[#0E382B] hover:bg-[#144636] disabled:opacity-60 text-white text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Check size={15} />
                <span>{isSubmitting ? "Booking your plan..." : "Start my plan"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Plan Summary Sidebar */}
        <aside className="lg:col-span-4 bg-[#FAF7F2] border border-[#DDD8D0] rounded-2xl p-6 space-y-5 lg:sticky lg:top-24">
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#7A4B33]">
            Live Plan Summary
          </p>
          <h3 className="font-serif text-2xl text-[#111111] font-medium">{summary.planName}</h3>

          <dl className="space-y-3 text-xs border-y border-[#EAE5DE] py-4">
            <div className="flex justify-between">
              <dt className="text-[#404040]">Monthly instalment</dt>
              <dd className="font-semibold text-[#111111]">{formatPlanINR(summary.monthlyAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#404040]">Duration</dt>
              <dd className="font-semibold text-[#111111]">{summary.months} months</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#404040]">You pay</dt>
              <dd className="font-semibold text-[#111111]">{formatPlanINR(summary.youPay)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#404040]">Ayor adds</dt>
              <dd className="font-semibold text-[#0E382B]">{formatPlanINR(summary.ayorAdds)}</dd>
            </div>
          </dl>

          <div className="flex items-baseline justify-between">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#111111]">
              Your jewellery credit
            </span>
            <span className="font-serif text-2xl font-medium text-[#0E382B]">
              {formatPlanINR(summary.totalCredit)}
            </span>
          </div>

          <p className="text-[11px] text-[#404040] leading-relaxed">
            Bonus applies to making charges and diamond value. Full refund of paid amount if no purchase within 1 year (without bonus).
          </p>
        </aside>
      </form>
    </div>
  );
}
