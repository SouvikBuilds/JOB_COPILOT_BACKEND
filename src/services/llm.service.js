import groqClient from "../config/groq.js";
import { config } from "../config/envConfig.js";

export const ask_llm = async (user_prompt, sys_prompt) => {
  try {
    const response = await groqClient.chat.completions.create({
      model: config.GROQ_MODEL,
      messages: [
        {
          role: "system",
          content: sys_prompt,
        },
        {
          role: "user",
          content: user_prompt,
        },
      ],
      temperature: 0.1,
      response_format: {
        type: "json_object",
      },
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.log("Error while asking llm: ", error);
    throw error;
  }
};
