"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import SubjectCard from "@/components/SubjectCard";
import { api } from "@/lib/api";
import { DEFAULT_COURSES, getOrdinal, slugify } from "@/lib/config";
import "@/styles/course.css";

export default function CourseDetailPage() {
    const { courseSlug } = useParams();
    const [course, setCourse] = useState(null);
    const [period, setPeriod] = useState(1);
    const [subjects, setSubjects] = useState([]);
    const [loadingCourse, setLoadingCourse] = useState(true);
    const [loadingSubjects, setLoadingSubjects] = useState(false);

    useEffect(() => {
        let active = true;
        setLoadingCourse(true);

        api.getCourse(courseSlug)
            .then(data => {
                if (active && data) setCourse(data);
            })
            .catch(() => {
                // Fallback match by slug/id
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

    const isYearly = String(course?.structureType || "semester").toLowerCase().includes("year");
    const periodLabel = isYearly ? "Year" : "Semester";
    const periodCount = isYearly ? 4 : 8;
    const resolvedSlug = course?.slug || slugify(course?.name || courseSlug);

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
                            {course?.description || (loadingCourse ? "Loading course description..." : "Select a semester or year to explore subjects.")}
                        </p>
                    </div>
                </div>
            </section>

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
                                        onClick={() => setPeriod(num)}
                                        style={{ width: "100%", textAlign: "left", cursor: "pointer" }}
                                    >
                                        <span>{num}{getOrdinal(num)} {periodLabel}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="contribute-mini">
                        <h4>💡 Can&apos;t find your notes?</h4>
                        <p>Contribute PDF notes and help other TU students.</p>
                        <Link
                            href={`/contribute?course=${encodeURIComponent(course?._id || "")}&period=${period}&type=notes`}
                            className="btn"
                        >
                            Contribute Notes
                        </Link>
                    </div>
                </aside>

                <section className="subjects-container panel">
                    <div className="subject-heading">
                        <h2 className="section-title">
                            {period}{getOrdinal(period)} {periodLabel} Subjects
                        </h2>
                        <p>
                            Select a subject to read chapters and view Notes, Syllabus, Old Questions &amp; Board Papers.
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
            </div>
        </main>
    );
}
