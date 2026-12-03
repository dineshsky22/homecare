/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets a production build/test run without clashing with a running `npm run dev`
  distDir: process.env.NEXT_DIST_DIR || '.next',
};

export default nextConfig;
