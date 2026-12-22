import { z } from "zod";

// The LLM sometimes returns null or a number where we asked for a string
const text = z
  .union([z.string(), z.number()])
  .nullish()
  .transform((value) => String(value ?? ""));

// Treats a missing or null list as empty and drops null items
const list = (item) =>
  z
    .array(item.nullable())
    .nullish()
    .transform((items) => (items ?? []).filter((i) => i !== null && i !== ""));

export const profileSchema = z.object({
  name: text,
  summary: text,
  skills: list(text),
  roles: list(text),
  level: z.enum(["intern", "junior", "mid", "senior"]).catch("intern"),
  experience: list(
    z.object({
      company: text,
      title: text,
      duration: text,
      bullets: list(text),
    }),
  ),
  projects: list(
    z.object({
      name: text,
      techStack: list(text),
      bullets: list(text),
    }),
  ),
  education: list(
    z.object({
      institute: text,
      degree: text,
      year: text,
    }),
  ),
});
