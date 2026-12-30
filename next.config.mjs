/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  transpilePackages: ["three"],
  serverExternalPackages: ["opentype.js", "sharp", "playwright", "playwright-core", "@google/genai", "cheerio", "pdf-parse"],
  outputFileTracingIncludes: {
    "/api/studio/render": ["./src/assets/fonts/*.ttf"],
    "/api/autosocial/cron": ["./src/assets/fonts/*.ttf", "./logo.png"],
    "/api/autosocial/action": ["./src/assets/fonts/*.ttf", "./logo.png"],
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
