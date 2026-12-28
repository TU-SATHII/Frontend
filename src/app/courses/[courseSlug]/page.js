"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import PdfViewer from "@/components/PdfViewer";
import SubjectCard from "@/components/SubjectCard";
import { api } from "@/lib/api";
import { DEFAULT_COURSES, getOrdinal, slugify } from "@/lib/config";
import "@/styles/course.css";
import "@/styles/subject.css";

const COURSE_TABS = [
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

function CourseDetailContent() {
    const { courseSlug } = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();

    const [course, setCourse] = useState(null);
    const [period, setPeriod] = useState(1);
    const [activeTab, setActiveTab] = useState("chapters");
    const [subjects, setSubjects] = useState([]);
    const [resources, setResources] = useState([]);
    const [selectedResIdx, setSelectedResIdx] = useState(0);
    const [loadingCourse, setLoadingCourse] = useState(true);
    const [loadingSubjects, setLoadingSubjects] = useState(false);
    const [loadingRes, setLoadingRes] = useState(false);

    useEffect(() => {
        const reqTab = searchParams.get("tab");
        if (["chapters", "syllabus", "question_banks", "notes"].includes(reqTab)) {
            setActiveTab(reqTab);
        }
        const reqPeriod = Number(searchParams.get("period"));
        if (Number.isInteger(reqPeriod) && reqPeriod >= 1 && reqPeriod <= 8) {
            setPeriod(reqPeriod);
        }
    }, [searchParams]);

    useEffect(() => {
        let active = true;
        setLoadingCourse(true);

        api.getCourse(courseSlug)
            .then(data => {
                if (active && data) setCourse(data);
            })
            .catch(() => {
                const fallback = DEFAULT_COURSES.find(
                    c => c.slug === slugify(courseSlug) || c._id === courseSlug
                );
                if (active && fallback) setCourse(fallback);
            })
            .finally(() => {
                if (active) setLoadingCourse(false);
            });

        return () => { active = false; };
    }, [courseSlug]);

    useEffect(() => {
        if (!course) return;
        let active = true;
        setLoadingSubjects(true);

        api.getSubjectsByCourseAndLevel(course._id || course.slug, period)
            .then(data => {
                if (active) setSubjects(data);
            })
            .catch(() => {
                if (active) setSubjects([]);
            })
            .finally(() => {
                if (active) setLoadingSubjects(false);
            });

        return () => { active = false; };
    }, [course, period]);

    useEffect(() => {
        if (!course || activeTab === "chapters") return;
        let active = true;
        setLoadingRes(true);
        setSelectedResIdx(0);

        const cId = course._id || course.slug;

        const fetchPromise =
            activeTab === "question_banks"
                ? Promise.all([
                      api.getResources({ courseId: cId, level: period, type: "old_questions" }).catch(() => []),
                      api.getResources({ courseId: cId, level: period, type: "papers" }).catch(() => [])
                  ]).then(([oldQs, papers]) => [
                      ...oldQs.map(item => ({ ...item, _bankKind: "Old Question" })),
                      ...papers.map(item => ({ ...item, _bankKind: "Board Paper" }))
                  ])
                : api.getResources({
                      courseId: cId,
                      level: period,
                      type: activeTab
                  });

        fetchPromise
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
    }, [course, period, activeTab]);

    function handleTabChange(tabKey) {
        setActiveTab(tabKey);
        const params = new URLSearchParams(searchParams.toString());
        params.set("tab", tabKey);
        router.replace(`?${params.toString()}`, { scroll: false });
    }

    function handlePeriodChange(num) {
        setPeriod(num);
        const params = new URLSearchParams(searchParams.toString());
        params.set("period", String(num));
        router.replace(`?${params.toString()}`, { scroll: false });
    }

    const isYearly = String(course?.structureType || "semester").toLowerCase().includes("year");
    const periodLabel = isYearly ? "Year" : "Semester";
    const periodCount = isYearly ? 4 : 8;
    const resolvedSlug = course?.slug || slugify(course?.name || courseSlug);
    const selectedResource = resources[selectedResIdx] || resources[0] || null;
    const contributeType = activeTab === "question_banks" ? "old_questions" : activeTab === "chapters" ? "notes" : activeTab;
    const contributeHref = `/contribute?course=${encodeURIComponent(course?._id || "")}&period=${period}&type=${encodeURIComponent(contributeType)}`;

    return (
        <main className="container">
            <nav className="breadcrumb" aria-label="Breadcrumb">
                <Link href="/">Home</Link>
                <span>›</span>
                <Link href="/courses">Courses</Link>
                <span>›</span>
                <strong>{course?.name || courseSlug}</strong>
            </nav>

            <section className="course-banner panel">
                <div className="course-info">
                    <div className="course-details">
                        <h1>{loadingCourse ? "Loading Course..." : (course?.name || "Course Not Found")}</h1>
                        {course?.subtitle && <p className="course-fullname">{course.subtitle}</p>}
                        <p className="course-description">
                            {course?.description || (loadingCourse ? "Loading course description..." : "Select a semester or year to explore subjects, syllabus, question banks, and notes.")}
                        </p>
                    </div>
                </div>
            </section>

            {/* Course-level 4 Tabs */}
            <div className="tabs" role="tablist" aria-label="Course resources">
                {COURSE_TABS.map(tab => (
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

            <div className="content-grid">
                <aside className="sidebar panel">
                    <div className="period-selector">
                        <h3>Select {periodLabel}</h3>
                        <div className="period-list">
                            {Array.from({ length: periodCount }, (_, idx) => {
                                const num = idx + 1;
                                return (
                                    <button
                                        key={num}
                                        type="button"
                                        className={`semester-link${period === num ? " active" : ""}`}
                                        onClick={() => handlePeriodChange(num)}
                                    >
                                        <span>{num}{getOrdinal(num)} {periodLabel}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="contribute-mini">
                        <h4>Can&apos;t find your notes?</h4>
                        <p>Contribute PDF notes and help other TU students.</p>
                        <Link href={contributeHref} className="btn">
                            Contribute Notes
                        </Link>
                    </div>
                </aside>

                {activeTab === "chapters" ? (
                    <section className="subjects-container panel">
                        <div className="subject-heading">
                            <h2 className="section-title">
                                {period}{getOrdinal(period)} {periodLabel} Subjects
                            </h2>
                            <p>
                                Select a subject to open its chapters side-by-side, or switch tabs above for Syllabus, Question Banks, and Notes.
                            </p>
                        </div>

                        {loadingSubjects ? (
                            <div className="empty-state">
                                <p>Loading subjects...</p>
                            </div>
                        ) : subjects.length > 0 ? (
                            <div className="subject-grid">
                                {subjects.map(subject => (
                                    <SubjectCard
                                        key={subject._id || subject.slug}
                                        courseSlug={resolvedSlug}
                                        subject={subject}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <h3>No subjects available</h3>
                                <p>No subjects have been added for {periodLabel.toLowerCase()} {period} yet.</p>
                            </div>
                        )}
                    </section>
                ) : (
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
                                        const subName =
                                            typeof res.subjectId === "object" ? res.subjectId?.name : "";
                                        const subMeta = [
                                            res._bankKind || "",
                                            subName,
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
                                    No {(TAB_LABELS[activeTab] || "documents").toLowerCase()} uploaded for {period}{getOrdinal(period)} {periodLabel} yet.
                                </div>
                            )}

                            <div className="sidebar-contribute-box">
                                <p>Have {activeTab === "question_banks" ? "question papers" : "notes or syllabus"} for this {periodLabel.toLowerCase()}?</p>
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
                                    ? `Be the first to share PDF notes for ${course?.name || "this course"} (${period}${getOrdinal(period)} ${periodLabel})!`
                                    : activeTab === "question_banks"
                                    ? `No old questions or board papers are available yet for ${period}${getOrdinal(period)} ${periodLabel}.`
                                    : `No syllabus PDF is available yet for ${period}${getOrdinal(period)} ${periodLabel}.`
                            }
                            contributeHref={contributeHref}
                        />
                    </section>
                )}
            </div>
        </main>
    );
}

export default function CourseDetailPage() {
    return (
        <Suspense fallback={<main className="container section"><p>Loading course...</p></main>}>
            <CourseDetailContent />
        </Suspense>
    );
}
