import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;

const config: NextConfig = {
  // Lets the site resize and compress uploaded pictures
  images: { remotePatterns: supabase ? [new URL(`${supabase}/storage/v1/object/public/media/**`)] : [] },
  // Lets forms work through the Codespaces preview address (development only)
  ...(dev && {
    allowedDevOrigins: ["*.app.github.dev"],
    experimental: { serverActions: { allowedOrigins: ["localhost:3000", "*.app.github.dev"] } },
  }),
};

export default config;
