"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import "@/styles/contact.css";

const SUBJECT_LABELS = {
    general: "General Question",
    feedback: "Feedback",
    notes: "Notes / Resources",
    technical: "Technical Problem",
    contribution: "Contribution",
    other: "Other"
};

export default function ContactPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ text: "", ok: false });

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setStatus({ text: "", ok: false });

        try {
            const payload = {
                name: name.trim(),
                email: email.trim(),
                subject: SUBJECT_LABELS[subject] || subject,
                message: message.trim()
            };
            const res = await api.sendMessage(payload);
            setStatus({ text: res?.message || "Your message has been sent successfully!", ok: true });
            setName("");
            setEmail("");
            setSubject("");
            setMessage("");
        } catch (err) {
            setStatus({ text: err.message || "Unable to send message.", ok: false });
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="container section contact-page">
            <section className="contact-hero">
                <div className="contact-hero-content">
                    <span className="contact-eyebrow">CONTACT US</span>
                    <h1>Contact Us</h1>
                    <h2>We&apos;d love to hear from you!</h2>
                    <p>
                        Have a question, suggestion, or feedback? Reach out to us anytime. Our team is always happy to hear from students and help make TU Sathi better.
                    </p>
                </div>
                <div className="contact-hero-art">
                    <div className="contact-envelope"><span>@</span></div>
                    <div className="contact-paper-plane">➤</div>
                </div>
            </section>

            <div className="contact-grid">
                <section className="form-card panel contact-form-card">
                    <div className="contact-card-heading">
                        <div className="contact-heading-icon">💬</div>
                        <div>
                            <h2>Send Us a Message</h2>
                            <p>Fill out the form below and we&apos;ll get back to you.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-grid">
                            <label className="field">
                                <span>Full Name</span>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder="Your full name"
                                    required
                                />
                            </label>

                            <label className="field">
                                <span>Email Address</span>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="you@email.com"
                                    required
                                />
                            </label>

                            <label className="field full">
                                <span>Subject</span>
                                <select value={subject} onChange={e => setSubject(e.target.value)} required>
                                    <option value="">Select a subject</option>
                                    <option value="general">General Question</option>
                                    <option value="feedback">Feedback</option>
                                    <option value="notes">Notes / Resources</option>
                                    <option value="technical">Technical Problem</option>
                                    <option value="contribution">Contribution</option>
                                    <option value="other">Other</option>
                                </select>
                            </label>

                            <label className="field full">
                                <span>Message</span>
                                <textarea
                                    value={message}
                                    onChange={e => setMessage(e.target.value)}
                                    placeholder="Write your message here..."
                                    rows={6}
                                    required
                                />
                            </label>
                        </div>

                        {status.text && (
                            <p
                                style={{
                                    padding: "10px 14px",
                                    borderRadius: "8px",
                                    marginBottom: "14px",
                                    fontSize: "13.5px",
                                    fontWeight: 600,
                                    background: status.ok ? "#dcfce7" : "#fee2e2",
                                    color: status.ok ? "#166534" : "#991b1b"
                                }}
                            >
                                {status.text}
                            </p>
                        )}

                        <button className="btn contact-submit-btn" type="submit" disabled={loading}>
                            {loading ? "Sending..." : "Send Message →"}
                        </button>
                    </form>
                </section>

                <aside className="form-card panel contact-info-card">
                    <div className="contact-card-heading">
                        <div className="contact-heading-icon">✆</div>
                        <div>
                            <h2>Get in Touch</h2>
                            <p>You can also reach us through the following channels.</p>
                        </div>
                    </div>

                    <div className="contact-info-item">
                        <div className="contact-info-icon">✉</div>
                        <div>
                            <strong>Email</strong>
                            <a href="mailto:official.tusathi@gmail.com">official.tusathi@gmail.com</a>
                        </div>
                    </div>

                    <div className="contact-info-item">
                        <div className="contact-info-icon">f</div>
                        <div>
                            <strong>Facebook</strong>
                            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer">Visit our Facebook</a>
                        </div>
                    </div>

                    <div className="contact-info-item">
                        <div className="contact-info-icon">◎</div>
                        <div>
                            <strong>Instagram</strong>
                            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">Visit our Instagram</a>
                        </div>
                    </div>

                    <div className="contact-info-item">
                        <div className="contact-info-icon">⌖</div>
                        <div>
                            <strong>Location</strong>
                            <span>Dang, Nepal</span>
                        </div>
                    </div>
                </aside>
            </div>
        </main>
    );
}
