import Link from "next/link";

export const metadata = {
    title: "Terms of Use | TU Sathi"
};

export default function TermsPage() {
    return (
        <main className="container" style={{ paddingTop: "40px", paddingBottom: "70px" }}>
            <div className="breadcrumb" style={{ marginBottom: "24px" }}>
                <Link href="/">Home</Link>
                <span>›</span>
                <strong>Terms of Use</strong>
            </div>

            <section className="panel" style={{ padding: "40px", marginBottom: "24px", borderRadius: "16px" }}>
                <h1 style={{ margin: "0 0 12px", fontSize: "clamp(30px, 5vw, 42px)" }}>Terms of Use</h1>
                <p style={{ margin: 0, maxWidth: "720px", lineHeight: 1.7, color: "var(--muted)" }}>
                    Please read these terms carefully before using TU Sathi. By accessing or using this website, you agree to follow these terms and conditions.
                </p>
            </section>

            <article className="panel" style={{ padding: "35px", borderRadius: "16px", lineHeight: 1.8 }}>
                <section style={{ marginBottom: "28px" }}>
                    <h2>1. Educational Purpose</h2>
                    <p>TU Sathi provides study resources strictly for non-commercial educational use by students.</p>
                </section>
                <section style={{ marginBottom: "28px" }}>
                    <h2>2. Official University Information</h2>
                    <p>Tribhuvan University (tu.edu.np / iost.tu.edu.np / tuexam.edu.np) is the official authority for all notices, examination schedules, results, and curricula. Always cross-verify critical deadlines with official TU portals.</p>
                </section>
                <section>
                    <h2>3. Contributed Content</h2>
                    <p>Contributors confirm they own or have permission to share any PDF materials uploaded through the Contribute Notes page. Admin reserves the right to review, approve, or remove submissions.</p>
                </section>
            </article>
        </main>
    );
}
