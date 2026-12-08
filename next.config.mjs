/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  // All pages are static, so keep prefetched route payloads in the client router cache longer (seconds).
  experimental: {
    staleTimes: { dynamic: 300, static: 600 },
    serverComponentsExternalPackages: ["web-push"],
    // The formula-sheet page images live outside /public and are read from disk by this route, so make sure they ship with it.
    outputFileTracingIncludes: { "/api/physics/formulas/[page]": ["./assets/physics-formula-sheet/**"] },
  },
  async headers() {
    return [{ source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }, { key: "Service-Worker-Allowed", value: "/" }] }];
  },
};
export default nextConfig;
