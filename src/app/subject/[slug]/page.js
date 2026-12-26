"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { api } from "@/lib/api";
import { slugify } from "@/lib/config";

export default function ShortSubjectRedirectPage() {
    const { slug } = useParams();
    const router = useRouter();

    useEffect(() => {
        api.getSubjectBySlug(slug)
            .then(subject => {
                if (subject) {
                    const cSlug =
                        (typeof subject.courseId === "object" && (subject.courseId.slug || slugify(subject.courseId.name))) ||
                        "courses";
                    const sSlug = subject.slug || slugify(subject.name);
                    router.replace(`/courses/${encodeURIComponent(cSlug)}/${encodeURIComponent(sSlug)}`);
                } else {
                    router.replace("/courses");
                }
            })
            .catch(() => router.replace("/courses"));
    }, [slug, router]);

    return (
        <main className="container section" style={{ textAlign: "center" }}>
            <p>Opening subject...</p>
        </main>
    );
}
