"use client";

import { useState, FormEvent } from "react";
import { motion } from "framer-motion";
import {
  FiMail,
  FiGithub,
  FiLinkedin,
  FiSend,
  FiCheckCircle,
} from "react-icons/fi";
import { CONTACT_LIMITS } from "@/lib/contact";
import { Section } from "@/components/ui/Section";

const SOCIALS = [
  {
    href: "mailto:achmadf2301@gmail.com",
    icon: FiMail,
    label: "Email",
    handle: "achmadf2301@gmail.com",
  },
  {
    href: "https://www.linkedin.com/in/achmadfg",
    icon: FiLinkedin,
    label: "LinkedIn",
    handle: "in/achmadfg",
  },
  {
    href: "https://github.com/amedfg",
    icon: FiGithub,
    label: "GitHub",
    handle: "@amedfg",
  },
];

export function Contact() {
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setSent(false);
    setFailed(false);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        signal: AbortSignal.timeout(15000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || result?.ok !== true) throw new Error("Message not confirmed");
      setSent(true);
      setForm({ name: "", email: "", message: "" });
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Section
      id="contact"
      title="Have a project in mind? Let's talk."
      subtitle="I&apos;m open to freelance work, full-time roles, and interesting collaborations. I usually reply within a day or two."
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="card-soft min-w-0 p-5 sm:p-6 lg:col-span-2"
        >
          <h3 className="font-semibold tracking-tight">Reach me directly</h3>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Prefer email or social? I&apos;m there too.
          </p>

          <ul className="mt-6 space-y-3">
            {SOCIALS.map(({ href, icon: Icon, label, handle }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 rounded-xl border border-stone-200 bg-white/40 p-3 transition-all hover:-translate-y-0.5 hover:border-amber-400 hover:bg-white dark:border-stone-700/40 dark:bg-stone-800/10 dark:hover:bg-white/5"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-amber-500 text-white">
                    <Icon size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium">{label}</div>
                    <div className="text-xs text-stone-600 dark:text-stone-400 [overflow-wrap:anywhere]">
                      {label === "Email" ? <>{handle.split("@")[0]}<wbr />@{handle.split("@")[1]}</> : handle}
                    </div>
                  </div>
                  <span aria-hidden="true" className="shrink-0 text-xs text-stone-500 transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.form
          onSubmit={onSubmit}
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          aria-busy={loading}
          className="card-soft min-w-0 p-5 sm:p-6 lg:col-span-3"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Name"
              id="name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
              placeholder="Jane Doe"
              required
            />
            <Field
              label="Email"
              id="email"
              type="email"
              value={form.email}
              onChange={(v) => setForm({ ...form, email: v })}
              placeholder="jane@company.com"
              required
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="message"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-400"
            >
              Message
            </label>
            <p id="message-hint" className="mb-2 text-xs text-stone-600 dark:text-stone-400">Up to 3,700 characters. All fields are required.</p>
            <textarea
              id="message"
              name="message"
              maxLength={CONTACT_LIMITS.message}
              aria-describedby="message-hint"
              rows={6}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell me about the project, timeline, and goals…"
              className="min-w-0 w-full resize-none rounded-xl border border-stone-200 bg-white/60 px-4 py-3 text-base outline-none transition-all placeholder:text-stone-600 focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 dark:border-stone-700/40 dark:bg-stone-800/10 dark:placeholder:text-stone-400"
            />
          </div>

          <div className="mt-5 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-center">
            <p className="text-xs text-stone-600 dark:text-stone-400 [overflow-wrap:anywhere]">
              By submitting, you agree to be contacted by email.
            </p>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Sending…
                </>
              ) : (
                <>
                  <FiSend className="shrink-0" /> Send message
                </>
              )}
            </button>
          </div>

          <p role="status" aria-live="polite" aria-atomic="true" className="mt-5 text-sm font-medium text-amber-800 dark:text-amber-300">
            {sent && <><FiCheckCircle className="mr-2 inline" aria-hidden="true" />Message sent. Thanks for getting in touch!</>}
          </p>
          {failed && (
            <p role="alert" className="mt-5 text-sm font-medium text-red-800 dark:text-red-300">
              Your message could not be confirmed. Your draft is still here. Try again using Send message, or {" "}
              <a href="mailto:achmadf2301@gmail.com" className="underline underline-offset-4">email me directly</a>.
            </p>
          )}
        </motion.form>
      </div>
    </Section>
  );
}

interface FieldProps {
  label: string;
  id: "name" | "email";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}

function Field({
  label,
  id,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
}: FieldProps) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-400"
      >
        {label}
      </label>
      <input
        id={id}
        name={id}
        autoComplete={id}
        maxLength={CONTACT_LIMITS[id]}
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 w-full rounded-xl border border-stone-200 bg-white/60 px-4 py-2.5 text-base outline-none transition-all placeholder:text-stone-600 focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 dark:border-stone-700/40 dark:bg-stone-800/10 dark:placeholder:text-stone-400"
      />
    </div>
  );
}
