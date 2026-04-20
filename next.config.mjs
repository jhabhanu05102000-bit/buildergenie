/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  // Disable static generation for pages that use browser APIs
  experimental: {
    // This helps prevent build errors with client-side only code
    workerThreads: false,
    cpus: 1
  },
  // Configure build behavior
  trailingSlash: false,
  webpack: (config, { isServer }) => {
    // Handle client-side only modules during build
    if (isServer) {
      config.externals = config.externals || [];
      config.externals.push({
        'localStorage': 'commonjs localStorage',
        'window': 'commonjs window',
        'document': 'commonjs document',
        'navigator': 'commonjs navigator'
      });
    }

    // Handle modules with private class fields
    config.module.rules.unshift({
      test: /\.js$/,
      include: /[\\/]node_modules[\\/](undici|@firebase)/,
      use: {
        loader: 'babel-loader',
        options: {
          presets: ['@babel/preset-env'],
          plugins: [
            ['@babel/plugin-proposal-private-methods', { loose: true }],
            ['@babel/plugin-proposal-class-properties', { loose: true }],
            ['@babel/plugin-transform-private-property-in-object', { loose: true }]
          ]
        }
      }
    });

    return config;
  },
};

export default nextConfig;
