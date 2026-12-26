/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbopackFileSystemCacheForBuild: true,
  },
  typescript: {
    // `bun run build` runs native `tsgo --noEmit` first and sets SKIP_NEXT_TYPECHECK=1
    // to avoid running slow JS `tsc` a second time. Raw `next build` still typechecks.
    ignoreBuildErrors: process.env.SKIP_NEXT_TYPECHECK === "1",
  },
};

module.exports = nextConfig;
