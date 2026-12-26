import Link from "next/link";

export default function NotFound() {
    return (
        <main className="container not-found">
            <div className="big-icon">404</div>
            <h1>Page Not Found</h1>
            <p style={{ color: "var(--muted)", marginTop: "8px" }}>
                The page you are looking for does not exist or has been moved.
            </p>
            <Link href="/" className="btn">
                ← Back to Home
            </Link>
        </main>
    );
}
