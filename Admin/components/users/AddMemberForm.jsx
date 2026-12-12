"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Calendar, RefreshCw } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import { createMember } from "@/lib/api/users";
import { cn } from "@/lib/utils";
import AlertBox from "../ui/AlertBox";

const MEMBERSHIP_PLANS = [
  { value: "Monthly", days: 30 },
  { value: "Quarterly", days: 90 },
  { value: "Half Yearly", days: 180 },
  { value: "Yearly", days: 365 },
];

const PLAN_DAYS = Object.fromEntries(MEMBERSHIP_PLANS.map((p) => [p.value, p.days]));
const GENDERS = ["Male", "Female", "Other"];

const INITIAL_VALUES = {
  fullName: "",
  email: "",
  phoneNumber: "",
  age: "",
  gender: "",
  healthIssue: "",
  paymentSentName: "",
  membershipType: "Monthly",
  membershipPrice: "",
};

const FIELD_ORDER = [
  "fullName",
  "email",
  "phoneNumber",
  "age",
  "gender",
  "healthIssue",
  "paymentSentName",
  "membershipType",
  "membershipPrice",
];

function sanitizePhone(raw) {
  let digits = String(raw ?? "").replace(/[\s\-()]/g, "");
  if (digits.startsWith("+91")) digits = digits.slice(3);
  else if (digits.startsWith("91") && digits.length === 12) digits = digits.slice(2);
  return digits;
}

function normalizeFullName(raw) {
  return String(raw ?? "").trim().replace(/\s+/g, " ");
}

function validateField(name, value) {
  switch (name) {
    case "fullName": {
      const cleaned = normalizeFullName(value);
      if (!cleaned) return "Full Name is required.";
      if (cleaned.length < 2) return "Full Name must be at least 2 characters.";
      return "";
    }
    case "email": {
      const cleaned = String(value ?? "").trim().toLowerCase();
      if (!cleaned) return "Email is required.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
        return "Enter a valid email address.";
      }
      return "";
    }
    case "phoneNumber": {
      const digits = sanitizePhone(value);
      if (!digits) return "Phone Number is required.";
      if (!/^[6-9]\d{9}$/.test(digits)) {
        return "Enter a valid 10-digit Indian mobile number starting with 6–9.";
      }
      return "";
    }
    case "membershipType": {
      if (!PLAN_DAYS[value]) return "Select a valid membership plan.";
      return "";
    }
    case "membershipPrice": {
      const trimmed = String(value ?? "").trim();
      if (!trimmed) return "Price is required.";
      const num = Number(trimmed);
      if (!Number.isFinite(num) || num <= 0) return "Price must be a number greater than 0.";
      return "";
    }
    case "age": {
      const trimmed = String(value ?? "").trim();
      if (!trimmed) return "";
      const num = Number(trimmed);
      if (!Number.isInteger(num) || num < 1 || num > 120) {
        return "Age must be a whole number between 1 and 120.";
      }
      return "";
    }
    case "gender": {
      if (!value) return "";
      if (!GENDERS.includes(value)) return "Select Male, Female, or Other.";
      return "";
    }
    default:
      return "";
  }
}

function validateAll(values) {
  const errors = {};
  for (const field of FIELD_ORDER) {
    const message = validateField(field, values[field]);
    if (message) errors[field] = message;
  }
  return errors;
}

function buildPayload(values) {
  const payload = {
    fullName: normalizeFullName(values.fullName),
    email: values.email.trim().toLowerCase(),
    phoneNumber: sanitizePhone(values.phoneNumber),
    membershipType: values.membershipType,
    membershipPrice: Number(values.membershipPrice),
  };

  if (String(values.age).trim() !== "") {
    payload.age = Number(values.age);
  }
  if (values.gender) {
    payload.gender = values.gender;
  }
  const healthIssue = values.healthIssue.trim();
  if (healthIssue) {
    payload.healthIssue = healthIssue;
  }
  const paymentSentName = values.paymentSentName.trim();
  if (paymentSentName) {
    payload.paymentSentName = paymentSentName;
  }

  return payload;
}

function formatIstDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function getMembershipPreview(membershipType) {
  const days = PLAN_DAYS[membershipType] ?? 30;
  const start = new Date();
  const expiry = new Date(start.getTime() + days * 24 * 60 * 60 * 1000);
  return {
    startsOn: formatIstDate(start),
    expiresOn: formatIstDate(expiry),
    days,
  };
}

export default function AddMemberForm() {
  const router = useRouter();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fieldRefs = useRef({});
  const submittingRef = useRef(false);

  const isDirty = useMemo(
    () =>
      Object.keys(INITIAL_VALUES).some(
        (key) => String(values[key]) !== String(INITIAL_VALUES[key]),
      ),
    [values],
  );

  const preview = useMemo(
    () => getMembershipPreview(values.membershipType),
    [values.membershipType],
  );

  const focusField = useCallback((fieldName) => {
    const el = fieldRefs.current[fieldName];
    if (el && typeof el.focus === "function") {
      el.focus();
    }
  }, []);

  useEffect(() => {
    focusField("fullName");
  }, [focusField]);

  const handleLeave = useCallback(() => {
    if (isSubmitting) return;
    if (isDirty) {
      const confirmed = window.confirm(
        "You have unsaved changes. Are you sure you want to leave?",
      );
      if (!confirmed) return;
    }
    router.push("/members");
  }, [isDirty, isSubmitting, router]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleLeave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleLeave]);

  const handleChange = (name, nextValue) => {
    setValues((prev) => ({ ...prev, [name]: nextValue }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (formError) setFormError(null);
  };

  const handleBlur = (name) => {
    const message = validateField(name, values[name]);
    setFieldErrors((prev) => {
      if (!message) {
        if (!prev[name]) return prev;
        const next = { ...prev };
        delete next[name];
        return next;
      }
      return { ...prev, [name]: message };
    });
  };

  const submitForm = async () => {
    if (submittingRef.current) return;

    const clientErrors = validateAll(values);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setFormError(null);
      const firstInvalid = FIELD_ORDER.find((key) => clientErrors[key]);
      if (firstInvalid) focusField(firstInvalid);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    try {
      const payload = buildPayload(values);
      const {member } = await createMember(payload);
      const createdName = member?.fullName || payload.fullName;
      setValues(INITIAL_VALUES);
      setFieldErrors({});
      setFormError(null);
      router.push(`/members?created=${encodeURIComponent(createdName)}`);
    } catch (error) {
      const status = error?.status ?? 0;
      const serverErrors = error?.errors;

      if ((status === 400 || status === 409) && serverErrors && typeof serverErrors === "object") {
        setFieldErrors(serverErrors);
        const firstServerField =
          FIELD_ORDER.find((key) => serverErrors[key]) ?? Object.keys(serverErrors)[0];
        if (firstServerField) focusField(firstServerField);
      } else if (status === 400 || status === 409) {
        setFormError({
          message: error?.message || "Please check the entered details and try again.",
          canRetry: false,
        });
      } else {
        setFormError({
          message: error?.message || "Something went wrong while creating the member.",
          canRetry: true,
        });
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitForm();
  };

  const inputBase =
    "w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-soft/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60";

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleLeave}
          disabled={isSubmitting}
          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back
        </button>
        <h1 className="text-xl font-semibold sm:text-2xl">Add Member</h1>
      </div>

      {formError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={18} aria-hidden="true" className="shrink-0" />
            <span>{formError.message}</span>
          </div>
          {formError.canRetry ? (
            <button
              type="button"
              onClick={submitForm}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-md border border-danger/40 bg-surface px-3 py-1 text-xs font-medium text-danger hover:bg-danger/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <RefreshCw size={13} aria-hidden="true" />
              Try again
            </button>
          ) : null}
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-6 rounded-md border border-line bg-surface p-5 sm:p-6"
      >
        {/* Member details */}
        <fieldset className="flex flex-col gap-4" disabled={isSubmitting}>
          <legend className="text-base font-semibold text-ink">Member details</legend>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="fullName" className="text-sm font-medium text-ink">
                Full Name <span className="text-danger">*</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.fullName = el;
                }}
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                value={values.fullName}
                onChange={(e) => handleChange("fullName", e.target.value)}
                onBlur={() => handleBlur("fullName")}
                aria-invalid={Boolean(fieldErrors.fullName)}
                aria-describedby={fieldErrors.fullName ? "fullName-error" : undefined}
                placeholder="e.g. Rahul Sharma"
                className={cn(inputBase, fieldErrors.fullName && "border-danger")}
              />
              {fieldErrors.fullName ? (
                <p id="fullName-error" className="text-xs text-danger">
                  {fieldErrors.fullName}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-medium text-ink">
                Email <span className="text-danger">*</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.email = el;
                }}
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={values.email}
                onChange={(e) => handleChange("email", e.target.value)}
                onBlur={() => handleBlur("email")}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                placeholder="rahul@example.com"
                className={cn(inputBase, fieldErrors.email && "border-danger")}
              />
              {fieldErrors.email ? (
                <p id="email-error" className="text-xs text-danger">
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="phoneNumber" className="text-sm font-medium text-ink">
                Phone Number <span className="text-danger">*</span>
              </label>
              <div
                className={cn(
                  "flex items-center overflow-hidden rounded-md border border-line bg-surface focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
                  fieldErrors.phoneNumber && "border-danger",
                )}
              >
                <span className="select-none border-r border-line bg-canvas px-3 py-2 text-sm text-ink-soft">
                  +91
                </span>
                <input
                  ref={(el) => {
                    fieldRefs.current.phoneNumber = el;
                  }}
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  required
                  value={values.phoneNumber}
                  onChange={(e) => handleChange("phoneNumber", e.target.value)}
                  onBlur={() => handleBlur("phoneNumber")}
                  aria-invalid={Boolean(fieldErrors.phoneNumber)}
                  aria-describedby={fieldErrors.phoneNumber ? "phoneNumber-error" : undefined}
                  placeholder="9876500010"
                  className="w-full bg-transparent px-3 py-2 text-sm text-ink placeholder:text-ink-soft/70 focus:outline-none"
                />
              </div>
              {fieldErrors.phoneNumber ? (
                <p id="phoneNumber-error" className="text-xs text-danger">
                  {fieldErrors.phoneNumber}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="age" className="text-sm font-medium text-ink">
                Age
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.age = el;
                }}
                id="age"
                name="age"
                type="number"
                min={1}
                max={120}
                step={1}
                value={values.age}
                onChange={(e) => handleChange("age", e.target.value)}
                onBlur={() => handleBlur("age")}
                aria-invalid={Boolean(fieldErrors.age)}
                aria-describedby={fieldErrors.age ? "age-error" : undefined}
                placeholder="Optional"
                className={cn(inputBase, fieldErrors.age && "border-danger")}
              />
              {fieldErrors.age ? (
                <p id="age-error" className="text-xs text-danger">
                  {fieldErrors.age}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <span id="gender-label" className="text-sm font-medium text-ink">
                Gender
              </span>
              <div
                role="group"
                aria-labelledby="gender-label"
                aria-describedby={fieldErrors.gender ? "gender-error" : undefined}
                className="grid grid-cols-3 gap-1.5"
              >
                {GENDERS.map((option, index) => {
                  const selected = values.gender === option;
                  return (
                    <button
                      key={option}
                      ref={
                        index === 0
                          ? (el) => {
                            fieldRefs.current.gender = el;
                          }
                          : undefined
                      }
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleChange("gender", selected ? "" : option)}
                      className={cn(
                        "rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                        selected
                          ? "border-teal bg-teal text-white"
                          : "border-line bg-surface text-ink hover:border-accent hover:text-accent",
                      )}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {fieldErrors.gender ? (
                <p id="gender-error" className="text-xs text-danger">
                  {fieldErrors.gender}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="healthIssue" className="text-sm font-medium text-ink">
                Health Issue
              </label>
              <textarea
                ref={(el) => {
                  fieldRefs.current.healthIssue = el;
                }}
                id="healthIssue"
                name="healthIssue"
                rows={3}
                value={values.healthIssue}
                onChange={(e) => handleChange("healthIssue", e.target.value)}
                onBlur={() => handleBlur("healthIssue")}
                aria-invalid={Boolean(fieldErrors.healthIssue)}
                aria-describedby={fieldErrors.healthIssue ? "healthIssue-error" : undefined}
                placeholder="Any injuries, allergies, or medical notes (optional)"
                className={cn(inputBase, "resize-y", fieldErrors.healthIssue && "border-danger")}
              />
              {fieldErrors.healthIssue ? (
                <p id="healthIssue-error" className="text-xs text-danger">
                  {fieldErrors.healthIssue}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="paymentSentName" className="text-sm font-medium text-ink">
                Payment Sent Name
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.paymentSentName = el;
                }}
                id="paymentSentName"
                name="paymentSentName"
                type="text"
                value={values.paymentSentName}
                onChange={(e) => handleChange("paymentSentName", e.target.value)}
                onBlur={() => handleBlur("paymentSentName")}
                aria-invalid={Boolean(fieldErrors.paymentSentName)}
                aria-describedby={
                  fieldErrors.paymentSentName ? "paymentSentName-error" : undefined
                }
                placeholder="UPI / bank sender name (optional)"
                className={cn(inputBase, fieldErrors.paymentSentName && "border-danger")}
              />
              {fieldErrors.paymentSentName ? (
                <p id="paymentSentName-error" className="text-xs text-danger">
                  {fieldErrors.paymentSentName}
                </p>
              ) : null}
            </div>
          </div>
        </fieldset>

        <hr className="border-line" />

        {/* Membership */}
        <fieldset className="flex flex-col gap-4" disabled={isSubmitting}>
          <legend className="text-base font-semibold text-ink">Membership</legend>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <span id="membershipType-label" className="text-sm font-medium text-ink">
                Membership Type <span className="text-danger">*</span>
              </span>
              <div
                role="group"
                aria-labelledby="membershipType-label"
                aria-describedby={
                  fieldErrors.membershipType ? "membershipType-error" : undefined
                }
                className="grid grid-cols-2 gap-2 sm:grid-cols-4"
              >
                {MEMBERSHIP_PLANS.map((plan, index) => {
                  const selected = values.membershipType === plan.value;
                  return (
                    <button
                      key={plan.value}
                      ref={
                        index === 0
                          ? (el) => {
                            fieldRefs.current.membershipType = el;
                          }
                          : undefined
                      }
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleChange("membershipType", plan.value)}
                      className={cn(
                        "rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                        selected
                          ? "border-teal bg-teal text-white"
                          : "border-line bg-surface text-ink hover:border-accent hover:text-accent",
                      )}
                    >
                      {plan.value}
                    </button>
                  );
                })}
              </div>
              {fieldErrors.membershipType ? (
                <p id="membershipType-error" className="text-xs text-danger">
                  {fieldErrors.membershipType}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="membershipPrice" className="text-sm font-medium text-ink">
                Price (₹) <span className="text-danger">*</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.membershipPrice = el;
                }}
                id="membershipPrice"
                name="membershipPrice"
                type="number"
                min={1}
                step="any"
                required
                value={values.membershipPrice}
                onChange={(e) => handleChange("membershipPrice", e.target.value)}
                onBlur={() => handleBlur("membershipPrice")}
                aria-invalid={Boolean(fieldErrors.membershipPrice)}
                aria-describedby={
                  fieldErrors.membershipPrice ? "membershipPrice-error" : undefined
                }
                placeholder="e.g. 1500"
                className={cn(inputBase, fieldErrors.membershipPrice && "border-danger")}
              />
              {fieldErrors.membershipPrice ? (
                <p id="membershipPrice-error" className="text-xs text-danger">
                  {fieldErrors.membershipPrice}
                </p>
              ) : null}
            </div>
          </div>

          {/* Read-only membership preview */}
          <div className="rounded-md border border-line bg-row-alt/60 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-teal">
              <Calendar size={14} aria-hidden="true" />
              Membership preview ({preview.days} days)
            </div>
            <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-ink-soft">Starts on</dt>
                <dd className="font-semibold text-ink">{preview.startsOn}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">Expires on</dt>
                <dd className="font-semibold text-ink">{preview.expiresOn}</dd>
              </div>
            </dl>
            <p className="mt-2.5 text-xs text-ink-soft">
              Final dates are calculated by the server.
            </p>
          </div>
        </fieldset>

        {/* Bottom actions */}
        <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleLeave}
            disabled={isSubmitting}
            className="inline-flex items-center justify-center rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-teal px-5 py-2 text-sm font-medium text-white hover:bg-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
          >
            {isSubmitting ? <Spinner className="h-4 w-4 border-white/40 border-t-white" /> : null}
            {isSubmitting ? "Submitting…" : "Submit"}
          </button>
        </div>
        
      </form>

      {formError ? (
  <AlertBox
    type="error"
    message={formError.message}
    onClose={() => setFormError(null)}
    action={
      formError.canRetry ? (
        <button
          type="button"
          onClick={submitForm}
          disabled={isSubmitting}
          className="inline-flex items-center gap-1.5 rounded-md border border-danger/40 bg-surface px-3 py-1 text-xs font-medium text-danger hover:bg-danger/10"
        >
          <RefreshCw size={13} aria-hidden="true" />
          Try again
        </button>
      ) : null
    }
  />
) : null}
    </section>
  );
}
