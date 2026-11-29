"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import {
  FiDownload,
  FiGithub,
  FiLinkedin,
  FiArrowDown,
  FiTerminal,
  FiLayers,
  FiPlay,
} from "react-icons/fi";

const COMMANDS: Record<
  string,
  {
    label: string;
    response: string;
    badge: string;
    details: string[];
  }
> = {
  "curl capabilities": {
    label: "capabilities",
    response: "Backend & AI services",
    badge: "API Gateway",
    details: [
      "✓ 4-Layer Domain-Driven Design (DDD)",
      "✓ Async Workers & Daemons (systemd, Celery)",
      "✓ LLM Orchestration & Multimodal RAG",
      "✓ Self-Hosted Infra & Zero Trust Tunnel",
    ],
  },
  "amed --stack": {
    label: "stack",
    response: "Languages & Infra",
    badge: "Core Engineering",
    details: [
      "Languages: Python, PHP, TypeScript, Go",
      "Frameworks: FastAPI, Laravel 12, Next.js 15",
      "Storage: PostgreSQL, SQLite, Redis, MinIO",
      "Infra: Docker, Cloudflare, Linux systemd",
    ],
  },
  "amed --status": {
    label: "status",
    response: "Ready for Hire",
    badge: "Available",
    details: [
      "Roles: Backend Engineer, AI Systems",
      "Focus: Scalable Microservices & AI APIs",
      "Location: Indonesia (Remote Worldwide)",
    ],
  },
};

export function Hero() {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  const [activeCmd, setActiveCmd] = useState<string>("curl capabilities");
  const commandKeys = Object.keys(COMMANDS);

  return (
    <section
      ref={ref}
      id="home"
      tabIndex={-1}
      className="relative flex min-h-[90vh] items-center overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-16"
    >
      {/* Dynamic Background */}
      <div className="absolute inset-0 -z-10 bg-grid opacity-70" />

      <motion.div
        style={{ y: reduceMotion ? 0 : y, opacity: reduceMotion ? 1 : opacity }}
        className="container-px w-full grid items-start gap-8 lg:gap-10 lg:grid-cols-12"
      >
        {/* Left column: Bio and quick CTAs */}
        <div className="lg:col-span-7 flex flex-col justify-center w-full min-w-0">
          <motion.h1
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl font-extrabold leading-[1.2] tracking-tight sm:text-4xl md:text-5xl lg:text-[2.6rem] xl:text-[3.1rem] text-stone-900 dark:text-stone-100 break-words"
          >
            Achmad Fauzi Guritno.
            <br />
            Backend engineer for APIs & AI.
          </motion.h1>

          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 w-full max-w-xl text-sm sm:text-base text-stone-600 dark:text-stone-400 leading-relaxed break-words"
          >
            I build production APIs with Laravel and Flask, connect AI
            services, and keep background jobs running reliably.
          </motion.p>

          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-6 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 w-full"
          >
            <a href="/cv.pdf" download className="btn-primary w-full sm:w-auto text-center">
              <FiDownload /> Download Resume
            </a>
            <a href="#projects" className="btn-ghost w-full sm:w-auto text-center">
              <FiLayers /> View Projects
            </a>
            <a href="#contact" className="btn-ghost w-full sm:w-auto text-center">Contact</a>
            <div className="mt-6 flex items-center justify-center gap-2 sm:mt-0 sm:ml-1">
              <a
                href="https://github.com/amedfg"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="grid h-12 w-12 place-items-center rounded-xl border border-stone-200 bg-white/60 text-stone-600 transition-all hover:-translate-y-0.5 hover:text-amber-600 dark:border-stone-700/50 dark:bg-stone-800/30 dark:text-stone-400 dark:hover:text-amber-400"
              >
                <FiGithub size={18} />
              </a>
              <a
                href="https://www.linkedin.com/in/achmadfg"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="grid h-12 w-12 place-items-center rounded-xl border border-stone-200 bg-white/60 text-stone-600 transition-all hover:-translate-y-0.5 hover:text-amber-600 dark:border-stone-700/50 dark:bg-stone-800/30 dark:text-stone-400 dark:hover:text-amber-400"
              >
                <FiLinkedin size={18} />
              </a>
            </div>
          </motion.div>
        </div>

        {/* Right column: Interactive Backend Terminal & API Inspector */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative w-full lg:col-span-5 lg:mt-2 min-w-0"
        >
          {/* Terminal Box */}
          <div className="relative rounded-2xl border border-stone-700/80 bg-stone-950/95 shadow-2xl overflow-hidden text-stone-200">
            {/* Window Top Bar: Clean Engineering Telemetry Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 bg-stone-900/95 px-3.5 py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="font-mono text-xs sm:text-sm text-stone-300 font-medium tracking-tight truncate">
                  Interactive demo
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <span className="inline-flex items-center gap-1 rounded bg-stone-800/80 border border-stone-700/60 px-2 py-0.5 font-mono text-xs text-amber-400">
                  <FiTerminal size={12} /> Sample
                </span>
              </div>
            </div>

            {/* Interactive Command Tabs */}
            <div role="group" aria-label="Interactive demo commands" className="flex flex-wrap border-b border-stone-800/80 bg-stone-900/40 px-2 pt-2 gap-1">
              {commandKeys.map((cmd) => (
                <button
                  key={cmd}
                  aria-pressed={activeCmd === cmd}
                  onClick={() => setActiveCmd(cmd)}
                  className={`flex items-center gap-1 min-h-11 rounded-t-lg px-2.5 py-2 font-mono text-xs sm:text-sm transition-colors whitespace-nowrap ${
                    activeCmd === cmd
                      ? "bg-stone-800/90 text-amber-400 border-t border-x border-amber-600/40"
                      : "text-stone-400 hover:text-stone-200 hover:bg-stone-800/40"
                  }`}
                >
                  <FiTerminal size={11} />
                  <span>{COMMANDS[cmd].label}</span>
                </button>
              ))}
            </div>

            {/* Terminal Body */}
            <div className="p-3.5 sm:p-5 font-mono text-xs sm:text-sm leading-relaxed space-y-2.5 sm:space-y-3">
              {/* Active command prompt */}
              <div className="flex items-center gap-1.5 text-stone-300">
                <span className="text-emerald-400 font-bold">$</span>
                <span className="text-white font-semibold break-all">{activeCmd}</span>
              </div>

              {/* Status and Badge */}
              <div className="flex flex-wrap items-center justify-between rounded-lg bg-stone-900/90 border border-stone-800 p-2 sm:p-2.5 gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="text-emerald-300 font-semibold text-xs sm:text-sm truncate">
                    {COMMANDS[activeCmd].response}
                  </span>
                </div>
                <span className="rounded bg-amber-500/20 text-amber-400 px-2 py-0.5 text-xs font-sans font-semibold border border-amber-500/30 shrink-0">
                  {COMMANDS[activeCmd].badge}
                </span>
              </div>

              {/* Details List */}
              <div className="space-y-1 pl-0.5 sm:pl-1">
                {COMMANDS[activeCmd].details.map((item, i) => (
                  <div key={i} className="text-stone-300 flex items-start gap-1.5 sm:gap-2 text-xs sm:text-sm">
                    <span className="text-amber-400 mt-0.5 shrink-0">❯</span>
                    <span className="min-w-0 [overflow-wrap:anywhere]">{item}</span>
                  </div>
                ))}
              </div>

              {/* Terminal Footer */}
              <div className="mt-2.5 pt-2 border-t border-stone-800/80 flex flex-wrap gap-3 items-center justify-between text-xs text-stone-300 font-sans">
                <span>Sample content, not live telemetry</span>
                <a
                  href="#contact"
                  className="text-amber-400 hover:text-amber-200 hover:underline flex items-center gap-1 font-mono font-medium"
                >
                  connect --now <FiPlay size={12} />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.a
        href="#projects"
        aria-label="Scroll to Projects"
        initial={false}
        animate={{ opacity: 1 }}
        transition={{
          opacity: { delay: 1, duration: 0.6 },
        }}
        className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 text-stone-400 hover:text-amber-500 transition-colors sm:block"
      >
        <FiArrowDown size={20} />
      </motion.a>
    </section>
  );
}
