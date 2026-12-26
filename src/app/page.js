"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CourseCard from "@/components/CourseCard";
import { api } from "@/lib/api";
import { DEFAULT_COURSES, sortCoursesByPriority } from "@/lib/config";

export default function HomePage() {
    const [courses, setCourses] = useState(DEFAULT_COURSES);
    const [latestNotice, setLatestNotice] = useState(null);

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
                        (a, b) =>
                            new Date(b.createdAt || b.date || 0) -
                            new Date(a.createdAt || a.date || 0)
                    );
                    setLatestNotice(sorted[0]);
                }
            })
            .catch(() => {});
    }, []);

    const featured = sortCoursesByPriority(courses).slice(0, 4);

    return (
        <main>
            <section className="hero">
                <Link href="/announcements" className="notices-link">
                    ♧ &nbsp; Notices
                </Link>
            </section>

            <section className="container section">
                <h2 className="section-title">Browse Courses</h2>
                <p className="section-lead">
                    Select your faculty to access chapters, notes, syllabus, old questions, and final board papers.
                </p>

                <div className="course-grid">
                    {featured.map(course => (
                        <CourseCard key={course._id || course.slug} course={course} />
                    ))}

                    <Link href="/courses" className="course-card panel more-course clickable-card">
                        <div className="course-top">
                            <span className="icon">➕</span>
                            <span>
                                <h3>More Courses</h3>
                                <p>Browse all available courses</p>
                            </span>
                        </div>
                        <span className="course-link">View All Courses →</span>
                    </Link>
                </div>

                <div className="features panel">
                    <div className="feature">
                        <span className="icon">♢</span>
                        <span>
                            <h3>Verified Content</h3>
                            <p>All notes and papers are verified before publishing.</p>
                        </span>
                    </div>
                    <div className="feature">
                        <span className="icon">♧</span>
                        <span>
                            <h3>Help Others</h3>
                            <p>Contribute your PDF notes and help other students.</p>
                        </span>
                    </div>
                    <div className="feature">
                        <span className="icon">⇩</span>
                        <span>
                            <h3>Free Access</h3>
                            <p>All resources are free for TU students.</p>
                        </span>
                    </div>
                    <div className="feature">
                        <span className="icon">♙</span>
                        <span>
                            <h3>Official TU News</h3>
                            <p>Organized notices and schedules from Tribhuvan University.</p>
                        </span>
                    </div>
                </div>

                {latestNotice && (
                    <div className="announcement-entry">
                        <div>
                            <small>Latest Tribhuvan University Notice</small>
                            <strong>{latestNotice.title}</strong>
                        </div>
                        <Link href="/announcements" className="btn">
                            View All Notices →
                        </Link>
                    </div>
                )}
            </section>
        </main>
    );
}
