import { qdrantClient } from "../config/qdrant.js";
import { embedText } from "./embedding.service.js";
import { randomUUID } from "crypto";

export const storeResumeChunks = async (resumeId, chunks) => {
  try {
    if (!resumeId) {
      console.log("No resume id provided.");
      throw new Error("No resume id Provided");
    }

    const points = [];

    await qdrantClient.delete("resume_chunks", {
      filter: {},
      wait: true,
    });

    for await (const chunk of chunks) {
      const vector = await embedText(chunk.text);
      points.push({
        id: randomUUID(),
        vector: vector,
        payload: {
          resumeId: resumeId,
          section: chunk.section,
          text: chunk.text,
        },
      });
    }

    await qdrantClient.upsert("resume_chunks", { wait: true, points });

    return points.length;
  } catch (error) {
    console.log("Error while storing resume chunks: ", error);
    throw error;
  }
};
