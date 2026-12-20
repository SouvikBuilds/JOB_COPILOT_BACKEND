import { config } from "./envConfig.js";
import { QdrantClient } from "@qdrant/js-client-rest";

export const qdrantClient = new QdrantClient({
  url: config.QDRANT_URL,
  ...(config.QDRANT_API_KEY && { apiKey: config.QDRANT_API_KEY }),
});
