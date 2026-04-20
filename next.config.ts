import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client"],
  env: {
    GROQ_API_KEY: process.env.GROQ_API_KEY ?? "",
  },
};

export default nextConfig;
