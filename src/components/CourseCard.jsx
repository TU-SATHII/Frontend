import Link from "next/link";
import { slugify } from "@/lib/config";

export default function CourseCard({ course }) {
    const courseSlug = course.slug || slugify(course.name) || course._id;
    const isYearly = course.structureType === "yearly" || course.structureType === "year";
    const systemBadge = isYearly ? "4 Years" : "8 Semesters";

    return (
        <Link href={`/courses/${encodeURIComponent(courseSlug)}`} className="course-card">
            <div>
                <div className="course-top">
                    <div>
                        <h3>{course.name}</h3>
                        <p style={{fontWeight: "bold", padding: "0.5rem 0"}}>{course.subtitle || (isYearly ? "Yearly Program" : "Semester Program")}</p>
                    </div>
                </div>
                {course.description && (
                    <p className="course-card-desc">{course.description.slice(0,50)}...</p>
                )}
            </div>

            <div className="course-card-foot">
                <span className="course-badge">{systemBadge}</span>
                <span className="course-link">Explore <span className="arrow-accent">→</span></span>
            </div>
        </Link>
    );
}
