import Link from "next/link";

export const metadata = {
    title: "Privacy Policy | TU Sathi"
};

export default function PrivacyPage() {
    return (
        <main className="container">
            <div style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 0 70px" }}>
                <section className="panel" style={{ padding: "35px", marginBottom: "25px", borderRadius: "16px" }}>
                    <div style={{ fontSize: "14px", marginBottom: "15px", opacity: 0.75 }}>
                        <Link href="/">Home</Link>
                        <span style={{ margin: "0 8px" }}>›</span>
                        <span>Privacy Policy</span>
                    </div>
                    <h1 style={{ margin: "0 0 10px", fontSize: "clamp(28px, 5vw, 42px)" }}>Privacy Policy</h1>
                    <p style={{ margin: 0, lineHeight: 1.7, opacity: 0.8 }}>
                        Your privacy matters to us. This Privacy Policy explains how TU Sathi collects, uses, protects and handles information when you use our website.
                    </p>
                </section>

                <article className="panel" style={{ padding: "35px", borderRadius: "16px", lineHeight: 1.8 }}>
                    <section style={{ marginBottom: "28px" }}>
                        <h2>1. Introduction</h2>
                        <p>TU Sathi is an educational platform designed to help Tribhuvan University students access academic notes, syllabus, old questions, board papers, and official notices.</p>
                    </section>
                    <section style={{ marginBottom: "28px" }}>
                        <h2>2. Information We Collect</h2>
                        <p>We only collect information you voluntarily provide—such as your name, email, and college when contributing notes, contacting us, or subscribing to updates.</p>
                    </section>
                    <section style={{ marginBottom: "28px" }}>
                        <h2>3. How We Use Information</h2>
                        <p>Submitted information is used solely to review contributed notes, credit contributors, reply to inquiries, and send optional academic updates.</p>
                    </section>
                    <section>
                        <h2>4. Contact</h2>
                        <p>If you have questions about this policy, email us at <a href="mailto:official.tusathi@gmail.com">official.tusathi@gmail.com</a>.</p>
                    </section>
                </article>
            </div>
        </main>
    );
}
