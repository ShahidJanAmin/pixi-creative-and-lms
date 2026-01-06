/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',

  images: {
    domains: ['pixigroup.co'], // Fixed domain
    unoptimized: true,
  },

  reactStrictMode: true,
};

export default nextConfig;
