import Link from "next/link";
import { slugify } from "@/lib/config";

export default function SubjectCard({ courseSlug, subject }) {
    const subSlug = subject.slug || slugify(subject.name) || subject._id;
    const chapterCount = Array.isArray(subject.chapters) ? subject.chapters.length : 0;

    return (
        <Link
            className="subject-card panel"
            href={`/courses/${encodeURIComponent(courseSlug)}/${encodeURIComponent(subSlug)}`}
        >
            <h3>{subject.name}</h3>
            {subject.code && <p className="subject-code">{subject.code}</p>}
            {chapterCount > 0 && (
                <p style={{ fontSize: "12px", color: "var(--muted)", marginTop: "4px" }}>
                    {chapterCount} {chapterCount === 1 ? "chapter" : "chapters"}
                </p>
            )}
            <div className="subject-link">View Chapters &amp; PDFs →</div>
        </Link>
    );
}
