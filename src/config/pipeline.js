import { pipeline } from "@huggingface/transformers";

const pipe = await pipeline(
  "feature-extraction",
  "Xenova/paraphrase-multilingual-MiniLM-L12-v2",
);

export default pipe;
