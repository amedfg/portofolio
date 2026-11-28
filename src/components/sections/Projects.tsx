"use client";

import { Section } from "@/components/ui/Section";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { PROJECTS } from "@/data/projects";
import { useState } from "react";
import { FeaturedProject, type ProjectStory } from "@/components/ui/FeaturedProject";

// Story copy is drawn from the existing project records, not new metrics.
const STORIES: ProjectStory[] = [
  {
    project: PROJECTS.find((p) => p.title.startsWith("ManhwaKu:"))!,
    slug: "manhwaku",
    name: "ManhwaKu",
    imageAlt: "ManhwaKu public catalogue with source selection, search and reading updates",
    decisions: [0, 1],
    outcome: 2,
  },
  {
    project: PROJECTS.find((p) => p.title.startsWith("MakanKu:"))!,
    slug: "makanku",
    name: "MakanKu",
    imageAlt: "MakanKu public restaurant catalogue with neighbourhood filters, ratings and distance",
    decisions: [0, 2],
    outcome: 1,
  },
];
const STORY_TITLES = new Set(STORIES.map(({ project }) => project.title));

const CATEGORIES = [
  "All Systems",
  "Full-Stack & AI",
  "Backend & Architecture",
  "Enterprise & System",
] as const;

export function Projects() {
  const [activeTab, setActiveTab] = useState<string>("All Systems");

  const filteredProjects =
    activeTab === "All Systems"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeTab);

  return (
    <Section
      id="projects"
      eyebrow="Architecture & Systems"
      title="Things I've built and shipped."
      subtitle="A mix of production systems at work and self-hosted projects. What's public is linked; the rest is under NDA."
    >
      {/* Category Filter Tabs */}
      <div className="project-filters mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            aria-pressed={activeTab === cat}
            onClick={() => setActiveTab(cat)}
            className={`min-h-11 shrink-0 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 ${
              activeTab === cat
                ? "bg-amber-700 text-white dark:bg-amber-400 dark:text-stone-950"
                : "border border-stone-200 bg-stone-50/60 text-stone-600 hover:bg-stone-50 hover:text-stone-900 dark:border-stone-700/40 dark:bg-stone-50/5 dark:text-stone-400 dark:hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {(activeTab === "All Systems" || activeTab === "Full-Stack & AI") && (
        <div className="mb-16" aria-label="Featured projects">
          {STORIES.map((story) => <FeaturedProject key={story.slug} story={story} />)}
        </div>
      )}

      <h3 className="mb-6 text-2xl font-bold tracking-tight">More projects</h3>
      <div className="project-grid grid gap-5 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredProjects.filter((project) => !STORY_TITLES.has(project.title)).map((project, i) => (
          <ProjectCard key={project.title} project={project} index={i} />
        ))}
      </div>
    </Section>
  );
}
