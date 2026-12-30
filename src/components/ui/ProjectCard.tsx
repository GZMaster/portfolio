import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";
import { ArrowUpRight, ExternalLink } from "lucide-react";

interface ProjectCardProps {
  project: Project;
  className?: string;
}

export function ProjectCard(props: ProjectCardProps) {
  const { project, className } = props;

  return (
    <article
      className={cn(
        "card-portfolio group flex flex-col h-full overflow-hidden",
        className,
      )}
    >
      {/* Duplicates the "View site" link, so it is hidden from keyboard and screen readers. */}
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden
        className="block aspect-[15/8] overflow-hidden border-b border-surface-border bg-surface"
      >
        <img
          src={project.image.src}
          width={project.image.width}
          height={project.image.height}
          alt={`${project.name} homepage`}
          loading="lazy"
          decoding="async"
          className="size-full object-cover object-left-top transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.03]"
        />
      </a>
      <div className="flex flex-col flex-grow gap-4 p-6">
        <h4 className="text-lg font-semibold text-ink leading-snug">
          {project.name}
        </h4>
        <ul className="flex flex-wrap gap-1.5">
          {project.platforms.map((platform) => (
            <li
              key={platform}
              className="rounded-md border border-surface-border bg-surface-card px-2 py-0.5 text-xs text-ink-muted"
            >
              {platform}
            </li>
          ))}
        </ul>
        <p className="text-sm text-ink-muted leading-relaxed flex-grow">
          {project.description}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mt-auto">
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View site: ${project.name}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-light/40 bg-brand/30 px-4 py-2 text-sm font-semibold text-ink hover:bg-brand/50 transition-colors"
          >
            View site
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
          {project.links?.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.name}: ${link.label}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-light hover:text-ink transition-colors"
            >
              {link.label}
              <ExternalLink className="size-4" aria-hidden />
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
