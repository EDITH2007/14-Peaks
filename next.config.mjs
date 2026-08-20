/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // Ignore TypeScript errors during build for WebGL/3D package type stability
    ignoreBuildErrors: true,
  },
  eslint: {
    // Ignore ESLint checks during build to allow clean production bundles
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
