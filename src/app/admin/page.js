import { redirect } from "next/navigation";

export default function AdminRedirectPage() {
    const dashboardUrl =
        process.env.NEXT_PUBLIC_DASHBOARD_URL ||
        (process.env.NODE_ENV === "production"
            ? "/dashboard"
            : "http://localhost:3001");
    redirect(dashboardUrl);
}
