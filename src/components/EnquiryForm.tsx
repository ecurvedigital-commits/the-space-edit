"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { areaRanges, budgetRanges, parseEnquiry, propertyTypes, roomOptions, type FieldErrors } from "@/data/enquiry";
import { site, whatsappHref } from "@/data/site";
import LineIcon from "@/components/ui/LineIcon";

type Status = "idle" | "sending" | "sent" | "error";

const errorCopy: Record<string, string> = {
  not_configured: "Our enquiry inbox is not connected yet, so this message was not sent.",
  delivery_failed: "We could not deliver your message just now. Please try again in a minute.",
  rate_limited: "That is a few too many tries. Please wait a few minutes and try again.",
  too_fast: "That was quick! Please check your details and press send again.",
  network: "You seem to be offline. Please check your connection and try again.",
};

const inputCls =
  "w-full border-0 border-b border-fg/25 bg-transparent px-0 py-3 text-lg text-fg placeholder:text-fg/35 transition-colors focus:border-accent focus:outline-none focus:ring-0 aria-[invalid=true]:border-[#ffb3b3]";

function Field({ id, label, error, children, optional }: { id: string; label: string; error?: string; children: React.ReactNode; optional?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow block text-[0.62rem] text-brand">
        {label} {optional && <span className="normal-case tracking-normal text-fg/40">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-[#ffc2c2]">
          {error}
        </p>
      )}
    </div>
  );
}

export default function EnquiryForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const startedAt = useRef(0);
  const form = useRef<HTMLFormElement>(null);
  const live = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: fd.get("name"),
      phone: fd.get("phone"),
      city: fd.get("city"),
      propertyType: fd.get("propertyType"),
      rooms: fd.getAll("rooms"),
      area: fd.get("area"),
      budget: fd.get("budget"),
      message: fd.get("message"),
      company: fd.get("company"),
      startedAt: startedAt.current,
    };
    const { errors: errs } = parseEnquiry(payload);
    setErrors(errs);
    setServerError("");
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setStatus("sent");
        form.current?.reset();
        return;
      }
      if (json.fields) setErrors(json.fields);
      setServerError(errorCopy[json.error] ?? "Something went wrong. Please try again.");
      setStatus("error");
    } catch {
      setServerError(errorCopy.network);
      setStatus("error");
    }
  };

  useEffect(() => {
    if (status === "sent" || status === "error") live.current?.focus();
  }, [status]);

  const wa = whatsappHref();

  if (status === "sent") {
    return (
      <div ref={live} tabIndex={-1} role="status" className="flex min-h-[420px] flex-col items-start justify-center outline-none">
        <LineIcon name="tick" className="h-20 w-20 text-accent" />
        <h3 className="display mt-8 text-5xl">Thank you.</h3>
        <p className="mt-4 max-w-md text-lg text-fg/75">Your enquiry has reached us. We will call or message you within one working day to set up a consultation.</p>
        <button type="button" onClick={() => setStatus("idle")} className="btn btn-line mt-10">
          Send another enquiry
        </button>
      </div>
    );
  }

  const err = (k: keyof FieldErrors) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-error` : undefined });

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="relative grid gap-10 md:grid-cols-2" aria-label="Enquiry form">
      <Field id="name" label="Your name" error={errors.name}>
        <input id="name" name="name" autoComplete="name" className={inputCls} placeholder="Full name" {...err("name")} />
      </Field>
      <Field id="phone" label="Phone / WhatsApp" error={errors.phone}>
        <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" className={inputCls} placeholder="+91 …" {...err("phone")} />
      </Field>
      <Field id="city" label="City" error={errors.city}>
        <input id="city" name="city" autoComplete="address-level2" className={inputCls} placeholder="Where is the property?" {...err("city")} />
      </Field>
      <Field id="propertyType" label="Property type" error={errors.propertyType}>
        <select id="propertyType" name="propertyType" defaultValue="" className={`${inputCls} [&>option]:bg-ink`} {...err("propertyType")}>
          <option value="" disabled>
            Choose one
          </option>
          {propertyTypes.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </Field>

      <fieldset className="md:col-span-2" aria-describedby={errors.rooms ? "rooms-error" : undefined}>
        <legend className="eyebrow text-[0.62rem] text-brand">Rooms to design</legend>
        <div className="mt-4 flex flex-wrap gap-3">
          {roomOptions.map((r) => (
            <label key={r} className="cursor-pointer">
              <input type="checkbox" name="rooms" value={r} className="peer sr-only" />
              <span className="inline-block border border-fg/25 px-4 py-2.5 text-sm text-fg/75 transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent hover:border-accent/60">
                {r}
              </span>
            </label>
          ))}
        </div>
        {errors.rooms && (
          <p id="rooms-error" className="mt-2 text-sm text-[#ffc2c2]">
            {errors.rooms}
          </p>
        )}
      </fieldset>

      <Field id="area" label="Approximate area" optional error={errors.area}>
        <select id="area" name="area" defaultValue="" className={`${inputCls} [&>option]:bg-ink`} {...err("area")}>
          <option value="">Choose a range</option>
          {areaRanges.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </Field>
      <Field id="budget" label="Budget range" optional error={errors.budget}>
        <select id="budget" name="budget" defaultValue="" className={`${inputCls} [&>option]:bg-ink`} {...err("budget")}>
          <option value="">Choose a range</option>
          {budgetRanges.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </Field>
      <div className="md:col-span-2">
        <Field id="message" label="Tell us about your space" optional>
          <textarea id="message" name="message" rows={4} className={`${inputCls} resize-none`} placeholder="What would you like to change? Any timelines?" />
        </Field>
      </div>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div aria-hidden className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-6 md:col-span-2 md:flex-row md:items-center md:justify-between">
        <button type="submit" disabled={status === "sending"} className="btn btn-wine justify-center disabled:opacity-60">
          {status === "sending" ? "Sending…" : "Send enquiry"}
        </button>
        <p className="text-sm text-fg/50">We only use your details to reply to this enquiry.</p>
      </div>

      <div ref={live} tabIndex={-1} aria-live="assertive" className="outline-none md:col-span-2">
        {status === "error" && (
          <div role="alert" className="border border-accent/50 bg-black/25 p-5 text-fg/90">
            <p>{serverError}</p>
            {(wa || site.email || site.phone) && (
              <p className="mt-2 text-fg/70">
                You can also reach us{" "}
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-4">
                    on WhatsApp
                  </a>
                )}
                {wa && (site.email || site.phone) && " or "}
                {site.email && (
                  <a href={`mailto:${site.email}`} className="text-accent underline underline-offset-4">
                    by email
                  </a>
                )}
                {!site.email && site.phone && (
                  <a href={`tel:${site.phone}`} className="text-accent underline underline-offset-4">
                    by phone
                  </a>
                )}
                .
              </p>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
