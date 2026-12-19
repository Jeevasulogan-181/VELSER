/** @type {import('next').NextConfig} */
const nextConfig = {
  // Separate build folder per theme so two dev servers (ports 3000 & 3001) can run side by side.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Pin the project root: a stray lockfile in the parent folder otherwise makes
  // Turbopack pick the wrong root, which breaks next/font/google.
  turbopack: {
    root: import.meta.dirname,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    // Product photos are uploaded through admin server actions (default limit is 1 MB)
    serverActions: { bodySizeLimit: '6mb' },
  },
}

export default nextConfig
