import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import { loadEnv } from "vite";
import { projectGroups } from "./src/data/projects";
import { resume } from "./src/data/resume";
import { skillNames } from "./src/data/skill-names";

/** Project root (this file lives next to `vite.config.ts`). */
const DIR = path.dirname(fileURLToPath(import.meta.url));

/** Used only when neither VITE_SITE_URL nor Vercel's own URL is available. */
const FALLBACK_SITE_URL = "https://portfolio-gzmasters-projects.vercel.app";

/** Custom domain if set, otherwise the production domain Vercel exposes at build time. */
function resolveSiteUrl(env: Record<string, string>): string {
  const custom = env.VITE_SITE_URL?.trim();
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const url = custom || (vercel ? `https://${vercel}` : FALLBACK_SITE_URL);
  return url.replace(/\/+$/, "");
}

interface GitHubProfile {
  name: string | null;
  bio: string | null;
  avatar_url: string;
  public_repos: number;
  updated_at: string;
}

interface GitHubFile {
  profile: GitHubProfile;
}

function readGithubData(): GitHubFile {
  const file = path.join(DIR, "src", "data", "github.json");
  const fallback: GitHubFile = {
    profile: {
      name: "GZMaster",
      bio: "Full-stack developer and AI engineer at RetroDevs.",
      avatar_url: "https://avatars.githubusercontent.com/u/9919?v=4",
      public_repos: 0,
      updated_at: new Date().toISOString(),
    },
  };
  try {
    const raw = fs.readFileSync(file, "utf8");
    return JSON.parse(raw) as GitHubFile;
  } catch {
    return fallback;
  }
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildJsonLd(params: {
  siteUrl: string;
  title: string;
  description: string;
  personImage: string;
  ogImage: string;
  sameAs: string[];
  dateModified: string;
}): string {
  const { siteUrl, title, description, personImage, ogImage, sameAs } = params;
  const personId = `${siteUrl}/#person`;
  const projects = projectGroups.flatMap((group) => group.projects);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: resume.fullName,
        description,
        inLanguage: "en-US",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${siteUrl}/#webpage`,
        url: `${siteUrl}/`,
        name: title,
        description,
        dateModified: params.dateModified,
        isPartOf: { "@id": `${siteUrl}/#website` },
        mainEntity: { "@id": personId },
        primaryImageOfPage: { "@type": "ImageObject", url: ogImage },
        inLanguage: "en-US",
      },
      {
        "@type": "Person",
        "@id": personId,
        name: resume.fullName,
        alternateName: resume.handle,
        url: `${siteUrl}/`,
        image: personImage,
        description: resume.summary,
        jobTitle: "Full-stack and mobile developer",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Lagos",
          addressCountry: "NG",
        },
        worksFor: {
          "@type": "Organization",
          name: "RetroDevs",
          url: "https://www.retrodevs.com",
        },
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: resume.education.institution,
        },
        knowsAbout: skillNames,
        sameAs,
      },
      {
        "@type": "ItemList",
        "@id": `${siteUrl}/#projects`,
        name: "Projects",
        itemListElement: projects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "CreativeWork",
            name: project.name,
            url: project.url,
            description: project.description,
            image: `${siteUrl}${project.image.src}`,
          },
        })),
      },
    ],
  };
  return JSON.stringify(graph).replace(/</g, "\\u003c");
}

/** Plain content for crawlers and link tools that don't run JavaScript. */
function buildNoscript(): string {
  const text = escapeHtmlAttr;
  const jobs = resume.experiences
    .map(
      (job) =>
        `<li>${text(job.role)}, ${text(job.company)} (${text(job.period)}): ${text(job.summary)}</li>`,
    )
    .join("");
  const projects = projectGroups
    .flatMap((group) => group.projects)
    .map(
      (project) =>
        `<li><a href="${text(project.url)}">${text(project.name)}</a>: ${text(project.description)}</li>`,
    )
    .join("");
  return `<h1>${text(resume.fullName)}</h1><p>${text(resume.headline)}</p><p>${text(resume.summary)}</p><h2>Experience</h2><ul>${jobs}</ul><h2>Projects</h2><ul>${projects}</ul><p><a href="${text(resume.publicResumePath)}">Résumé (PDF)</a> | <a href="mailto:${text(resume.email)}">${text(resume.email)}</a></p>`;
}

function optionalVerificationMeta(env: Record<string, string>): string {
  const google = env.VITE_GOOGLE_SITE_VERIFICATION?.trim();
  const bing = env.VITE_BING_SITE_VERIFICATION?.trim();
  const parts: string[] = [];
  if (google) {
    parts.push(
      `    <meta name="google-site-verification" content="${escapeHtmlAttr(google)}" />`,
    );
  }
  if (bing) {
    parts.push(
      `    <meta name="msvalidate.01" content="${escapeHtmlAttr(bing)}" />`,
    );
  }
  return parts.length ? `\n${parts.join("\n")}\n` : "";
}

function optionalTwitterSiteMeta(handle: string | undefined): string {
  if (!handle?.trim()) return "";
  const h = handle.trim().startsWith("@") ? handle.trim() : `@${handle.trim()}`;
  return `    <meta name="twitter:site" content="${escapeHtmlAttr(h)}" />\n    <meta name="twitter:creator" content="${escapeHtmlAttr(h)}" />\n`;
}

export function portfolioSeoPlugin(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), "") as Record<string, string>;
  const siteUrl = resolveSiteUrl(env);
  const today = new Date().toISOString().slice(0, 10);
  const githubUsername = env.VITE_GITHUB_USERNAME?.trim() || "GZMaster";
  const githubUrl = `https://github.com/${githubUsername}`;
  const twitterHandle = env.VITE_TWITTER_HANDLE?.trim();

  return {
    name: "portfolio-seo",
    transformIndexHtml(html: string) {
      const title = `${resume.fullName} | ${resume.seoTitle}`;
      const ogImage = `${siteUrl}/og-image.png`;
      const pageTitle = escapeHtmlAttr(title);
      const description = escapeHtmlAttr(resume.seoDescription);

      const jsonLd = buildJsonLd({
        siteUrl,
        title,
        description: resume.seoDescription,
        personImage: readGithubData().profile.avatar_url,
        ogImage,
        sameAs: [githubUrl, resume.linkedinUrl, resume.instagramUrl],
        dateModified: today,
      });

      return html
        .replaceAll("__SITE_URL__", escapeHtmlAttr(siteUrl))
        .replaceAll("__AUTHOR_NAME__", escapeHtmlAttr(resume.fullName))
        .replaceAll("__OG_SITE_NAME__", escapeHtmlAttr(resume.fullName))
        .replaceAll("__PAGE_TITLE__", pageTitle)
        .replaceAll("__META_DESCRIPTION__", description)
        .replaceAll("__OG_TITLE__", pageTitle)
        .replaceAll("__OG_DESCRIPTION__", description)
        .replaceAll("__OG_IMAGE__", escapeHtmlAttr(ogImage))
        .replaceAll(
          "__OG_IMAGE_ALT__",
          pageTitle,
        )
        .replaceAll("__STRUCTURED_DATA__", () => jsonLd)
        .replaceAll("__NOSCRIPT_CONTENT__", () => buildNoscript())
        .replaceAll("__VERIFICATION_META__", optionalVerificationMeta(env))
        .replaceAll(
          "__TWITTER_SITE_META__",
          optionalTwitterSiteMeta(twitterHandle),
        );
    },
    writeBundle(options) {
      const outDir = options.dir;
      if (!outDir) return;

      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${today}</lastmod>
  </url>
</urlset>
`;

      const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

      fs.writeFileSync(path.join(outDir, "sitemap.xml"), sitemap, "utf8");
      fs.writeFileSync(path.join(outDir, "robots.txt"), robots, "utf8");
    },
  };
}
