import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().default(""),
  summary: z.string().default(""),
  skills: z.array(z.string()).default([]),
  roles: z.array(z.string()).default([]),
  level: z.enum(["intern", "junior", "mid", "senior"]).catch("intern"),
  experience: z
    .array(
      z.object({
        company: z.string().default(""),
        title: z.string().default(""),
        duration: z.string().default(""),
        bullets: z.array(z.string()).default([]),
      }),
    )
    .default([]),
  projects: z
    .array(
      z.object({
        name: z.string().default(""),
        techStack: z.array(z.string()).default([]),
        bullets: z.array(z.string()).default([]),
      }),
    )
    .default([]),
  education: z
    .array(
      z.object({
        institute: z.string().default(""),
        degree: z.string().default(""),
        year: z.string().default(""),
      }),
    )
    .default([]),
});
