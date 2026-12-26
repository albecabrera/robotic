import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  basePath: process.env.BASE_PATH ?? "",
  // Exposed so client components can address files in public/ under the base path.
  env: { NEXT_PUBLIC_BASE_PATH: process.env.BASE_PATH ?? "" },
  trailingSlash: true,
};

export default nextConfig;
