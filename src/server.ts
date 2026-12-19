
import app from "./app.js";
import { env } from "./config/env.js";

const server = app.listen(env.PORT, () => {
  console.log(`Bechedaw API running on port ${env.PORT}`);
  console.log(`Environment: ${env.NODE_ENV}`);
});

process.on("SIGINT", () => {
  server.close(() => {
    console.log("Bechedaw server stopped");
    process.exit(0);
  });
});

process.on("SIGTERM", () => {
  server.close(() => {
    console.log("Bechedaw server stopped");
    process.exit(0);
  });
});