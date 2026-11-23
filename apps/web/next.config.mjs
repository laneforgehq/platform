/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep workspace packages transpiled from source during dev/build.
  transpilePackages: ['@laneforge/core', '@laneforge/ui', '@laneforge/types'],
};

export default nextConfig;
