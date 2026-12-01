import type { ReactNode } from "react";

export type CubeFaceId = "front" | "back" | "right" | "left" | "top" | "bottom";
export interface CubePreviewImage {
  src: string;
  alt: string;
}
export interface LabProject {
  id: string;
  title: string;
  summary: string;
  tags: readonly string[];
  liveUrl?: string;
  repoUrl?: string;
  statusBadge?: string;
  eyebrow?: string;
  previewImage?: CubePreviewImage;
  videoDemoUrl?: string;
}
export interface CubeFaceSlot {
  id: CubeFaceId;
  label: string;
  eyebrow?: string;
  content?: ReactNode;
  onActivate?: () => void;
  kind?: "lab" | "queue" | "worldline" | "network";
  project?: LabProject;
  previewImage?: CubePreviewImage;
}
export interface CubeCoreSlot {
  label: string;
  content?: ReactNode;
  onActivate?: () => void;
}

// Add a build here to replace the next open slot on the four lab faces.
export const labProjects: readonly LabProject[] = [
  {
    id: "vivis-dream",
    title: "Vivi's Dream",
    summary:
      "AI video super-resolution & restoration demo remastering classic Final Fantasy IX FMVs—comparing Real-ESRGAN pipelines against custom FLUX.1 LoRA workflows.",
    tags: ["PyTorch", "Real-ESRGAN", "FFmpeg", "OpenCV", "FLUX.1"],
    liveUrl: "https://mic-sp.github.io/NC-Project-Week1/",
    previewImage: {
      src: "/images/lab/vivis-dream-preview.png",
      alt: "Vivi dreaming of a Final Fantasy IX scene before and after AI restoration",
    },
    videoDemoUrl:
      "https://www.youtube-nocookie.com/embed/OFzxl3kdh3c?autoplay=1&rel=0",
  },
  {
    id: "raterready",
    title: "RaterReady",
    eyebrow: "CAPSTONE // ALPHA",
    statusBadge: "Closed Alpha · Launching Dec 2026",
    summary:
      "Free split-screen RLHF training, calibration, and timed qualification simulator helping non-traditional and justice-impacted learners master AI data-annotation rubrics.",
    tags: ["Next.js", "TypeScript", "Prisma", "Neon Postgres", "Zod", "Resend"],
    previewImage: {
      src: "/images/lab/rater-ready-preview.png",
      alt: "RaterReady candidate dashboard and six-module RLHF calibration curriculum",
    },
  },
  {
    id: "civicspec",
    title: "CivicSpec",
    eyebrow: "IN DEVELOPMENT",
    statusBadge: "In Development · Pre-Release",
    summary:
      "Ticket-based micro-project platform connecting nonprofits and community partners with credentialed developers to claim scoped GitHub deliverables and build verifiable portfolio proof.",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "GitHub Workflows", "Zod"],
    previewImage: {
      src: "/images/lab/civicspec-preview.png",
      alt: "CivicSpec community engineering platform and published opportunities list",
    },
  },
];

const LAB_FACES = [
  { id: "front", label: "Front" },
  { id: "right", label: "Right" },
  { id: "back", label: "Back" },
  { id: "left", label: "Left" },
] as const;
export function getLabFaceSlots(
  projects: readonly LabProject[] = labProjects,
): CubeFaceSlot[] {
  return LAB_FACES.map((face, index) => {
    const project = projects[index];
    const number = String(index + 1).padStart(2, "0");
    const label = project ? (project.eyebrow ?? "LAB BUILD") : "R&D QUEUE";

    return {
      ...face,
      eyebrow: `${number} // ${label}`,
      kind: project ? "lab" : "queue",
      project,
      previewImage: project?.previewImage,
    };
  });
}
export const CUBE_FACES: readonly CubeFaceSlot[] = [
  ...getLabFaceSlots(),
  { id: "top", label: "Top", eyebrow: "05 // WORLDLINE", kind: "worldline" },
  { id: "bottom", label: "Bottom", eyebrow: "06 // NETWORK", kind: "network" },
];
export const CUBE_NETWORK_LINKS = [
  { label: "GitHub ↗", href: "https://github.com/Mic-Sp" },
  { label: "TryHackMe ↗", href: "https://tryhackme.com/p/mic.drop" },
] as const;
export const CUBE_CORE: CubeCoreSlot = { label: "FGL // CORE" };
