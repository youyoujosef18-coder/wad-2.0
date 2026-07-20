/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: process.cwd(),
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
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
