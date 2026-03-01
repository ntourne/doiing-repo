import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@monorepo/db', '@monorepo/utils'],
};

export default nextConfig;
