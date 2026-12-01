/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    staticGenerationMaxConcurrency: 2,
    staticGenerationRetryCount: 2,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "hgbeblrqolaeezvmxmgk.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

module.exports = nextConfig;
