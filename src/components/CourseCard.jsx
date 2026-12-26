import Link from "next/link";
import { slugify } from "@/lib/config";

export default function CourseCard({ course }) {
    const courseSlug = course.slug || slugify(course.name) || course._id;
    let periodText = "Academic Program";
    if (course.structureType === "semester") periodText = "Semester Program";
    else if (course.structureType === "yearly" || course.structureType === "year") periodText = "Yearly Program";

    return (
        <Link href={`/courses/${encodeURIComponent(courseSlug)}`} className="course-card panel clickable-card">
            <div className="course-top">
                <span className="icon">{course.icon || "🎓"}</span>
                <span>
                    <h3>{course.name}</h3>
                    <p>{periodText}</p>
                </span>
            </div>
            <span className="course-link">View Course →</span>
        </Link>
    );
}
