"use client";

import { useEffect, useState } from "react";
import CourseCard from "@/components/CourseCard";
import { api } from "@/lib/api";
import { DEFAULT_COURSES, sortCoursesByPriority } from "@/lib/config";

export default function CoursesPage() {
    const [courses, setCourses] = useState(DEFAULT_COURSES);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getCourses()
            .then(data => {
                if (data.length) setCourses(data);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const sorted = sortCoursesByPriority(courses);

    return (
        <main className="container section">
            <section className="page-header">
                <h1 className="section-title">Explore All Courses</h1>
                <p className="section-lead">
                    Choose your Tribhuvan University faculty to access chapters, notes, syllabus, old questions, and board papers.
                </p>
            </section>

            <section className="course-section">
                {sorted.length > 0 ? (
                    <div className="course-grid">
                        {sorted.map(course => (
                            <CourseCard key={course._id || course.slug} course={course} />
                        ))}
                    </div>
                ) : !loading ? (
                    <div className="empty-state">
                        <h3>No Courses Available</h3>
                        <p>Courses will be added soon.</p>
                    </div>
                ) : null}
            </section>
        </main>
    );
}
