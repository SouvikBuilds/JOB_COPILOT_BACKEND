import Groq from "groq-sdk";
import { config } from "./envConfig.js";

const groqClient = new Groq({
  apiKey: config.GROQ_API_KEY,
});

export default groqClient;
