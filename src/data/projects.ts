export type ProjectPlatform = "Web app" | "Mobile app";

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectImage {
  /** Served from `/public` */
  src: string;
  width: number;
  height: number;
}

export interface Project {
  name: string;
  url: string;
  image: ProjectImage;
  description: string;
  platforms: ProjectPlatform[];
  /** Extra links, such as app store pages */
  links?: ProjectLink[];
}

export interface ProjectGroup {
  company: string;
  projects: Project[];
}

export const projectGroups: ProjectGroup[] = [
  {
    company: "Fxcareer",
    projects: [
      {
        name: "Togetha",
        url: "https://togetha.co.uk/",
        image: { src: "/projects/togetha.webp", width: 1200, height: 640 },
        description:
          "Property management platform for landlords and letting agencies, covering rent collection, maintenance, e-leases, and compliance.",
        platforms: ["Web app", "Mobile app"],
        links: [
          {
            label: "App Store",
            url: "https://apps.apple.com/app/togetha-tenants/id6502397996",
          },
          {
            label: "Google Play",
            url: "https://play.google.com/store/apps/details?id=com.moradia.togethatenants",
          },
        ],
      },
      {
        name: "Ilemi",
        url: "https://ilemi.ng/",
        image: { src: "/projects/ilemi.webp", width: 1200, height: 693 },
        description:
          "Property search platform for finding verified homes and apartments across Nigeria by district or state.",
        platforms: ["Web app"],
      },
    ],
  },
  {
    company: "RetroDevs",
    projects: [
      {
        name: "Formatic Trucking",
        url: "https://formatictrucking.com/",
        image: { src: "/projects/formatic-trucking.webp", width: 1200, height: 605 },
        description:
          "Freight platform where businesses request full and less-than-truckload quotes, pay online, and track shipments.",
        platforms: ["Web app", "Mobile app"],
      },
      {
        name: "Retrolyst",
        url: "https://retrolyst.com/",
        image: { src: "/projects/retrolyst.webp", width: 1200, height: 624 },
        description:
          "Platform for renting and managing ad spaces, with one place to organise, share, and track every board.",
        platforms: ["Web app", "Mobile app"],
      },
      {
        name: "WAG3R.FUN",
        url: "https://wag3r.fun/",
        image: { src: "/projects/wag3r.webp", width: 1200, height: 614 },
        description:
          "Skill-based challenge platform for chess, running, steps, and fantasy football, with escrowed stakes and automatically verified results.",
        platforms: ["Web app"],
      },
    ],
  },
];

export const projectCount = projectGroups.reduce(
  (total, group) => total + group.projects.length,
  0,
);
