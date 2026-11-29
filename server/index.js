import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import quotationRoutes from "./routes/quotationRoutes.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json());
app.use("/api/quotations", quotationRoutes);
app.use("/api", dashboardRoutes);

// Hidangkan website yang sudah di-build (folder dist)
app.use(express.static(path.join(__dirname, "../dist")));

app.use((req, res, next) => {
  const isClientRoute =
    req.path === "/dashboard" ||
    req.path.startsWith("/dashboard/") ||
    req.path === "/request-quotation" ||
    req.path === "/quotation-success";
  if (req.method !== "GET" || !isClientRoute) {
    return next();
  }

  return res.sendFile(path.join(__dirname, "../dist/index.html"), (error) => {
    if (error) next(error);
  });
});

app.use((error, req, res, next) => {
  console.error("API request failed:", error);

  if (res.headersSent) {
    return next(error);
  }

  return res.status(500).json({ message: "Internal server error" });
});

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`SWink API listening on port ${port}`);
});