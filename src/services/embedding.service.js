import pipe from "../config/pipeline.js";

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
