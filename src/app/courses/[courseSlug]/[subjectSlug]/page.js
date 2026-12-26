"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import PdfViewer from "@/components/PdfViewer";
import { api } from "@/lib/api";
import { buildCleanPdfEmbedUrl, buildDirectPdfUrl, getOrdinal, slugify } from "@/lib/config";
import "@/styles/subject.css";

const TABS = [
    { key: "chapters", label: "Chapters" },
    { key: "notes", label: "Notes (PDF)" },
    { key: "syllabus", label: "Syllabus" },
    { key: "old_questions", label: "Old Questions" },
    { key: "papers", label: "Board Papers" }
];

const TAB_LABELS = {
    notes: "Notes (PDF)",
    syllabus: "Syllabus",
    old_questions: "Old Questions",
    papers: "Final Board Papers"
};

function SubjectDetailContent() {
    const { courseSlug, subjectSlug } = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();

    const [subject, setSubject] = useState(null);
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("chapters");
    const [activeChapterIdx, setActiveChapterIdx] = useState(0);
    const [resources, setResources] = useState([]);
    const [loadingRes, setLoadingRes] = useState(false);
    const [selectedResIdx, setSelectedResIdx] = useState(0);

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

                const reqTab = searchParams.get("tab");
                const chCount = Array.isArray(data?.chapters) ? data.chapters.length : 0;
                if (["chapters", "notes", "syllabus", "old_questions", "papers"].includes(reqTab)) {
                    setActiveTab(reqTab);
                } else if (chCount > 0) {
                    setActiveTab("chapters");
                } else {
                    setActiveTab("syllabus");
                }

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

    useEffect(() => {
        if (!subject || activeTab === "chapters") return;
        let active = true;
        setLoadingRes(true);
        setSelectedResIdx(0);

        const cId = course?._id || (typeof subject.courseId === "object" ? subject.courseId._id : subject.courseId);
        api.getResources({
            courseId: cId,
            subjectId: subject._id,
            level: subject.level,
            type: activeTab
        })
            .then(list => {
                if (active) setResources(list);
            })
            .catch(() => {
                if (active) setResources([]);
            })
            .finally(() => {
                if (active) setLoadingRes(false);
            });

        return () => { active = false; };
    }, [subject, course, activeTab]);

    function handleTabChange(tabKey) {
        setActiveTab(tabKey);
        const params = new URLSearchParams(searchParams.toString());
        params.set("tab", tabKey);
        if (tabKey !== "chapters") params.delete("chapter");
        router.replace(`?${params.toString()}`, { scroll: false });
    }

    function handleSelectChapter(idx, chapter) {
        setActiveChapterIdx(idx);
        const params = new URLSearchParams(searchParams.toString());
        params.set("tab", "chapters");
        params.set("chapter", chapter.slug || slugify(chapter.title));
        router.replace(`?${params.toString()}`, { scroll: false });
    }

    if (loading) {
        return (
            <main className="container section">
                <div className="panel" style={{ padding: "48px", textAlign: "center" }}>
                    <p style={{ color: "var(--muted)" }}>Loading subject...</p>
                </div>
            </main>
        );
    }

    if (!subject) {
        return (
            <main className="container section">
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

    const contributeType = activeTab === "chapters" ? "notes" : activeTab;
    const contributeHref = `/contribute?course=${encodeURIComponent(course?._id || "")}&period=${encodeURIComponent(subject.level || 1)}&subject=${encodeURIComponent(subject._id || "")}&type=${encodeURIComponent(contributeType)}`;

    const selectedResource = resources[selectedResIdx] || resources[0] || null;

    const rawContent = String(activeChapter?.content || "").trim();
    const isHtmlContent = /<[a-z][\s\S]*>/i.test(rawContent);

    return (
        <main className="container">
            <nav className="breadcrumb" aria-label="Breadcrumb">
                <Link href="/">Home</Link>
                <span className="breadcrumb-divider">›</span>
                <Link href={`/courses/${encodeURIComponent(resolvedCourseSlug)}`}>{courseName}</Link>
                <span className="breadcrumb-divider">›</span>
                <span>{lvlLabel}</span>
                <span className="breadcrumb-divider">›</span>
                <strong>{subject.name}</strong>
            </nav>

            <section className="course-banner panel">
                <div className="subject-header-row">
                    <div className="course-info">
                        <div className="icon">{course?.icon || "📘"}</div>
                        <div>
                            <div className="subject-meta-badges">
                                <span className="meta-badge">{courseName}</span>
                                <span className="meta-badge subtle">{lvlLabel}</span>
                                {subject.code && <span className="meta-badge code">{subject.code}</span>}
                            </div>
                            <h1>{subject.name}</h1>
                            <p>{subject.description || "Chapters, verified notes, syllabus, old questions, and board papers."}</p>
                        </div>
                    </div>

                    <div className="subject-header-actions">
                        <Link href={contributeHref} className="contribute-cta-btn">
                            ＋ Contribute Notes (PDF)
                        </Link>
                    </div>
                </div>
            </section>

            {/* Tabs */}
            <div className="tabs" role="tablist" aria-label="Subject resources">
                {TABS.map(tab => (
                    <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.key}
                        className={activeTab === tab.key ? "active" : ""}
                        onClick={() => handleTabChange(tab.key)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Chapters Sidebar + Content Reader */}
            {activeTab === "chapters" ? (
                <section className="chapters-grid">
                    <aside className="chapter-sidebar panel">
                        <div className="sidebar-head">
                            <h3>Chapters</h3>
                            <span className="count-pill">{chapters.length}</span>
                        </div>

                        {chapters.length > 0 ? (
                            <div className="chapter-list">
                                {chapters.map((ch, idx) => (
                                    <button
                                        key={ch._id || idx}
                                        type="button"
                                        className={`chapter-nav-item${idx === activeChapterIdx ? " active" : ""}`}
                                        onClick={() => handleSelectChapter(idx, ch)}
                                    >
                                        <span className="chapter-num">Ch {ch.number || idx + 1}</span>
                                        <span className="chapter-nav-meta">
                                            <strong>{ch.title}</strong>
                                            {ch.pdfUrl && <small>📎 Includes PDF</small>}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="sidebar-empty">No chapters added yet for this subject.</div>
                        )}
                    </aside>

                    <article className="chapter-content-panel panel">
                        {activeChapter ? (
                            <>
                                <div className="chapter-reader-head">
                                    <span className="chapter-pill">Chapter {activeChapter.number || activeChapterIdx + 1}</span>
                                    <h2>{activeChapter.title}</h2>
                                    {activeChapter.summary && <p className="chapter-summary">{activeChapter.summary}</p>}
                                </div>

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
                                            <h3>📎 Chapter PDF</h3>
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
                                            ← Ch {prevChapter.number}: {prevChapter.title}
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
                                            Ch {nextChapter.number}: {nextChapter.title} →
                                        </button>
                                    ) : (
                                        <span />
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="chapter-content-empty">
                                <div className="pdf-empty-icon">📑</div>
                                <h3>Chapters coming soon</h3>
                                <p>
                                    No chapter notes have been added yet for <strong>{subject.name}</strong>. Check the{" "}
                                    <strong>Notes (PDF)</strong> or <strong>Syllabus</strong> tabs, or contribute PDF notes!
                                </p>
                                <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", marginTop: "16px" }}>
                                    <button type="button" className="tab-jump-btn" onClick={() => handleTabChange("notes")}>
                                        View Notes (PDF)
                                    </button>
                                    <button type="button" className="tab-jump-btn secondary" onClick={() => handleTabChange("syllabus")}>
                                        View Syllabus
                                    </button>
                                </div>
                            </div>
                        )}
                    </article>
                </section>
            ) : (
                <section className="viewer-grid">
                    <aside className="note-list panel">
                        <div className="sidebar-head">
                            <h3>{TAB_LABELS[activeTab] || "Documents"}</h3>
                            <span className="count-pill">{loadingRes ? "…" : resources.length}</span>
                        </div>

                        {loadingRes ? (
                            <div className="sidebar-empty">Loading documents...</div>
                        ) : resources.length > 0 ? (
                            <div data-resource-list>
                                {resources.map((res, idx) => {
                                    const subMeta = [
                                        res.year ? `Year ${res.year}` : "",
                                        res.contributorName
                                            ? `By ${res.contributorName}`
                                            : (res.source === "tu-official" || res.source === "TU Official" ? "TU Official" : "")
                                    ].filter(Boolean).join(" • ");

                                    return (
                                        <button
                                            key={res._id || idx}
                                            type="button"
                                            className={`note${idx === selectedResIdx ? " active" : ""}`}
                                            onClick={() => setSelectedResIdx(idx)}
                                        >
                                            <strong>{res.title || "Untitled PDF"}</strong>
                                            {subMeta && <small>{subMeta}</small>}
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="sidebar-empty">
                                No {(TAB_LABELS[activeTab] || "documents").toLowerCase()} uploaded yet.
                            </div>
                        )}

                        <div className="sidebar-contribute-box">
                            <p>Have notes or papers for this subject?</p>
                            <Link href={contributeHref} className="contribute-sidebar-link">
                                Upload PDF Notes →
                            </Link>
                        </div>
                    </aside>

                    <PdfViewer
                        title={selectedResource?.title}
                        filePath={selectedResource?.filePath || selectedResource?.path}
                        emptyTitle={loadingRes ? "Loading PDF..." : `No ${TAB_LABELS[activeTab] || "documents"} yet`}
                        emptyDescription={
                            activeTab === "notes"
                                ? `Be the first to share PDF notes for ${subject.name} and help your batch!`
                                : `No ${(TAB_LABELS[activeTab] || "documents").toLowerCase()} are available yet. If you have the PDF, you can contribute it below.`
                        }
                        contributeHref={contributeHref}
                    />
                </section>
            )}
        </main>
    );
}

export default function SubjectDetailPage() {
    return (
        <Suspense fallback={<main className="container section"><p>Loading subject...</p></main>}>
            <SubjectDetailContent />
        </Suspense>
    );
}
