/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: process.cwd(),
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  experimental: {
    // Keep prefetched pages in the client router cache so navigating between
    // pages is instant. Without this, Next 15 treats dynamic pages as stale
    // immediately (staleTime 0) and re-fetches from the server on every click,
    // which is the delay felt when moving between pages. Admin content edits
    // still appear on a fresh load / within this window.
    staleTimes: { dynamic: 30, static: 180 },
  },
  async rewrites() {
    return {
      // Serve every /uploads/* request from the persistent uploads directory
      // (project folder locally, mounted volume in production) via the media
      // serve route, instead of Next's build-time static public/ snapshot.
      beforeFiles: [{ source: "/uploads/:path*", destination: "/api/media/serve/:path*" }],
    };
  },
};

export default nextConfig;
