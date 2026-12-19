
import app from "./app.js";
import { env } from "./config/env.js";
import connectDatabase from "./config/database.js";
import { connectAuthDatabase } from "./config/authDatabase.js";

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();
    await connectAuthDatabase();

    const server = app.listen(env.PORT, () => {
      console.log(`Bechedaw API running on port ${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
    });

    const shutdown = (): void => {
      server.close(() => {
        console.log("Bechedaw server stopped");
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to start Bechedaw server:", error);
    process.exit(1);
  }
};

startServer();