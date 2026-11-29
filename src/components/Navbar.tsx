"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FiMenu, FiX } from "react-icons/fi";
import { ThemeToggle } from "./ThemeToggle";
import { useActiveSection } from "@/hooks/useActiveSection";
import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];
const SECTION_IDS = NAV_LINKS.map((link) => link.id);

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const active = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navigate = (id: string) => {
    setOpen(false);
    // Let the anchor perform navigation; move keyboard focus without another scroll.
    requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }));
  };

  return (
    <motion.header
      initial={false}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled || open
          ? "border-b border-stone-200/60 bg-white/95 backdrop-blur-xl dark:border-stone-700/40 dark:bg-stone-950/95"
          : "bg-transparent",
      )}
    >
      <nav aria-label="Main navigation" className="container-px !px-4 sm:!px-8 flex h-16 items-center justify-between">
        <a href="#home" onClick={() => navigate("home")} className="group flex items-center gap-2" aria-label="Go to home">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-500 text-sm font-bold text-white">A</span>
          <span className="hidden text-sm font-semibold tracking-wide sm:block">Achmad<span className="text-amber-600">.</span>dev</span>
        </a>
        <ul className="hidden min-w-0 flex-wrap items-center justify-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.id}>
              <a href={`#${link.id}`} onClick={() => navigate(link.id)} aria-current={active === link.id ? "location" : undefined}
                className={cn("relative block rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active === link.id ? "bg-stone-100 text-stone-900 dark:bg-white/10 dark:text-white" : "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white")}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <button ref={toggle} onClick={() => setOpen((value) => !value)}
            className="grid h-11 w-11 place-items-center rounded-xl border border-stone-200 bg-white/60 backdrop-blur-md lg:hidden dark:border-stone-700/40 dark:bg-stone-800/20"
            aria-label="Toggle menu" aria-expanded={open} aria-controls="mobile-navigation">
            {open ? <FiX size={18} /> : <FiMenu size={18} />}
          </button>
        </div>
      </nav>
      <div id="mobile-navigation" hidden={!open} className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-stone-200/60 bg-white/95 lg:hidden dark:border-stone-700/40 dark:bg-stone-950/95">
        <ul className="container-px flex flex-col py-3" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <li key={link.id}>
              <a href={`#${link.id}`} onClick={() => navigate(link.id)} aria-current={active === link.id ? "location" : undefined}
                className={cn("flex min-h-11 w-full items-center justify-between rounded-lg px-3 py-3 text-sm font-medium",
                  active === link.id ? "bg-stone-100 text-stone-900 dark:bg-white/10 dark:text-white" : "text-stone-600 dark:text-stone-300")}>
                {link.label}
                {active === link.id && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-500" />}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </motion.header>
  );
}
