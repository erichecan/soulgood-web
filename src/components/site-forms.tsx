"use client";

import { useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";

type FormKind = "contact" | "venue" | "membership" | "newsletter";

type CommonLabels = {
  name: string;
  email: string;
  phone: string;
  message: string;
  consent: string;
  submit: string;
  success: string;
  error: string;
  sending: string;
};

function Honeypot() {
  return (
    <label className="site-form-honeypot" aria-hidden="true">
      Leave this field empty
      <input name="website" tabIndex={-1} autoComplete="off" />
    </label>
  );
}

function useFormSubmission(kind: FormKind, labels: Pick<CommonLabels, "success" | "error" | "sending">) {
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setPending(true);
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = Object.fromEntries(data.entries());
    payload.kind = kind;
    payload.consent = data.get("consent") === "on" ? "true" : "false";

    try {
      const response = await fetch("/api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Submission failed");
      form.reset();
      setStatus(labels.success);
    } catch {
      setStatus(labels.error);
    } finally {
      setPending(false);
    }
  }

  return { submit, status, pending, sending: labels.sending };
}

function StatusMessage({ children }: { children: string }) {
  return <p className="editorial-form-note" role="status" aria-live="polite">{children}</p>;
}

export function ContactInquiryForm({
  labels,
  topics,
  chooseTopic,
  privacyNotice,
}: {
  labels: CommonLabels & { chooseTopic: string };
  topics: readonly string[];
  chooseTopic: string;
  privacyNotice: string;
}) {
  const form = useFormSubmission("contact", labels);
  return (
    <form className="editorial-form editorial-contact-form" onSubmit={form.submit}>
      <Honeypot />
      <div className="editorial-fields">
        <label>{labels.chooseTopic}<select name="topic" required defaultValue=""><option value="" disabled>{chooseTopic}</option>{topics.map((topic) => <option key={topic} value={topic}>{topic}</option>)}</select></label>
        <label>{labels.name}<input name="name" required maxLength={100} autoComplete="name" /></label>
        <label>{labels.email}<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
        <label className="field-wide">{labels.message}<textarea name="message" required minLength={5} maxLength={5000} rows={4} /></label>
        <label className="editorial-contact-consent field-wide"><input name="consent" type="checkbox" required /><span>{labels.consent} <Link href="/privacy">{privacyNotice}</Link>.</span></label>
      </div>
      {form.status && <StatusMessage>{form.status}</StatusMessage>}
      <button className="editorial-action editorial-action-dark" type="submit" disabled={form.pending}>{form.pending ? form.sending : labels.submit}<span aria-hidden="true">↗</span></button>
    </form>
  );
}

export function RequestForm({
  kind,
  labels,
  privacyNotice,
}: {
  kind: "venue" | "membership";
  labels: CommonLabels;
  privacyNotice: string;
}) {
  const form = useFormSubmission(kind, labels);
  return (
    <form className="editorial-form editorial-request-form" onSubmit={form.submit}>
      <Honeypot />
      <div className="editorial-fields">
        <label>{labels.name}<input name="name" required maxLength={100} autoComplete="name" /></label>
        <label>{labels.email}<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
        <label>{labels.phone}<input name="phone" type="tel" maxLength={60} autoComplete="tel" /></label>
        <label className="field-wide">{labels.message}<textarea name="message" required minLength={5} maxLength={5000} rows={4} /></label>
        <label className="editorial-contact-consent field-wide"><input name="consent" type="checkbox" required /><span>{labels.consent} <Link href="/privacy">{privacyNotice}</Link>.</span></label>
      </div>
      {form.status && <StatusMessage>{form.status}</StatusMessage>}
      <button className="editorial-action editorial-action-dark" type="submit" disabled={form.pending}>{form.pending ? form.sending : labels.submit}<span aria-hidden="true">↗</span></button>
    </form>
  );
}

export function NewsletterForm({
  emailLabel,
  consent,
  submitLabel,
  success,
  error,
  sending,
}: {
  emailLabel: string;
  consent: string;
  submitLabel: string;
  success: string;
  error: string;
  sending: string;
}) {
  const form = useFormSubmission("newsletter", { success, error, sending });
  return (
    <form onSubmit={form.submit}>
      <Honeypot />
      <label className="sr-only" htmlFor="newsletter-email">{emailLabel}</label>
      <input id="newsletter-email" name="email" type="email" autoComplete="email" maxLength={254} required placeholder={emailLabel} />
      <label className="newsletter-consent"><input name="consent" type="checkbox" required /><span>{consent}</span></label>
      {form.status && <StatusMessage>{form.status}</StatusMessage>}
      <button type="submit" disabled={form.pending}>{form.pending ? sending : submitLabel} ↗</button>
    </form>
  );
}
