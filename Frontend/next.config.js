/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  async redirects() {
    return [
      {
        source: "/ring-builder",
        destination: "/customize",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/sapphire-journey",
        destination: "/sapphire-journey.html",
      },
    ];
  },
};

module.exports = nextConfig;
