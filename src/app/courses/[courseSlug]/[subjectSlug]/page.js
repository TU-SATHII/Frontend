"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import PdfViewer from "@/components/PdfViewer";
import { api } from "@/lib/api";
import { buildCleanPdfEmbedUrl, getOrdinal, slugify } from "@/lib/config";
import "@/styles/subject.css";

const SUBJECT_TABS = [
    { key: "chapters", label: "Chapters" },
    { key: "syllabus", label: "Syllabus" },
    { key: "question_banks", label: "Question Banks" },
    { key: "notes", label: "Notes" }
];

const TAB_LABELS = {
    syllabus: "Syllabus",
    question_banks: "Question Banks",
    notes: "Notes (PDF)"
};

function toRoman(num) {
    const map = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII", 8: "VIII" };
    return map[Number(num)] || String(num || "");
}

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
    const [activeTab, setActiveTab] = useState("chapters");
    const [activeChapterIdx, setActiveChapterIdx] = useState(0);
    const [selectedBankIdx, setSelectedBankIdx] = useState(0);
    const [practicedMap, setPracticedMap] = useState({});
    const [resources, setResources] = useState([]);
    const [selectedResIdx, setSelectedResIdx] = useState(0);
    const [loadingRes, setLoadingRes] = useState(false);

    useEffect(() => {
        try {
            const saved = localStorage.getItem("tu_practiced_qb");
            if (saved) setPracticedMap(JSON.parse(saved));
        } catch (_) {}
    }, []);

    function togglePracticed(key) {
        setPracticedMap(prev => {
            const next = { ...prev, [key]: !prev[key] };
            try {
                localStorage.setItem("tu_practiced_qb", JSON.stringify(next));
            } catch (_) {}
            return next;
        });
    }

    useEffect(() => {
        const reqTab = searchParams.get("tab");
        if (["chapters", "syllabus", "question_banks", "notes"].includes(reqTab)) {
            setActiveTab(reqTab);
        }
    }, [searchParams]);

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

    useEffect(() => {
        if (!subject || activeTab === "chapters" || activeTab === "question_banks") return;
        let active = true;
        setLoadingRes(true);
        setSelectedResIdx(0);

        const cId = course?._id || (typeof subject.courseId === "object" ? subject.courseId?._id : subject.courseId);
        const sId = subject._id;

        api.getResources({
            courseId: cId,
            subjectId: sId,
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

    const selectedResource = resources[selectedResIdx] || resources[0] || null;
    const contributeType = activeTab === "question_banks" ? "old_questions" : activeTab === "chapters" ? "notes" : activeTab;
    const contributeHref = `/contribute?course=${encodeURIComponent(course?._id || "")}&period=${encodeURIComponent(subject.level || 1)}&subject=${encodeURIComponent(subject._id || "")}&type=${encodeURIComponent(contributeType)}`;

    const rawContent = String(activeChapter?.content || "").trim();
    const isHtmlContent = /<[a-z][\s\S]*>/i.test(rawContent);
    const chapterPdfEmbedUrl = buildCleanPdfEmbedUrl(activeChapter?.pdfUrl);

    const syllabusData = subject?.syllabus || {};
    const syllabusUnits = Array.isArray(syllabusData.units) ? syllabusData.units : [];
    const hasStructuredSyllabus = Boolean(
        syllabusUnits.length > 0 ||
        syllabusData.courseDescription ||
        syllabusData.courseObjective ||
        syllabusData.natureOfCourse ||
        syllabusData.fullMarks ||
        syllabusData.passMarks ||
        syllabusData.creditHours ||
        syllabusData.labWorks ||
        syllabusData.textBooks
    );

    const questionBanks = Array.isArray(subject?.questionBanks) ? subject.questionBanks : [];
    const selectedBank = questionBanks[selectedBankIdx] || questionBanks[0] || null;

    return (
        <main className="subject-page-shell">
            {/* Subject Header + 4 Tabs */}
            <div className="subject-topbar">
                <div className="subject-topbar-info">
                    <Link
                        href={`/courses/${encodeURIComponent(resolvedCourseSlug)}?period=${encodeURIComponent(subject.level || 1)}`}
                        className="subject-back-link"
                    >
                        ← {courseName} • {lvlLabel}
                    </Link>
                    <div className="subject-topbar-title">
                        <strong>{subject.name}</strong>
                        {subject.code && <span className="meta-badge code">{subject.code}</span>}
                    </div>
                </div>

                <div className="subject-topbar-tabs" role="tablist" aria-label="Subject resources">
                    {SUBJECT_TABS.map(tab => (
                        <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tab.key}
                            className={`subject-tab-btn${activeTab === tab.key ? " active" : ""}`}
                            onClick={() => handleTabChange(tab.key)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {activeTab === "chapters" ? (
                <div className="subject-split-shell">
                    {/* Full-Height Left Chapters Sidebar */}
                    <aside className="subject-split-sidebar" aria-label="Chapters navigation">
                        <div className="subject-sidebar-top">
                            <div className="subject-sidebar-title-row">
                                <h2>Chapters</h2>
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
                                <header className="chapter-hero-banner">
                                    <div className="chapter-hero-inner">
                                        <h1>{activeChapter.title}</h1>
                                        <p className="chapter-hero-meta">
                                            {subject.name}
                                            {subject.code ? ` (${subject.code})` : ""} • Chapter {activeChapter.number || activeChapterIdx + 1}
                                        </p>
                                        <div className="chapter-hero-actions">
                                            <button
                                                type="button"
                                                onClick={() => handleTabChange("question_banks")}
                                                className="chapter-hero-pill"
                                            >
                                                <span className="pill-q-mark">?</span> Important Questions
                                            </button>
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

                                    {chapterPdfEmbedUrl ? (
                                        <div className="chapter-pdf-section">
                                            <div className="pdf-frame-header" style={{ marginBottom: "10px" }}>
                                                <h3>Chapter PDF</h3>
                                            </div>
                                            <iframe
                                                src={chapterPdfEmbedUrl}
                                                title={`${activeChapter.title} PDF`}
                                                className="chapter-pdf-frame"
                                            />
                                        </div>
                                    ) : (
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
                                    <strong>Syllabus</strong>, <strong>Question Banks</strong>, or <strong>Notes</strong> above, or contribute PDF notes!
                                </p>
                                <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", marginTop: "16px" }}>
                                    <button
                                        type="button"
                                        onClick={() => handleTabChange("notes")}
                                        className="tab-jump-btn"
                                    >
                                        View Subject Notes
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleTabChange("syllabus")}
                                        className="tab-jump-btn secondary"
                                    >
                                        View Syllabus
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleTabChange("question_banks")}
                                        className="tab-jump-btn secondary"
                                    >
                                        View Question Banks
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            ) : activeTab === "syllabus" && hasStructuredSyllabus ? (
                <div className="container subject-resources-wrap">
                    <article className="syllabus-sheet">
                        <header className="syllabus-header">
                            <p className="syllabus-header-uni">
                                {syllabusData.university || "Tribhuvan University"}
                            </p>
                            {syllabusData.faculty && (
                                <p className="syllabus-header-faculty">{syllabusData.faculty}</p>
                            )}
                            <p className="syllabus-header-program">
                                {syllabusData.program || course?.subtitle || courseName}
                            </p>
                        </header>

                        <div className="syllabus-meta-grid">
                            <div className="syllabus-meta-col">
                                <p><strong>Course Title:</strong> {subject.name}</p>
                                {subject.code && <p><strong>Course no:</strong> {subject.code}</p>}
                                <p>
                                    <strong>{isYearly ? "Year" : "Semester"}:</strong>{" "}
                                    {toRoman(subject.level)}
                                </p>
                                {syllabusData.natureOfCourse && (
                                    <p><strong>Nature of course:</strong> {syllabusData.natureOfCourse}</p>
                                )}
                            </div>
                            <div className="syllabus-meta-col">
                                {syllabusData.fullMarks && (
                                    <p><strong>Full Marks:</strong> {syllabusData.fullMarks}</p>
                                )}
                                {syllabusData.passMarks && (
                                    <p><strong>Pass Marks:</strong> {syllabusData.passMarks}</p>
                                )}
                                {syllabusData.creditHours && (
                                    <p><strong>Credit Hours:</strong> {syllabusData.creditHours}</p>
                                )}
                            </div>
                        </div>

                        {syllabusData.courseDescription && (
                            <div className="syllabus-block">
                                <strong>Course Description : </strong>
                                <span>{syllabusData.courseDescription}</span>
                            </div>
                        )}

                        {syllabusData.courseObjective && (
                            <div className="syllabus-block">
                                <strong>Course Objective : </strong>
                                <span>{syllabusData.courseObjective}</span>
                            </div>
                        )}

                        {syllabusUnits.length > 0 && (
                            <section>
                                <h2 className="syllabus-contents-heading">Course Contents:</h2>
                                <div className="syllabus-unit-list">
                                    {syllabusUnits.map((unit, idx) => (
                                        <div key={unit._id || idx} className="syllabus-unit-item">
                                            <div className="syllabus-unit-head">
                                                <h3 className="syllabus-unit-title">
                                                    Unit {unit.unitNumber || idx + 1}. {unit.title}
                                                </h3>
                                                {unit.hours && (
                                                    <span className="syllabus-unit-hours">{unit.hours}</span>
                                                )}
                                            </div>
                                            {unit.content && (
                                                <p className="syllabus-unit-content">{unit.content}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {syllabusData.labWorks && (
                            <div className="syllabus-block" style={{ marginTop: "22px" }}>
                                <strong>Laboratory Works : </strong>
                                <span style={{ whiteSpace: "pre-line" }}>{syllabusData.labWorks}</span>
                            </div>
                        )}

                        {syllabusData.textBooks && (
                            <div className="syllabus-block">
                                <strong>Text / Reference Books : </strong>
                                <span style={{ whiteSpace: "pre-line" }}>{syllabusData.textBooks}</span>
                            </div>
                        )}
                    </article>

                    {/* {resources.length > 0 && (
                        <section className="viewer-grid" style={{ marginTop: "24px", marginBottom: 0 }}>
                            <aside className="note-list panel">
                                <div className="sidebar-head">
                                    <h3>Syllabus PDF</h3>
                                    <span className="count-pill">{resources.length}</span>
                                </div>
                                <div data-resource-list>
                                    {resources.map((res, idx) => (
                                        <button
                                            key={res._id || idx}
                                            type="button"
                                            className={`note${idx === selectedResIdx ? " active" : ""}`}
                                            onClick={() => setSelectedResIdx(idx)}
                                        >
                                            <strong>{res.title || "Syllabus PDF"}</strong>
                                        </button>
                                    ))}
                                </div>
                            </aside>
                            <PdfViewer
                                title={selectedResource?.title}
                                filePath={selectedResource?.filePath || selectedResource?.path}
                                contributeHref={contributeHref}
                            />
                        </section>
                    )} */}
                </div>
            ) : activeTab === "question_banks" ? (
                <div className="container subject-resources-wrap">
                    {questionBanks.length > 0 && selectedBank ? (
                        <section className="qbank-layout">
                            <aside className="qbank-sidebar panel" aria-label="Exam Year">
                                <div className="qbank-sidebar-head">
                                    <h3>Exam Year</h3>
                                    <span className="count-pill">{questionBanks.length}</span>
                                </div>
                                <div className="qbank-year-list">
                                    {questionBanks.map((bank, idx) => (
                                        <button
                                            key={bank._id || idx}
                                            type="button"
                                            className={`qbank-year-btn${idx === selectedBankIdx ? " active" : ""}`}
                                            onClick={() => setSelectedBankIdx(idx)}
                                        >
                                            {bank.title}
                                        </button>
                                    ))}
                                </div>
                            </aside>

                            <article className="qbank-paper panel">
                                <header className="qbank-header">
                                    <p className="qbank-uni">{selectedBank.university || "Tribhuvan University"}</p>
                                    {selectedBank.faculty && <p className="qbank-faculty">{selectedBank.faculty}</p>}
                                    <p className="qbank-exam-title">
                                        {selectedBank.examTitle || selectedBank.year || selectedBank.title}
                                    </p>
                                </header>

                                <div className="qbank-meta-grid">
                                    <div className="qbank-meta-col">
                                        <p>{selectedBank.levelInfo || `Bachelor Level / ${lvlLabel}`}</p>
                                        <p>
                                            {selectedBank.programInfo ||
                                                `${course?.subtitle || courseName}${subject.code ? `( ${subject.code} )` : ""}`}
                                        </p>
                                        <p>{selectedBank.subjectTitle || subject.name}</p>
                                    </div>
                                    <div className="qbank-meta-col qbank-meta-right">
                                        {selectedBank.fullMarks && <p>Full Marks: {selectedBank.fullMarks}</p>}
                                        {selectedBank.passMarks && <p>Pass Marks: {selectedBank.passMarks}</p>}
                                        {selectedBank.time && <p>Time: {selectedBank.time}</p>}
                                    </div>
                                </div>

                                {selectedBank.instructions && (
                                    <div className="qbank-instructions">{selectedBank.instructions}</div>
                                )}

                                <div className="qbank-sections">
                                    {(selectedBank.sections || []).map((sec, secIdx) => (
                                        <section key={sec._id || secIdx} className="qbank-section">
                                            {sec.title && <h2 className="qbank-section-title">{sec.title}</h2>}
                                            {sec.instruction && (
                                                <p className="qbank-section-instruction">{sec.instruction}</p>
                                            )}
                                            <div className="qbank-question-list">
                                                {(sec.questions || []).map((q, qIdx) => {
                                                    const qKey = `${selectedBank._id || selectedBankIdx}_${sec._id || secIdx}_${q._id || qIdx}`;
                                                    const isPracticed = Boolean(practicedMap[qKey]);
                                                    return (
                                                        <div
                                                            key={q._id || qIdx}
                                                            className={`qbank-question-row${isPracticed ? " practiced" : ""}`}
                                                        >
                                                            <span className="qbank-num-badge">{q.number || qIdx + 1}</span>
                                                            <div className="qbank-question-body">
                                                                <p className="qbank-question-text">{q.text}</p>
                                                                {q.marks && (
                                                                    <span className="qbank-marks-tag">[{q.marks}]</span>
                                                                )}
                                                            </div>
                                                            <button
                                                                type="button"
                                                                className={`qbank-check-btn${isPracticed ? " checked" : ""}`}
                                                                onClick={() => togglePracticed(qKey)}
                                                                title={isPracticed ? "Marked as practiced" : "Mark as practiced"}
                                                                aria-label={isPracticed ? "Marked as practiced" : "Mark as practiced"}
                                                            >
                                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                    <circle cx="12" cy="12" r="9" />
                                                                    <polyline points="8.5 12.5 11 15 15.5 9.5" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </section>
                                    ))}
                                </div>
                            </article>
                        </section>
                    ) : (
                        <div className="panel qbank-empty">
                            <h3>Question Banks Coming Soon</h3>
                            <p>
                                No question banks have been added yet for <strong>{subject.name}</strong>.
                            </p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="container subject-resources-wrap">
                    <section className="viewer-grid" style={{ marginBottom: 0 }}>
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
                                            res._bankKind || "",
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
                                    No {(TAB_LABELS[activeTab] || "documents").toLowerCase()} uploaded for {subject.name} yet.
                                </div>
                            )}

                            <div className="sidebar-contribute-box">
                                <p>Have {activeTab === "question_banks" ? "question papers" : activeTab === "syllabus" ? "the syllabus" : "notes"} for {subject.name}?</p>
                                <Link href={contributeHref} className="contribute-sidebar-link">
                                    Upload PDF →
                                </Link>
                            </div>
                        </aside>

                        <PdfViewer
                            title={selectedResource?.title}
                            filePath={selectedResource?.filePath || selectedResource?.path}
                            emptyTitle={loadingRes ? "Loading PDF..." : `No ${TAB_LABELS[activeTab] || "documents"} yet`}
                            emptyDescription={
                                activeTab === "notes"
                                    ? `Be the first to share PDF notes for ${subject.name}!`
                                    : activeTab === "question_banks"
                                    ? `No old questions or board papers are available yet for ${subject.name}.`
                                    : `No syllabus PDF is available yet for ${subject.name}.`
                            }
                            contributeHref={contributeHref}
                        />
                    </section>
                </div>
            )}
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
