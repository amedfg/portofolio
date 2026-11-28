import Image from "next/image";
import { FiArrowUpRight } from "react-icons/fi";
import type { Project } from "@/data/projects";

export interface ProjectStory {
  project: Project;
  slug: string;
  name: string;
  imageAlt: string;
  decisions: number[];
  outcome: number;
}

/** Native scroll keeps the real interface beside its engineering context. */
export function FeaturedProject({ story }: { story: ProjectStory }) {
  const { project, slug, name, imageAlt, decisions, outcome } = story;

  return (
    <article className="project-story" aria-labelledby={`${slug}-title`}>
      <div className="project-story__visual">
        <h3 id={`${slug}-title`} className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-100 sm:text-4xl">
          {name}
        </h3>
        <figure className="mt-5">
          <div className="overflow-hidden rounded-xl border border-stone-300 bg-stone-100 dark:border-stone-700 dark:bg-stone-900">
            <Image
              src={`/projects/${slug}-live.webp`}
              alt={imageAlt}
              width={slug === "manhwaku" ? 920 : 1120}
              height={slug === "manhwaku" ? 632 : 678}
              sizes="(min-width: 1024px) 560px, (min-width: 640px) 85vw, 100vw"
              className="h-auto w-full"
            />
          </div>
          <figcaption className="mt-3 text-xs text-stone-600 dark:text-stone-400">
            Public interface capture. Content changes on the live site.
          </figcaption>
        </figure>
        <p className="mt-4 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
          {project.tech.join(" · ")}
        </p>
        {project.demo && (
          <a
            href={project.demo}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-stone-900 underline decoration-amber-600 underline-offset-4 hover:decoration-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600 dark:text-stone-100"
          >
            Open {name} <FiArrowUpRight aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>

      <div className="project-story__narrative">
        <div className="project-story__beat">
          <h4 className="text-lg font-semibold text-stone-900 dark:text-stone-100">The problem</h4>
          <p className="mt-4 text-base leading-relaxed text-stone-600 dark:text-stone-300">{project.description}</p>
        </div>
        <div className="project-story__beat">
          <h4 className="text-lg font-semibold text-stone-900 dark:text-stone-100">Technical decisions</h4>
          <ul className="mt-4 space-y-5 text-base leading-relaxed text-stone-600 dark:text-stone-300">
            {decisions.map((index) => <li key={index}>{project.highlights[index]}</li>)}
          </ul>
        </div>
        <div className="project-story__beat">
          <h4 className="text-lg font-semibold text-stone-900 dark:text-stone-100">The outcome</h4>
          <p className="mt-4 text-xl font-medium leading-relaxed text-stone-900 dark:text-stone-100">{project.highlights[outcome]}</p>
        </div>
      </div>
    </article>
  );
}
