/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    "@garantitakip/types",
    "@garantitakip/validation",
    "@garantitakip/domain",
    "@garantitakip/supabase",
    "@garantitakip/api-client",
    "@garantitakip/ui",
  ],
  experimental: {
    serverActions: {
      bodySizeLimit: "15mb",
    },
  },
};

export default nextConfig;
