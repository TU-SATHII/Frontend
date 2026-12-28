"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { buildCleanPdfEmbedUrl, buildDirectPdfUrl, getOrdinal, slugify } from "@/lib/config";
import "@/styles/subject.css";

function ChapterListIcon() {
    return (
        <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="chapter-item-icon"
        >
            <line x1="8" y1="6" x2="21" y2="6" />
            <line x1="8" y1="12" x2="21" y2="12" />
            <line x1="8" y1="18" x2="21" y2="18" />
            <circle cx="3.5" cy="6" r="1" fill="currentColor" />
            <circle cx="3.5" cy="12" r="1" fill="currentColor" />
            <circle cx="3.5" cy="18" r="1" fill="currentColor" />
        </svg>
    );
}

function SubjectDetailContent() {
    const { courseSlug, subjectSlug } = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();

    const [subject, setSubject] = useState(null);
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeChapterIdx, setActiveChapterIdx] = useState(0);

    useEffect(() => {
        let active = true;
        setLoading(true);

        api.getSubjectBySlug(subjectSlug, { course: courseSlug })
            .then(async data => {
                if (!active) return;
                setSubject(data);
                if (data?.courseId && typeof data.courseId === "object") {
                    setCourse(data.courseId);
                } else if (data?.courseId || courseSlug) {
                    const c = await api.getCourse(data?.courseId || courseSlug).catch(() => null);
                    if (active && c) setCourse(c);
                }

                const chCount = Array.isArray(data?.chapters) ? data.chapters.length : 0;
                const reqChapter = searchParams.get("chapter");
                if (reqChapter && chCount > 0) {
                    const matchIdx = data.chapters.findIndex(
                        c => c.slug === slugify(reqChapter) || String(c.number) === reqChapter || c._id === reqChapter
                    );
                    if (matchIdx >= 0) setActiveChapterIdx(matchIdx);
                }
            })
            .catch(() => {
                if (active) setSubject(null);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => { active = false; };
    }, [courseSlug, subjectSlug]);

    function handleSelectChapter(idx, chapter) {
        setActiveChapterIdx(idx);
        const params = new URLSearchParams(searchParams.toString());
        params.set("chapter", chapter.slug || slugify(chapter.title));
        router.replace(`?${params.toString()}`, { scroll: false });
    }

    if (loading) {
        return (
            <main className="subject-fullpage-state">
                <div className="panel" style={{ padding: "48px", textAlign: "center" }}>
                    <p style={{ color: "var(--muted)" }}>Loading subject...</p>
                </div>
            </main>
        );
    }

    if (!subject) {
        return (
            <main className="subject-fullpage-state">
                <div className="panel" style={{ padding: "48px", textAlign: "center" }}>
                    <h1>Subject Not Found</h1>
                    <p style={{ color: "var(--muted)", margin: "10px 0 20px" }}>
                        We could not find this subject. Please browse from the courses list.
                    </p>
                    <Link href="/courses" className="btn">Browse Courses</Link>
                </div>
            </main>
        );
    }

    const chapters = Array.isArray(subject.chapters)
        ? [...subject.chapters].sort((a, b) => (a.order || a.number || 0) - (b.order || b.number || 0))
        : [];
    const activeChapter = chapters[activeChapterIdx] || chapters[0] || null;
    const prevChapter = activeChapterIdx > 0 ? chapters[activeChapterIdx - 1] : null;
    const nextChapter = activeChapterIdx < chapters.length - 1 ? chapters[activeChapterIdx + 1] : null;

    const courseName = course?.name || "TU Faculty";
    const resolvedCourseSlug = course?.slug || slugify(courseName) || courseSlug;
    const isYearly = String(course?.structureType || "semester").toLowerCase().includes("year");
    const lvlLabel = `${subject.level}${getOrdinal(subject.level)} ${isYearly ? "Year" : "Semester"}`;

    const questionBankHref = `/courses/${encodeURIComponent(resolvedCourseSlug)}?tab=question_banks&period=${encodeURIComponent(subject.level || 1)}`;
    const contributeHref = `/contribute?course=${encodeURIComponent(course?._id || "")}&period=${encodeURIComponent(subject.level || 1)}&subject=${encodeURIComponent(subject._id || "")}&type=notes`;

    const rawContent = String(activeChapter?.content || "").trim();
    const isHtmlContent = /<[a-z][\s\S]*>/i.test(rawContent);

    return (
        <main className="subject-split-shell">
            {/* Full-Height Left Chapters Sidebar */}
            <aside className="subject-split-sidebar" aria-label="Chapters navigation">
                <div className="subject-sidebar-top">
                    <Link
                        href={`/courses/${encodeURIComponent(resolvedCourseSlug)}?period=${encodeURIComponent(subject.level || 1)}`}
                        className="subject-back-link"
                    >
                        ← {courseName} • {lvlLabel}
                    </Link>
                    <div className="subject-sidebar-title-row">
                        <h2>{subject.name}</h2>
                        <span className="count-pill">{chapters.length}</span>
                    </div>
                </div>

                {chapters.length > 0 ? (
                    <nav className="subject-chapter-list">
                        {chapters.map((ch, idx) => (
                            <button
                                key={ch._id || idx}
                                type="button"
                                className={`subject-chapter-item${idx === activeChapterIdx ? " active" : ""}`}
                                onClick={() => handleSelectChapter(idx, ch)}
                            >
                                <ChapterListIcon />
                                <span className="subject-chapter-title">{ch.title}</span>
                            </button>
                        ))}
                    </nav>
                ) : (
                    <div className="sidebar-empty" style={{ margin: "16px" }}>
                        No chapters added yet for this subject.
                    </div>
                )}
            </aside>

            {/* Full-Width Right Chapter Content Area */}
            <section className="subject-split-main">
                {activeChapter ? (
                    <>
                        {/* Reference-style Colored Hero Banner for the Active Chapter */}
                        <header className="chapter-hero-banner">
                            <div className="chapter-hero-inner">
                                <h1>{activeChapter.title}</h1>
                                <p className="chapter-hero-meta">
                                    {subject.name}
                                    {subject.code ? ` (${subject.code})` : ""} • Chapter {activeChapter.number || activeChapterIdx + 1}
                                </p>
                                <div className="chapter-hero-actions">
                                    <Link href={questionBankHref} className="chapter-hero-pill">
                                        <span className="pill-q-mark">?</span> Important Questions
                                    </Link>
                                    <Link href={contributeHref} className="chapter-hero-pill secondary">
                                        Contribute Notes (PDF)
                                    </Link>
                                </div>
                            </div>
                        </header>

                        <article className="chapter-split-body">
                            {activeChapter.summary && (
                                <p className="chapter-summary-lead">{activeChapter.summary}</p>
                            )}

                            <div className="chapter-reader-body">
                                {rawContent ? (
                                    isHtmlContent ? (
                                        <div dangerouslySetInnerHTML={{ __html: rawContent }} />
                                    ) : (
                                        rawContent.split(/\n{2,}/).map((para, i) => (
                                            <p key={i}>{para}</p>
                                        ))
                                    )
                                ) : (
                                    <p style={{ color: "var(--muted)" }}>
                                        Detailed written content for this chapter is being prepared.
                                    </p>
                                )}
                            </div>

                            {activeChapter.pdfUrl && (
                                <div className="chapter-pdf-section">
                                    <div className="pdf-frame-header" style={{ marginBottom: "10px" }}>
                                        <h3>Chapter PDF</h3>
                                        <a
                                            href={buildDirectPdfUrl(activeChapter.pdfUrl)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="pdf-open-btn"
                                        >
                                            ↗ Open PDF
                                        </a>
                                    </div>
                                    <iframe
                                        src={buildCleanPdfEmbedUrl(activeChapter.pdfUrl)}
                                        title={`${activeChapter.title} PDF`}
                                        className="chapter-pdf-frame"
                                    />
                                </div>
                            )}

                            <div className="chapter-pager">
                                {prevChapter ? (
                                    <button
                                        type="button"
                                        className="chapter-pager-btn"
                                        onClick={() => handleSelectChapter(activeChapterIdx - 1, prevChapter)}
                                    >
                                        ← Ch {prevChapter.number || activeChapterIdx}: {prevChapter.title}
                                    </button>
                                ) : (
                                    <span />
                                )}
                                {nextChapter ? (
                                    <button
                                        type="button"
                                        className="chapter-pager-btn primary"
                                        onClick={() => handleSelectChapter(activeChapterIdx + 1, nextChapter)}
                                    >
                                        Ch {nextChapter.number || activeChapterIdx + 2}: {nextChapter.title} →
                                    </button>
                                ) : (
                                    <span />
                                )}
                            </div>
                        </article>
                    </>
                ) : (
                    <div className="chapter-content-empty" style={{ padding: "80px 24px" }}>
                        <h3>Chapters coming soon</h3>
                        <p>
                            No chapter notes have been added yet for <strong>{subject.name}</strong>. You can check{" "}
                            <strong>Notes</strong> or <strong>Syllabus</strong> on the course page, or contribute PDF notes!
                        </p>
                        <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", marginTop: "16px" }}>
                            <Link
                                href={`/courses/${encodeURIComponent(resolvedCourseSlug)}?tab=notes&period=${encodeURIComponent(subject.level || 1)}`}
                                className="tab-jump-btn"
                            >
                                View Course Notes
                            </Link>
                            <Link
                                href={`/courses/${encodeURIComponent(resolvedCourseSlug)}?tab=syllabus&period=${encodeURIComponent(subject.level || 1)}`}
                                className="tab-jump-btn secondary"
                            >
                                View Syllabus
                            </Link>
                        </div>
                    </div>
                )}
            </section>
        </main>
    );
}

export default function SubjectDetailPage() {
    return (
        <Suspense fallback={<main className="subject-fullpage-state"><p>Loading subject...</p></main>}>
            <SubjectDetailContent />
        </Suspense>
    );
}
