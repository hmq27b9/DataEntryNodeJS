//app.ts
import express, { Request, Response } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes";
import dataEntryPostgresRoutes from "./routes/dataEntryPostgresRoutes";
import dataEntryMongoRoutes from "./routes/dataEntryMongoRoutes";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT);

// CORS Configuration
// Allow the web frontend, the Android emulator, and all origins in dev
const allowedOrigins = [
  "http://localhost:5173",
  "http://10.0.2.2:5000", // Android Emulator
];

if (process.env.NODE_ENV !== "production") {
  // Allow any origin during development (e.g., physical device on LAN)
  allowedOrigins.push("*");
}

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/data-entry-postgres", dataEntryPostgresRoutes);
app.use("/api/data-entry-mongo", dataEntryMongoRoutes);

// Health check
app.get("/api", (_req: Request, res: Response) => {
  res.json({ message: "DataEntryNodeJS API running" });
});

// Production: serve built app from dist
if (process.env.NODE_ENV === "production") {
  const FRONTENDS = {
    react: "viewsReactJS",
    vue: "viewsVueJS",
    angular: "viewsAngular",
    svelte: "viewsSvelte",
  } as const;
  const arg = process.argv.find((a) => a.startsWith("--frontend="));
  const key = (arg?.split("=")[1] ?? "react") as keyof typeof FRONTENDS;
  const frontend = FRONTENDS[key] ?? FRONTENDS.react;
  const distPath = path.join(__dirname, "..", frontend, "dist");
  console.log(`🖥️  Serving ${frontend} from ${distPath}`);

  app.use(express.static(distPath));
  app.get("/*splat", (_req: Request, res: Response) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`🚀 API running on http://localhost:${PORT}`);
  console.log(`📱 Android Emulator uses http://10.0.2.2:${PORT}`);
});
