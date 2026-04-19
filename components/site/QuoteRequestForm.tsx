"use client";

import { useState, useTransition } from "react";
import { Loader2, Send, CheckCircle2 } from "lucide-react";
import { saveLeadAction } from "@/app/actions";

export function QuoteRequestForm() {
  const [pending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [country, setCountry] = useState("");
  const [role, setRole] = useState("");
  const [product, setProduct] = useState("");
  const [budget, setBudget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [message, setMessage] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !product) return;
    startTransition(async () => {
      await saveLeadAction({
        name,
        email: email || undefined,
        phone: phone || undefined,
        company: company || undefined,
        country: country || undefined,
        role: role || undefined,
        productInterest: product,
        budgetHint: budget || undefined,
        timeline: timeline || undefined,
        message: message || undefined,
        source: "quote_request",
      });
      setSubmitted(true);
    });
  }

  if (submitted) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-8 text-center">
        <CheckCircle2 size={40} className="mx-auto text-green-600" />
        <h3 className="mt-4 text-2xl font-bold">Thank you — received.</h3>
        <p className="mt-2 text-sm text-zinc-700">
          We will come back with a feasibility note within 5 business days.
          You may also reach us at{" "}
          <a href="mailto:info@wascotrading.com" className="text-red-700 underline">
            info@wascotrading.com
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 md:p-8"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Name" required>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Email">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Phone / WhatsApp">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Company">
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Country">
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
          >
            <option value="">Select —</option>
            <option>Kuwait</option>
            <option>Saudi Arabia</option>
            <option>UAE</option>
            <option>Qatar</option>
            <option>Bahrain</option>
            <option>Oman</option>
            <option>Iraq</option>
            <option>Egypt</option>
            <option>Other</option>
          </select>
        </Field>
        <Field label="Your role">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
          >
            <option value="">Select —</option>
            <option>Maintenance Manager</option>
            <option>Plant Manager</option>
            <option>Purchasing</option>
            <option>Owner / CEO</option>
            <option>Production Manager</option>
            <option>Consultant</option>
            <option>Other</option>
          </select>
        </Field>
        <div className="md:col-span-2">
          <Field label="What are you looking for?" required>
            <textarea
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              rows={3}
              required
              placeholder="e.g. AAC production line, 500 m³/day, Gulf-adapted electrical, ETA Q3"
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </Field>
        </div>
        <Field label="Budget range (optional)">
          <input
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="e.g. USD 400k – 600k"
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Timeline">
          <select
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
          >
            <option value="">Select —</option>
            <option>This month</option>
            <option>Next 1-3 months</option>
            <option>3-6 months</option>
            <option>6-12 months</option>
            <option>Just exploring</option>
          </select>
        </Field>
        <div className="md:col-span-2">
          <Field label="Anything else?">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder="Plant constraints, shipping preference, site conditions…"
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </Field>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-zinc-200 pt-4">
        <p className="text-xs text-zinc-500">
          We never share your details. Reply SLA: 1-2 business days.
        </p>
        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-2 rounded-md bg-red-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
        >
          {pending ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Send size={14} />
          )}
          {pending ? "Sending…" : "Send quote request"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-zinc-800">
        {label}
        {required ? <span className="ml-1 text-red-600">*</span> : null}
      </span>
      {children}
    </label>
  );
}
