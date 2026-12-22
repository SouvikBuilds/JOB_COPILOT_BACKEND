import pipe from "../config/pipeline.js";
import { qdrantClient } from "../config/qdrant.js";

export const embedText = async (text) => {
  try {
    if (!text) {
      console.log("No text Provided");
      return null;
    }
    const embeddingResponse = await pipe(text, {
      pooling: "mean",
      normalize: true,
    });

    return Array.from(embeddingResponse.data);
  } catch (error) {
    console.log("Error while Embedding Text: ", error);
    throw error;
  }
};

export const searchResumeChunks = async (text, k) => {
  try {
    const embeddedVector = await embedText(text);

    const searchdResponse = await qdrantClient.query("resume_chunks", {
      query: embeddedVector,
      limit: k,
      with_payload: true,
    });

    return searchdResponse.points.map((p) => p.payload.text);
  } catch (error) {
    console.log("Error while searching resume chunks: ", error);
    throw error;
  }
};
