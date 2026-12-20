import dotenv from "dotenv";

dotenv.config();

export const config = {
  PORT: process.env.PORT,
  DB_NAME: process.env.DB_NAME,
  ORIGIN: process.env.ORIGIN,
  MONGO_URI: process.env.MONGO_URI,
  GROQ_API_KEY: process.env.GROQ_API_KEY,
  QDRANT_URL: process.env.QDRANT_URL,
  GROQ_MODEL: process.env.GROQ_MODEL,
};
