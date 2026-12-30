import { ProjectCard } from "@/components/ui/ProjectCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { projectGroups } from "@/data/projects";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";

const gridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" as const },
  },
};

const cardReduced = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } },
};

export function Projects() {
  const shouldReduceMotion = useReducedMotion();
  const item = shouldReduceMotion ? cardReduced : cardVariants;

  return (
    <ScrollReveal
      id="projects"
      className="py-24 md:py-32 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      <h2 className="section-heading">Projects</h2>
      <p className="text-ink-muted text-lg max-w-2xl mb-10 leading-relaxed">
        Web and mobile products I&apos;ve worked on at Fxcareer and RetroDevs.
      </p>

      <div className="space-y-12">
        {projectGroups.map((group) => (
          <div key={group.company}>
            <h3 className="text-xl font-semibold text-ink mb-5">
              {group.company}
            </h3>
            <motion.div
              className={cn(
                "grid gap-6 grid-cols-1 sm:grid-cols-2",
                group.projects.length > 2 && "lg:grid-cols-3",
              )}
              variants={gridVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ amount: 0.12, once: true }}
            >
              {group.projects.map((project) => (
                <motion.div
                  key={project.name}
                  variants={item}
                  className="h-full"
                >
                  <ProjectCard project={project} className="h-full" />
                </motion.div>
              ))}
            </motion.div>
          </div>
        ))}
      </div>
    </ScrollReveal>
  );
}
