import type { NextConfig } from "next"

// The browser calls `/server-api/*` on the Next.js origin. Next proxies those
// requests to the deployed Express API, which keeps auth cookies same-origin
// and avoids cross-domain cookie restrictions. Override the target in
// production with API_PROXY_TARGET (for example https://salonbook-server.vercel.app).
const apiProxyTarget = (
  process.env.API_PROXY_TARGET ||
  process.env.NEXT_PUBLIC_API_PROXY_TARGET ||
  "http://localhost:5000"
).replace(/\/+$/, "")

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/server-api/:path*",
        destination: `${apiProxyTarget}/:path*`,
      },
    ]
  },
}

export default nextConfig
