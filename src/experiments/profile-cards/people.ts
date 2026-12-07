export interface MiraProfile {
  name: string;
  role: string;
  followers: number;
  shots: number;
  landscapeSrc: string;
  portraitSrc: string;
}

export interface JonasProfile {
  name: string;
  role: string;
  bio: string;
  location: string;
  timezone: string;
  email: string;
  portraitSrc: string;
}

export type AchievementShape = "circle" | "shield" | "hex";
export type AchievementTone = "warning" | "info" | "success" | "danger" | "accent";

export interface AchievementEntry {
  dayMonth: string;
  year: string;
  text: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  count?: string;
  icon: string;
  shape: AchievementShape;
  baseSrc: string;
  /** Design-system token family (`--<tone>-soft` / `--<tone>`) for the hover showcase. */
  tone: AchievementTone;
  entries: AchievementEntry[];
}

export interface AikoProfile {
  name: string;
  role: string;
  email: string;
  bannerSrc: string;
  avatarSrc: string;
  highlight: string;
  achievements: Achievement[];
}

export const MIRA: MiraProfile = {
  name: "Mira Okafor",
  role: "Product Designer",
  followers: 4041,
  shots: 128,
  landscapeSrc: "/profile-cards/mira-landscape.webp",
  portraitSrc: "/profile-cards/mira-portrait.webp",
};

export const JONAS: JonasProfile = {
  name: "Jonas Lindqvist",
  role: "Design Engineer",
  bio: "Bridges Figma and the browser. Writes springs by hand and has opinions about easing curves.",
  location: "Stockholm, Sweden",
  timezone: "CET · UTC+1",
  email: "jonas@example.com",
  portraitSrc: "/profile-cards/jonas-portrait.webp",
};

export const AIKO: AikoProfile = {
  name: "Aiko Tanaka",
  role: "Motion Designer",
  email: "aiko@example.com",
  bannerSrc: "/profile-cards/aiko-banner.webp",
  avatarSrc: "/profile-cards/aiko-avatar.webp",
  highlight: "Developer Program Member",
  achievements: [
    {
      id: "community-giver",
      title: "Community Giver",
      description: "Shared resources that saved the community hundreds of hours.",
      count: "x3",
      icon: "hand-heart",
      shape: "circle",
      baseSrc: "/profile-cards/ach-base-gold.svg",
      tone: "warning",
      entries: [
        { dayMonth: "09/05", year: "2026", text: "Reached 20 free community files with 15,000+ total saves." },
        { dayMonth: "18/07", year: "2025", text: "Reached 10 free community files with 5,000+ total saves." },
        { dayMonth: "02/11", year: "2024", text: "Released 5 free community files with 1,000+ total saves." },
      ],
    },
    {
      id: "featured-creator",
      title: "Featured Creator",
      description: "Recognized by the curation team for standout craft.",
      count: "x2",
      icon: "crown",
      shape: "circle",
      baseSrc: "/profile-cards/ach-base-gold.svg",
      tone: "warning",
      entries: [
        { dayMonth: "14/09", year: "2026", text: '“Fintech Design System” selected for the homepage gallery.' },
        { dayMonth: "28/01", year: "2026", text: '“Modular Dashboard Kit” selected for the homepage gallery.' },
      ],
    },
    {
      id: "streak-keeper",
      title: "Streak Keeper",
      description: "Shows up consistently to share work in progress.",
      count: "x3",
      icon: "fire",
      shape: "circle",
      baseSrc: "/profile-cards/ach-base-gold.svg",
      tone: "warning",
      entries: [
        { dayMonth: "04/11", year: "2026", text: "Completed a 90-day consecutive WIP posting streak." },
        { dayMonth: "22/05", year: "2026", text: "Completed a 60-day consecutive WIP posting streak." },
        { dayMonth: "17/02", year: "2026", text: "Completed a 30-day consecutive WIP posting streak." },
      ],
    },
    {
      id: "cross-discipline",
      title: "Cross Discipline",
      description: "Bridges the gap between design tools and production code.",
      icon: "code",
      shape: "circle",
      baseSrc: "/profile-cards/ach-base-blue.svg",
      tone: "info",
      entries: [
        {
          dayMonth: "15/10",
          year: "2026",
          text: "Link 3+ live, shipped web projects or GitHub repos directly to published case studies.",
        },
      ],
    },
    {
      id: "mentor",
      title: "Mentor",
      description: "Helps the next wave of designers level up their craft.",
      icon: "graduation-cap",
      shape: "circle",
      baseSrc: "/profile-cards/ach-base-green.svg",
      tone: "success",
      entries: [
        {
          dayMonth: "30/07",
          year: "2026",
          text: "Complete 10+ verified portfolio reviews or 1-on-1 feedback sessions.",
        },
      ],
    },
    {
      id: "accessibility-first",
      title: "Accessibility First",
      description: "Designs for everyone, not just the default viewport.",
      icon: "person-arms-spread",
      shape: "circle",
      baseSrc: "/profile-cards/ach-base-red.svg",
      tone: "danger",
      entries: [
        {
          dayMonth: "05/09",
          year: "2025",
          text: "Publish 5+ case studies or UI kits verified for WCAG AA/AAA contrast standards.",
        },
      ],
    },
    {
      id: "motion-maestro",
      title: "Motion Maestro",
      description: "Brings static interfaces to life with fluid timing and physics.",
      icon: "bezier-curve",
      shape: "shield",
      baseSrc: "/profile-cards/ach-base-shield.svg",
      tone: "success",
      entries: [
        {
          dayMonth: "11/08",
          year: "2025",
          text: "Publish 10+ interactive prototypes or motion studies that reach 250+ likes each.",
        },
      ],
    },
    {
      id: "sharp-eye",
      title: "Sharp Eye",
      description: "Known for thoughtful, actionable design critiques.",
      icon: "eye",
      shape: "hex",
      baseSrc: "/profile-cards/ach-base-hex.svg",
      tone: "accent",
      entries: [
        {
          dayMonth: "19/06",
          year: "2025",
          text: 'Leave 50+ feedback comments marked as “Helpful” by other creators.',
        },
      ],
    },
    {
      id: "final-final-v3",
      title: "Final_Final_v3",
      description: "Obsessed with getting the micro-details right before shipping.",
      icon: "clock-counter-clockwise",
      shape: "hex",
      baseSrc: "/profile-cards/ach-base-hex.svg",
      tone: "accent",
      entries: [
        {
          dayMonth: "22/04",
          year: "2025",
          text: "Log 100+ saved version checkpoints on a single project prior to publishing.",
        },
      ],
    },
  ],
};
