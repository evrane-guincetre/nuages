import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// Nombre de nuages de cette version : sert à annoncer « Nouveaux nuages disponibles »
const nbNuages = fs.readdirSync(path.join(__dirname, "content", "nuages")).filter((f) => f.endsWith(".json")).length;

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: __dirname },
  env: { NEXT_PUBLIC_NB_NUAGES: String(nbNuages) },
};

export default nextConfig;
