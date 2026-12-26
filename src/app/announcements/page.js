"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { DEFAULT_NOTICES } from "@/lib/config";
import "@/styles/announcements.css";

const FACULTIES = [
    { key: "all", label: "All Faculties" },
    { key: "BSc CSIT", label: "BSc CSIT" },
    { key: "BCA", label: "BCA" },
    { key: "BBA", label: "BBA" },
    { key: "BBS", label: "BBS" },
    { key: "BIT", label: "BIT" },
    { key: "BSC", label: "BSc" },
    { key: "BA", label: "BA" },
    { key: "BIM", label: "BIM" },
    { key: "BHM", label: "BHM" },
    { key: "B.Ed", label: "B.Ed" },
    { key: "IOST", label: "IOST" }
];

const CATEGORIES = ["all", "Notice", "Exam", "Result", "Admission", "Syllabus"];

function inferFaculty(notice) {
    if (notice.faculty && notice.faculty !== "All") return notice.faculty;
    const text = `${notice.title || ""} ${notice.description || ""}`.toLowerCase();
    if (text.includes("csit")) return "BSc CSIT";
    if (text.includes("bca")) return "BCA";
    if (text.includes("bba")) return "BBA";
    if (text.includes("bbs")) return "BBS";
    if (text.includes("bit")) return "BIT";
    if (text.includes("bhm")) return "BHM";
    if (text.includes("bim")) return "BIM";
    if (text.includes("b.ed") || text.includes("bed")) return "B.Ed";
    if (text.includes("iost") || text.includes("b.sc") || text.includes("bsc")) return "IOST";
    return "All TU";
}

function inferCategory(notice) {
    if (notice.category && notice.category !== "Notice") return notice.category;
    const text = `${notice.title || ""} ${notice.description || ""}`.toLowerCase();
    if (text.includes("result")) return "Result";
    if (text.includes("exam") || text.includes("schedule") || text.includes("center") || text.includes("centre")) return "Exam";
    if (text.includes("admission") || text.includes("entrance") || text.includes("भर्ना")) return "Admission";
    if (text.includes("syllabus") || text.includes("curriculum")) return "Syllabus";
    return notice.category || "Notice";
}

function formatDate(dateVal) {
    const parsed = new Date(dateVal);
    if (Number.isNaN(parsed.getTime())) return dateVal || "";
    return parsed
        .toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })
        .toUpperCase();
}

export default function AnnouncementsPage() {
    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [faculty, setFaculty] = useState("all");
    const [category, setCategory] = useState("all");
    const [search, setSearch] = useState("");

    useEffect(() => {
        api.getNotices()
            .then(data => {
                const list = data.length ? data : DEFAULT_NOTICES;
                list.sort((a, b) => new Date(b.createdAt || b.date || 0) - new Date(a.createdAt || a.date || 0));
                setNotices(list);
            })
            .catch(() => setNotices(DEFAULT_NOTICES))
            .finally(() => setLoading(false));
    }, []);

    const q = search.trim().toLowerCase();
    const filtered = notices.filter(n => {
        const fac = inferFaculty(n);
        const cat = inferCategory(n);
        if (faculty !== "all" && fac.toLowerCase() !== faculty.toLowerCase()) return false;
        if (category !== "all" && cat.toLowerCase() !== category.toLowerCase()) return false;
        if (q && !`${n.title || ""} ${n.description || ""} ${fac} ${cat}`.toLowerCase().includes(q)) return false;
        return true;
    });

    function openNotice(notice) {
        if (!notice.link) return;
        if (/\.pdf(\?|$)/i.test(notice.link)) {
            window.location.href = `/viewer?file=${encodeURIComponent(notice.link)}&title=${encodeURIComponent(notice.title || "Notice")}`;
        } else {
            window.open(notice.link, "_blank", "noopener,noreferrer");
        }
    }

    return (
        <main className="container section">
            <nav className="breadcrumb" aria-label="Breadcrumb">
                <Link href="/">Home</Link>
                <span aria-hidden="true">›</span>
                <strong>TU News &amp; Announcements</strong>
            </nav>

            <header className="section-header">
                <h1 className="section-title">Tribhuvan University News &amp; Notices</h1>
                <p className="section-lead">
                    Official notices, exam schedules, results, admission updates, and syllabus changes across BSc CSIT, BCA, BBA, BBS, BIT and all TU faculties.
                </p>
            </header>

            <section className="tu-official-banner panel">
                <div>
                    <span className="tu-official-pill">🏛 Official Source</span>
                    <h2>Tribhuvan University (TU) — Official Portals</h2>
                    <p>
                        Tribhuvan University is the official national platform that publishes verified academic notices, exam forms, results, and curricula. TU Sathi aggregates and organizes updates by faculty for easy student access.
                    </p>
                </div>
                <div className="tu-official-links">
                    <a href="https://tu.edu.np" target="_blank" rel="noopener noreferrer">tu.edu.np ↗</a>
                    <a href="https://iost.tu.edu.np/notices" target="_blank" rel="noopener noreferrer">IOST Notices ↗</a>
                    <a href="https://tuexam.edu.np" target="_blank" rel="noopener noreferrer">TU Exam ↗</a>
                    <a href="https://fomecd.edu.np" target="_blank" rel="noopener noreferrer">Management (FoM) ↗</a>
                </div>
            </section>

            <section className="news-filters panel" aria-label="Filter news">
                <div className="news-filter-row">
                    <span className="filter-label">Faculty:</span>
                    <div className="filter-pills">
                        {FACULTIES.map(f => (
                            <button
                                key={f.key}
                                type="button"
                                className={`filter-pill${faculty === f.key ? " active" : ""}`}
                                onClick={() => setFaculty(f.key)}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="news-filter-row">
                    <span className="filter-label">Type:</span>
                    <div className="filter-pills">
                        {CATEGORIES.map(c => (
                            <button
                                key={c}
                                type="button"
                                className={`filter-pill${category === c ? " active" : ""}`}
                                onClick={() => setCategory(c)}
                            >
                                {c === "all" ? "All" : c}
                            </button>
                        ))}
                    </div>
                    <input
                        type="search"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="news-search-input"
                        placeholder="Search news..."
                    />
                </div>
            </section>

            <section className="announcement-list" aria-label="TU Sathi announcements">
                {loading ? (
                    <div className="empty-state panel" style={{ padding: "36px", textAlign: "center" }}>
                        <p>Loading official TU notices...</p>
                    </div>
                ) : filtered.length > 0 ? (
                    filtered.map((notice, idx) => {
                        const fac = inferFaculty(notice);
                        const cat = inferCategory(notice);
                        return (
                            <article
                                key={notice._id || idx}
                                className="panel announcement-card"
                                tabIndex={0}
                                role="button"
                                onClick={() => openNotice(notice)}
                                onKeyDown={e => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        openNotice(notice);
                                    }
                                }}
                            >
                                <time className="announcement-date" dateTime={notice.date || ""}>
                                    {formatDate(notice.date || notice.createdAt)}
                                </time>
                                <div className="announcement-content">
                                    <div className="notice-badges">
                                        <span className="notice-badge faculty">{fac}</span>
                                        <span className="notice-badge category">{cat}</span>
                                    </div>
                                    <h2>{notice.title}</h2>
                                    <p>{notice.description}</p>
                                </div>
                                <span className="announcement-arrow" aria-hidden="true">→</span>
                            </article>
                        );
                    })
                ) : (
                    <div className="empty-state panel" style={{ padding: "36px", textAlign: "center" }}>
                        <h3>No matching notices found</h3>
                        <p>Try selecting &quot;All Faculties&quot; or clearing your search filter.</p>
                    </div>
                )}
            </section>
        </main>
    );
}
