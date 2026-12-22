import { config } from "./config/envConfig.js";
import { connectDB } from "./config/db.js";
import { qdrantClient } from "./config/qdrant.js";

import app from "./app.js";
import { startCron } from "./jobs/daily.cron.js";

const PORT = config.PORT || 4000;
const embeddingSize = 384;

const initDB = async () => {
  try {
    if (
      (await qdrantClient.collectionExists("resume_chunks")).exists === true
    ) {
      return null;
    }

    const collection = await qdrantClient.createCollection("resume_chunks", {
      vectors: {
        size: embeddingSize,
        distance: "Cosine",
      },
    });

    return collection;
  } catch (error) {
    console.log("Error while creating collection: ", error);
    throw error;
  }
};
connectDB()
  .then(async () => {
    await initDB();
    startCron();
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.log("Start up failed: ", error);
    process.exit(1);
  });
