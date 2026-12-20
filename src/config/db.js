import mongoose from "mongoose";
import { config } from "./envConfig.js";

export const connectDB = async () => {
  try {
    const connection = await mongoose.connect(
      `${config.MONGO_URI}/${config.DB_NAME}`,
    );

    console.log(
      "Database connected Successfully, DB HOST: ",
      connection.connection.host,
    );
  } catch (error) {
    console.log("Error while connecting database: ", error);
    throw error;
  }
};
