import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  transpilePackages: ["@rainbow-me/rainbowkit", "viem"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lucide.dev",
        pathname: "/**",
      },
    ],
  },
  typescript: {
    ignoreBuildErrors: process.env.NEXT_PUBLIC_IGNORE_BUILD_ERROR === "true",
  },
  eslint: {
    ignoreDuringBuilds: process.env.NEXT_PUBLIC_IGNORE_BUILD_ERROR === "true",
  },
  outputFileTracingExcludes: {
    "*": [
      "node_modules/@swc/core-linux-x64-gnu",
      "node_modules/@swc/core-linux-x64-musl",
      "node_modules/@esbuild",
      "node_modules/webpack",
      "node_modules/rollup",
      "node_modules/terser",
      ".next/cache",
      "**/foundry/out/**",
      "**/foundry/node_modules/**",
      "**/foundry/cache/**",
    ],
  },
  webpack: (config, { isServer }) => {
    const path = require("path");
    const workspaceRoot = path.resolve(__dirname, "../..");
    
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
    };
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        buffer: require.resolve("buffer/"),
        process: require.resolve("process/browser"),
        crypto: false, // viem uses @noble/hashes for browser crypto
        child_process: false,
        os: false,
        path: false,
        stream: false,
        util: false,
        assert: false,
        constants: false,
        events: false,
        http: false,
        https: false,
        http2: false,
        url: false,
        zlib: false,
        module: path.join(__dirname, "polyfills/module.js"),
      };
      
      // Handle node: protocol imports in browser
      const webpack = require("webpack");
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/^node:/, (resource: { request: string }) => {
          // Replace node:module with our polyfill
          if (resource.request === "node:module") {
            resource.request = path.join(__dirname, "polyfills/module.js");
          } else {
            resource.request = resource.request.replace(/^node:/, "");
          }
        }),
        // Ignore Node.js-only packages that can't work in browser
        new webpack.IgnorePlugin({
          resourceRegExp: /^(detect-libc|node-gyp-build-optional-packages|msgpackr-extract)$/,
        }),
        // Replace axios Node.js version with browser version
        new webpack.NormalModuleReplacementPlugin(
          /axios\/dist\/node\/axios\.cjs$/,
          (resource: { request: string }) => {
            resource.request = path.join(workspaceRoot, "node_modules/axios/dist/browser/axios.cjs");
          }
        ),
        // Replace msgpackr Node.js version with browser version
        new webpack.NormalModuleReplacementPlugin(
          /msgpackr\/dist\/node\.cjs$/,
          (resource: { request: string }) => {
            // Browser entry point is index.js according to package.json exports
            resource.request = path.join(workspaceRoot, "node_modules/msgpackr/index.js");
          }
        )
      );
      
      // Force axios and msgpackr to use browser versions (via alias as fallback)
      const axiosBrowserPath = path.join(workspaceRoot, "node_modules/axios/dist/browser/axios.cjs");
      // Browser entry point is index.js according to package.json exports
      const msgpackrBrowserPath = path.join(workspaceRoot, "node_modules/msgpackr/index.js");
      config.resolve.alias = {
        ...(config.resolve.alias || {}),
        "axios/dist/node/axios.cjs": axiosBrowserPath,
        "msgpackr/dist/node.cjs": msgpackrBrowserPath,
        // Ensure msgpackr always uses browser version
        msgpackr: msgpackrBrowserPath,
      };
    }

    // Ensure proper module resolution for viem and its subpaths
    // Include workspace root node_modules for monorepo support
    config.resolve.modules = [
      "node_modules",
      path.join(workspaceRoot, "node_modules"),
      ...(config.resolve.modules || []),
    ];
    config.resolve.extensionAlias = {
      ...config.resolve.extensionAlias,
      ".js": [".js", ".ts", ".tsx"],
    };
    
    // Ensure webpack respects package.json exports
    config.resolve.conditionNames = ["import", "require", "node", "default"];
    
    // Explicitly alias viem to ensure @arcana/ca-common can resolve it
    // Use the package directory so webpack can handle both ESM and CJS
    const viemPackagePath = path.dirname(require.resolve("viem/package.json"));
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      viem: viemPackagePath,
    };

    config.externals.push("pino-pretty", "lokijs", "encoding");
    
    return config;
  },
  experimental: {
    swcTraceProfiling: false,
  },
};

const isIpfs = process.env.NEXT_PUBLIC_IPFS_BUILD === "true";

if (isIpfs) {
  nextConfig.output = "export";
  nextConfig.trailingSlash = true;
  nextConfig.images = {
    unoptimized: true,
  };
}

export default nextConfig;
