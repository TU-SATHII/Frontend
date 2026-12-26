"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import CourseCard from "@/components/CourseCard";
import LatestNoticeDialog from "@/components/LatestNoticeDialog";
import { api } from "@/lib/api";
import { DEFAULT_COURSES, DEFAULT_NOTICES, sortCoursesByPriority } from "@/lib/config";

function formatShortDate(dateVal) {
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return dateVal || "Recent";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function HomePage() {
    const router = useRouter();
    const [courses, setCourses] = useState(DEFAULT_COURSES);
    const [notices, setNotices] = useState(DEFAULT_NOTICES.slice(0, 3));
    const [latestLiveNotice, setLatestLiveNotice] = useState(null);
    const [query, setQuery] = useState("");

    useEffect(() => {
        api.getCourses()
            .then(data => {
                if (data.length) setCourses(data);
            })
            .catch(() => {});

        api.getNotices()
            .then(data => {
                if (data.length) {
                    const sorted = [...data].sort(
                        (a, b) => new Date(b.createdAt || b.date || 0) - new Date(a.createdAt || a.date || 0)
                    );
                    setNotices(sorted.slice(0, 3));
                    setLatestLiveNotice(sorted[0]);
                }
            })
            .catch(() => {});
    }, []);

    const sortedCourses = sortCoursesByPriority(courses);
    const featured = sortedCourses.slice(0, 7);
    const quickChips = sortedCourses.slice(0, 5);

    function handleSearch(e) {
        e.preventDefault();
        const q = query.trim().toLowerCase();
        if (!q) {
            router.push("/courses");
            return;
        }
        const match = sortedCourses.find(
            c =>
                c.name.toLowerCase().includes(q) ||
                (c.subtitle || "").toLowerCase().includes(q) ||
                (c.slug || "").includes(q)
        );
        if (match) {
            router.push(`/courses/${encodeURIComponent(match.slug || match._id)}`);
        } else {
            router.push("/courses");
        }
    }

    function openNotice(notice) {
        if (!notice.link) {
            router.push("/announcements");
            return;
        }
        if (/\.pdf(\?|$)/i.test(notice.link)) {
            router.push(`/viewer?file=${encodeURIComponent(notice.link)}&title=${encodeURIComponent(notice.title || "Notice")}`);
        } else {
            window.open(notice.link, "_blank", "noopener,noreferrer");
        }
    }

    return (
        <main>
            <section className="hero-section">
                <div className="container hero-layout">
                    <div className="hero-copy">
                        <span className="eyebrow">Tribhuvan University • Student Hub</span>
                        <h1>
                            Your calm home for <span>TU chapters, PDFs &amp; official news.</span>
                        </h1>
                        <p className="hero-subtitle">
                            Browse faculty-wise syllabus, chapter notes, old questions, final board papers, and verified Tribhuvan University notices — free and built for focus.
                        </p>

                        <form className="hero-search" onSubmit={handleSearch} role="search">
                            <span aria-hidden="true" style={{ color: "var(--subtle)", fontSize: "16px" }}>⌕</span>
                            <input
                                type="search"
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                placeholder="Search your faculty (e.g., BSc CSIT, BCA, BBA, BBS...)"
                                aria-label="Search faculty"
                            />
                            <button type="submit" className="btn">Explore</button>
                        </form>

                        <div className="hero-chips">
                            <span className="hero-chips-label">Popular:</span>
                            {quickChips.map(c => (
                                <Link
                                    key={c._id || c.slug}
                                    href={`/courses/${encodeURIComponent(c.slug || c._id)}`}
                                    className="hero-chip"
                                >
                                    {c.name}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Live TU Snapshot Card */}
                    <aside className="hero-snapshot" aria-label="Latest TU Updates">
                        <div className="snapshot-head">
                            <div className="snapshot-title">
                                <span className="live-dot" aria-hidden="true" />
                                Official TU Updates
                            </div>
                            <span className="snapshot-tag">Live Feed</span>
                        </div>

                        <div className="snapshot-notice-list">
                            {notices.map((n, idx) => (
                                <button
                                    key={n._id || idx}
                                    type="button"
                                    className="snapshot-notice"
                                    onClick={() => openNotice(n)}
                                >
                                    <span className="snapshot-notice-icon" aria-hidden="true">📣</span>
                                    <span>
                                        <strong>{n.title}</strong>
                                        <small>
                                            {(n.faculty && n.faculty !== "All" ? `${n.faculty} • ` : "")}
                                            {formatShortDate(n.date || n.createdAt)}
                                        </small>
                                    </span>
                                </button>
                            ))}
                        </div>

                        <div className="snapshot-metrics">
                            <div className="snapshot-metric">
                                <strong>{courses.length}+</strong>
                                <span>Faculties</span>
                            </div>
                            <div className="snapshot-metric">
                                <strong>Free</strong>
                                <span>All PDFs</span>
                            </div>
                            <div className="snapshot-metric">
                                <strong>100%</strong>
                                <span>Verified</span>
                            </div>
                        </div>
                    </aside>
                </div>
            </section>

            {/* =====================================================
                FACULTIES / COURSES GRID
               ===================================================== */}
            <section className="container section">
                <div className="section-head-row">
                    <div>
                        <h2 className="section-title">Browse by Faculty</h2>
                        <p className="section-lead">
                            Select your program to explore semesters, subjects, chapter notes, and official syllabus PDFs.
                        </p>
                    </div>
                    <Link href="/courses" className="section-link">View all faculties →</Link>
                </div>

                <div className="course-grid">
                    {featured.map(course => (
                        <CourseCard key={course._id || course.slug} course={course} />
                    ))}

                    <Link href="/courses" className="course-card more-course">
                        <div className="course-top">
                            <span className="icon" aria-hidden="true">＋</span>
                            <div>
                                <h3>All Faculties</h3>
                                <p>Explore every TU program</p>
                            </div>
                        </div>
                        <p className="course-card-desc">
                            Browse BSc CSIT, BCA, BBA, BBS, BIT, BSc, BA, BIM, BHM, B.Ed and more.
                        </p>
                        <div className="course-card-foot">
                            <span className="course-badge">{courses.length} programs</span>
                            <span className="course-link">See all →</span>
                        </div>
                    </Link>
                </div>
            </section>

            {/* =====================================================
                LATEST TU NEWS & NOTICES
               ===================================================== */}
            <section className="container section" style={{ paddingTop: "12px" }}>
                <div className="section-head-row">
                    <div>
                        <span className="eyebrow amber">Tribhuvan University</span>
                        <h2 className="section-title">Latest Notices &amp; Exam News</h2>
                    </div>
                    <Link href="/announcements" className="section-link">All TU notices →</Link>
                </div>

                <div className="home-news-grid">
                    {notices.map((n, idx) => (
                        <button
                            key={n._id || idx}
                            type="button"
                            className="home-news-card"
                            onClick={() => openNotice(n)}
                        >
                            <div className="home-news-meta">
                                <span className="home-news-badge">{n.category || "Notice"}</span>
                                <span className="home-news-date">{formatShortDate(n.date || n.createdAt)}</span>
                            </div>
                            <h3>{n.title}</h3>
                            <p>{n.description}</p>
                            <span className="home-news-link">Read official notice →</span>
                        </button>
                    ))}
                </div>
            </section>

            {/* =====================================================
                WHY TU SATHI PILLARS
               ===================================================== */}
            <section className="container section" style={{ paddingTop: "12px" }}>
                <div className="section-header">
                    <h2 className="section-title">Designed for Focused Studying</h2>
                    <p className="section-lead">Everything organized cleanly by faculty, semester, subject, and chapter.</p>
                </div>

                <div className="features">
                    <div className="feature">
                        <span className="icon" aria-hidden="true">📑</span>
                        <div>
                            <h3>Chapter-by-Chapter</h3>
                            <p>Clean sidebar navigation lets you jump straight between chapters without hunting through massive PDFs.</p>
                        </div>
                    </div>
                    <div className="feature">
                        <span className="icon" aria-hidden="true">📄</span>
                        <div>
                            <h3>Distraction-Free PDFs</h3>
                            <p>Syllabus, notes, old questions, and board papers open directly as crisp standalone PDFs.</p>
                        </div>
                    </div>
                    <div className="feature">
                        <span className="icon" aria-hidden="true">🏛</span>
                        <div>
                            <h3>Official TU Updates</h3>
                            <p>Filter notices, exams, results, and admissions from Tribhuvan University by your faculty.</p>
                        </div>
                    </div>
                    <div className="feature">
                        <span className="icon" aria-hidden="true">🤝</span>
                        <div>
                            <h3>Built by Students</h3>
                            <p>Share your PDF notes in seconds and get credited right alongside your batchmates.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* =====================================================
                CONTRIBUTE CTA BANNER
               ===================================================== */}
            <section className="container section" style={{ paddingTop: "8px" }}>
                <div className="cta-banner">
                    <div>
                        <h2>Have notes or past papers to share?</h2>
                        <p>
                            Upload your PDF notes for any TU subject. Once reviewed, they are published right under that subject so thousands of students can benefit.
                        </p>
                    </div>
                    <Link href="/contribute" className="btn-light">
                        ＋ Contribute Notes (PDF)
                    </Link>
                </div>
            </section>
            {/* Latest Notice Dialog (auto-opens once per session if a live notice exists) */}
            <LatestNoticeDialog notice={latestLiveNotice} onOpenNotice={openNotice} />
        </main>
    );
}
