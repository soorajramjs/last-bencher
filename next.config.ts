import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // dev only: lets 127.0.0.1 load dev assets (handy for testing a fresh save next to localhost)
  allowedDevOrigins: ['127.0.0.1'],
};

export default nextConfig;
