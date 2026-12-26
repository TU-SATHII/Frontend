"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";

export default function Footer() {
    const pathname = usePathname();
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState({ text: "", ok: false });
    const [loading, setLoading] = useState(false);

    if (pathname === "/viewer") return null;

    async function handleSubscribe(e) {
        e.preventDefault();
        const clean = email.trim();
        if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
            setStatus({ text: "Please enter a valid email address.", ok: false });
            return;
        }
        setLoading(true);
        setStatus({ text: "", ok: false });
        try {
            const data = await api.subscribeEmail(clean);
            setStatus({ text: data?.message || "Successfully subscribed!", ok: true });
            setEmail("");
        } catch (err) {
            setStatus({ text: err.message || "Unable to subscribe right now.", ok: false });
        } finally {
            setLoading(false);
        }
    }

    return (
        <footer className="footer">
            <div className="container footer-grid">
                <div className="footer-brand">
                    <Link className="brand" href="/" aria-label="TU Sathi Home">
                        <img className="brand-logo" src="/assets/logo/logo.png" alt="TU Sathi Logo" />
                        <span>
                            <strong>TU Sathi <span>Nepal</span></strong>
                            <small>Your Study Partner</small>
                        </span>
                    </Link>
                    <p>
                        A platform for students to access quality notes, syllabus, old questions, and final board question papers.
                    </p>
                    <div className="social" aria-label="Social media links">
                        <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">f</a>
                        <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">◎</a>
                        <a href="https://www.tiktok.com/" target="_blank" rel="noopener noreferrer" aria-label="TikTok">♪</a>
                    </div>
                </div>

                <div className="footer-column footer-quick-links">
                    <h3>Quick Links</h3>
                    <ul>
                        <li><Link href="/">Home</Link></li>
                        <li><Link href="/courses">Courses</Link></li>
                        <li><Link href="/announcements">TU News</Link></li>
                        <li><Link href="/contribute">Contribute Notes</Link></li>
                        <li><Link href="/about">About Us</Link></li>
                        <li><Link href="/contact">Contact Us</Link></li>
                    </ul>
                </div>

                <div className="footer-column footer-popular">
                    <h3>Popular Courses</h3>
                    <ul>
                        <li><Link href="/courses/bbs">BBS</Link></li>
                        <li><Link href="/courses/bba">BBA</Link></li>
                        <li><Link href="/courses/bca">BCA</Link></li>
                        <li><Link href="/courses/bsc-csit">BSc CSIT</Link></li>
                        <li><Link href="/courses/bit">BIT</Link></li>
                        <li><Link href="/courses/bim">BIM</Link></li>
                    </ul>
                </div>

                <div className="footer-column footer-contact-column">
                    <h3>Contact Us</h3>
                    <ul className="footer-contact">
                        <li>
                            <span aria-hidden="true">✉</span>
                            <a href="mailto:official.tusathi@gmail.com">official.tusathi@gmail.com</a>
                        </li>
                        <li>
                            <span aria-hidden="true">⌖</span>
                            <span>Dang, Nepal</span>
                        </li>
                        <li>
                            <span aria-hidden="true">◷</span>
                            <span>Sun - Fri (9AM - 6PM)</span>
                        </li>
                    </ul>
                </div>

                <div className="footer-column footer-subscribe">
                    <h3>SUBSCRIBE</h3>
                    <p>Get the latest updates delivered to your inbox.</p>
                    <form className="subscribe-form" onSubmit={handleSubscribe} noValidate>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="Your email"
                            autoComplete="email"
                            required
                        />
                        <button type="submit" disabled={loading} aria-label="Subscribe">
                            {loading ? "…" : "➤"}
                        </button>
                    </form>
                    {status.text && (
                        <p
                            className="subscribe-message"
                            aria-live="polite"
                            style={{ color: status.ok ? "#74c69d" : "#fca5a5" }}
                        >
                            {status.text}
                        </p>
                    )}
                </div>

                <div className="footer-support">
                    <h3>Support TU Sathi</h3>
                    <p>Keep quality education free for everyone.</p>
                    <div className="mini-qr">
                        <img
                            src="/assets/images/esewa.png"
                            alt="Support TU Sathi via eSewa"
                            loading="lazy"
                            width={110}
                            height={110}
                        />
                    </div>
                    <span className="support-label">Support us via eSewa</span>
                </div>
            </div>

            <div className="container copyright">
                <span>© 2026 TU Sathi. All rights reserved.</span>
                <div className="legal-links">
                    <Link href="/privacy">Privacy Policy</Link>
                    <span aria-hidden="true">|</span>
                    <Link href="/terms">Terms of Use</Link>
                </div>
            </div>
        </footer>
    );
}
