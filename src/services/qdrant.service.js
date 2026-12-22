import { qdrantClient } from "../config/qdrant.js";
import { embedText } from "./embedding.service.js";
import { randomUUID } from "crypto";

const COLLECTION = "resume_chunks";

export const countResumeChunks = async () => {
  const { count } = await qdrantClient.count(COLLECTION, { exact: true });
  return count;
};

// Only embeds the chunks, nothing is written to Qdrant here
export const buildResumePoints = async (resumeId, chunks) => {
  const points = [];

  for (const chunk of chunks) {
    const vector = await embedText(chunk.text);
    points.push({
      id: randomUUID(),
      vector,
      payload: {
        resumeId,
        section: chunk.section,
        text: chunk.text,
      },
    });
  }

  return points;
};

export const getResumePointIds = async () => {
  const ids = [];
  let offset;

  do {
    const page = await qdrantClient.scroll(COLLECTION, {
      limit: 100,
      offset,
      with_payload: false,
      with_vector: false,
    });
    ids.push(...page.points.map((p) => p.id));
    offset = page.next_page_offset;
  } while (offset != null);

  return ids;
};

export const saveResumePoints = async (points) => {
  await qdrantClient.upsert(COLLECTION, { wait: true, points });
};

export const deleteResumePoints = async (ids) => {
  if (ids.length === 0) return;
  await qdrantClient.delete(COLLECTION, { wait: true, points: ids });
};
