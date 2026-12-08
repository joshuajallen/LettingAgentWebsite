"use client";
// One form, four variants. Posts to a Server Action, so it works before (or without) JavaScript.
import Script from "next/script";
import { useActionState, type ReactNode } from "react";
import { sendEnquiry, type EnquiryState } from "@/app/actions";
import { whatsapp } from "@/lib/format";
import { PROPERTY_TYPES } from "@/lib/vocab";
import { Icon } from "./Icon";

type Props = {
  kind: "property" | "general" | "let" | "sell";
  sourcePage: string;
  propertyId?: string;
  defaultMessage?: string;
  defaultLooking?: "rent" | "buy";
  whatsappText: string;
  submitLabel: string;
};

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

function Field({ name, label, error, hint, children }: { name: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className={`field${error ? " field--error" : ""}`}>
      <label htmlFor={`f-${name}`}>{label}</label>
      {children}
      {hint && !error && <p className="field__hint" id={`f-${name}-hint`}>{hint}</p>}
      {error && <p className="field__error" id={`f-${name}-error`}>{error}</p>}
    </div>
  );
}

export function EnquiryForm(p: Props) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(sendEnquiry, null);
  const e = state?.errors ?? {};
  const v = state?.values ?? {};
  const aria = (name: string) => ({
    id: `f-${name}`,
    name,
    defaultValue: v[name],
    "aria-invalid": e[name] ? true : undefined,
    "aria-describedby": e[name] ? `f-${name}-error` : undefined,
  });

  if (state?.ok) {
    return (
      <div className="form-done" role="status">
        <h3>Message sent</h3>
        <p>{state.message}</p>
        <a className="btn btn--ghost" href={whatsapp(p.whatsappText)}>
          <Icon name="chat" size={18} />
          Or carry on over WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form action={action} className="form" noValidate>
      <input type="hidden" name="kind" value={p.kind} />
      <input type="hidden" name="sourcePage" value={p.sourcePage} />
      {p.propertyId && <input type="hidden" name="propertyId" value={p.propertyId} />}
      <div className="form__trap" aria-hidden="true">
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {p.kind === "general" && (
        <>
          <fieldset className="fieldset">
            <legend>I’m looking to</legend>
            <div className="chips">
              {(["rent", "buy"] as const).map((v) => (
                <label key={v} className="chip chip--radio">
                  <input type="radio" name="looking" value={v} defaultChecked={(state?.values?.looking || p.defaultLooking || "rent") === v} />
                  {v === "rent" ? "Rent" : "Buy"}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="form__row">
            <Field name="budget" label="Budget" hint="A month for rent, in total to buy">
              <input {...aria("budget")} placeholder="e.g. KES 150,000" />
            </Field>
            <Field name="beds" label="Bedrooms">
              <select {...aria("beds")}>
                <option value="">Any</option>
                <option>Studio</option>
                <option>1</option>
                <option>2</option>
                <option>3</option>
                <option>4+</option>
              </select>
            </Field>
          </div>
          <div className="form__row">
            <Field name="areas" label="Areas you’d consider">
              <input {...aria("areas")} placeholder="e.g. Kilimani, Lavington" />
            </Field>
            <Field name="moveIn" label="Move in by">
              <input {...aria("moveIn")} type="date" />
            </Field>
          </div>
        </>
      )}

      {(p.kind === "let" || p.kind === "sell") && (
        <>
          <div className="form__row">
            <Field name="propertyType" label="Property type">
              <select {...aria("propertyType")}>
                <option value="">Choose one</option>
                {PROPERTY_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field name="beds" label="Bedrooms">
              <input {...aria("beds")} inputMode="numeric" placeholder="e.g. 3" />
            </Field>
          </div>
          <Field name="location" label="Where is it?" error={e.location} hint="Suburb and a landmark is enough. No need for the exact address yet.">
            <input {...aria("location")} required placeholder="e.g. Kileleshwa, off Othaya Road" />
          </Field>
          <div className="form__row">
            <Field name="expectedPrice" label={p.kind === "let" ? "Rent you’re hoping for" : "Price you’re hoping for"}>
              <input {...aria("expectedPrice")} placeholder={p.kind === "let" ? "e.g. KES 140,000 a month" : "e.g. KES 25M"} />
            </Field>
            {p.kind === "let" && (
              <Field name="availableFrom" label="Free from">
                <input {...aria("availableFrom")} type="date" />
              </Field>
            )}
          </div>
          <Field name="photosLink" label="Link to photos (optional)" error={e.photosLink} hint="A Google Drive, Google Photos or Dropbox link works.">
            <input {...aria("photosLink")} type="url" inputMode="url" placeholder="https://" />
          </Field>
        </>
      )}

      <Field name="message" label={p.kind === "property" ? "Message" : "Anything else?"}>
        <textarea {...aria("message")} rows={p.kind === "property" ? 4 : 3} defaultValue={v.message ?? p.defaultMessage} />
      </Field>

      <div className="form__row">
        <Field name="name" label="Your name" error={e.name}>
          <input {...aria("name")} autoComplete="name" required />
        </Field>
        <Field name="phone" label="Phone" error={e.phone}>
          <input {...aria("phone")} type="tel" autoComplete="tel" inputMode="tel" placeholder="0712 345 678" />
        </Field>
      </div>
      <Field name="email" label="Email (optional)" error={e.email}>
        <input {...aria("email")} type="email" autoComplete="email" />
      </Field>

      <fieldset className="fieldset">
        <legend>Best way to reach you</legend>
        <div className="chips">
          {(["whatsapp", "call", "email"] as const).map((v) => (
            <label key={v} className="chip chip--radio">
              <input type="radio" name="contactBy" value={v} defaultChecked={(state?.values?.contactBy || "whatsapp") === v} />
              {v === "whatsapp" ? "WhatsApp" : v === "call" ? "Call" : "Email"}
            </label>
          ))}
        </div>
      </fieldset>

      {siteKey && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
          <div className="cf-turnstile" data-sitekey={siteKey} data-theme="light" data-size="flexible" />
        </>
      )}

      {state && !state.ok && (
        <p className="form__alert" role="alert">
          {state.message}
        </p>
      )}

      <div className="actions">
        <button className="btn" type="submit" disabled={pending} aria-busy={pending}>
          {pending ? "Sending…" : p.submitLabel}
        </button>
        <a className="btn btn--ghost" href={whatsapp(p.whatsappText)}>
          <Icon name="chat" size={18} />
          WhatsApp instead
        </a>
      </div>
      <p className="form__small">
        I use your details only to reply to this message. <a href="/privacy">Privacy notice</a>
      </p>
    </form>
  );
}
