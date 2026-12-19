import type { NextConfig } from "next";

function getPublicationImagePattern() {
  const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!configuredUrl) return [];
  try {
    const url = new URL(configuredUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") return [];
    return [{
      protocol: url.protocol === "https:" ? "https" as const : "http" as const,
      hostname: url.hostname,
      port: url.port,
      pathname: "/storage/v1/object/public/**",
    }];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      ...getPublicationImagePattern(),
    ],
  },
  async redirects() {
    return [
      {
        source: "/dialogue/le-cheval",
        destination: "/dialogue/202609",
        permanent: true,
      },
      {
        source: "/festival",
        destination: "/exposition",
        permanent: true,
      },
      {
        source: "/festival/:path*",
        destination: "/exposition/:path*",
        permanent: true,
      },
      {
        source: "/opportunites/emerging-artists-2027",
        destination: "/opportunites",
        permanent: true,
      },
      {
        source: "/opportunites/emerging-artists-2028",
        destination: "/opportunites",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
