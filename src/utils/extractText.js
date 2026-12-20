import fs from "fs/promises";
import { PDFParse } from "pdf-parse";

export const extractText = async (filePath) => {
  if (!filePath) throw new Error("File path is missing");

  const buffer = await fs.readFile(filePath);
  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();
    return result.text
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  } catch (error) {
    console.log("Error while parsing pdf: ", error);
    throw error;
  } finally {
    await parser.destroy();
  }
};


