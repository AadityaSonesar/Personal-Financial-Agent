const nextConfig = {
  transpilePackages: ['three'],
  serverExternalPackages: ['@mastra/core', '@mastra/pg', '@mastra/memory', 'pg'],
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin-allow-popups',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
