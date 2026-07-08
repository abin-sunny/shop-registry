import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Server Actions check the request's Origin against the server's own
      // host to block CSRF. Dev tunnel domains (VS Code port forwarding,
      // ngrok, Codespaces, etc.) don't match `localhost`, so they must be
      // allowlisted explicitly — remove/adjust before deploying.
      // `*` matches exactly one subdomain segment; devtunnels hosts look like
      // <id>-<port>.<region>.devtunnels.ms (two segments), so this needs `**`.
      allowedOrigins: ["**.devtunnels.ms"],
    },
  },
};

export default nextConfig;
