/** @type {import('next').NextConfig} */
const backendUrl = (
    process.env.BACKEND_URL ||
    (process.env.NODE_ENV === "production"
        ? "https://backend-8imn.onrender.com"
        : "http://localhost:5000")
).replace(/\/+$/, "");

const nextConfig = {
    reactStrictMode: true,
    images: {
        unoptimized: true
    },
    async rewrites() {
        return [
            {
                source: "/api/:path*",
                destination: `${backendUrl}/api/:path*`
            },
            {
                source: "/uploads/:path*",
                destination: `${backendUrl}/uploads/:path*`
            },
            {
                source: "/dashboard/:path*",
                destination: `${backendUrl}/dashboard/:path*`
            }
        ];
    }
};

export default nextConfig;
