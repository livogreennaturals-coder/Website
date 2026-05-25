import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import path from "path";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

// In Docker (SERVE_STATIC=true), the Express server also serves the built
// React frontend from the /public folder copied in during the Docker build.
// This way a single container handles both the API and the website.
if (process.env.SERVE_STATIC === "true") {
  const staticDir = path.join(process.cwd(), "public");
  app.use(express.static(staticDir));
  // For client-side routing — always serve index.html for unknown paths
  app.get("*", (_req, res) => {
    res.sendFile(path.join(staticDir, "index.html"));
  });
  logger.info({ staticDir }, "Serving static frontend files");
}

export default app;
