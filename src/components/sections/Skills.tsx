"use client";

import { motion } from "framer-motion";
import { Section } from "@/components/ui/Section";
import { SKILL_CATEGORIES } from "@/data/skills";

export function Skills() {
  return (
    <Section
      id="skills"
      title="Tools I reach for, and feel at home with."
      subtitle="The stack I use day to day, and how deep it goes."
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {SKILL_CATEGORIES.map((category, catIdx) => (
          <motion.div
            key={category.title}
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: catIdx * 0.08 }}
            className="card-soft p-6"
          >
            <div className="mb-5 flex flex-wrap gap-2 items-center justify-between">
              <h3 className="font-semibold tracking-tight">{category.title}</h3>
              <span className="text-xs uppercase tracking-wider text-stone-600 dark:text-stone-400">
                {category.items.length} tools
              </span>
            </div>

            <div className="space-y-3">
              {category.items.map((skill) => {
                const Icon = skill.icon;
                const level =
                  skill.level >= 90
                    ? "Expert"
                    : skill.level >= 80
                      ? "Advanced"
                      : "Familiar";
                return (
                  <div
                    key={skill.name}
                    className="flex flex-wrap items-center justify-between gap-2 text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2 font-medium">
                      <Icon
                        size={16}
                        style={{ color: skill.color }}
                        className="shrink-0"
                      />
                      <span className="break-words">{skill.name}</span>
                    </span>
                    <span className="shrink-0 text-xs text-stone-600 dark:text-stone-400">
                      {level}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>


    </Section>
  );
}
