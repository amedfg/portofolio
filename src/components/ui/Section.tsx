"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionProps {
  id: string;
  title?: string;
  subtitle?: string;
  className?: string;
  children: ReactNode;
}

export function Section({
  id,
  title,
  subtitle,
  className,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      tabIndex={-1}
      className={cn("relative scroll-mt-24 py-24 sm:py-28", className)}
    >
      <div className="container-px">
        {(title || subtitle) && (
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mb-12 max-w-2xl"
          >
            {title && <h2 className="section-heading">{title}</h2>}
            {subtitle && <p className="section-sub">{subtitle}</p>}
          </motion.div>
        )}
        {children}
      </div>
    </section>
  );
}
