"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { buildCleanPdfEmbedUrl, buildDirectPdfUrl, isSafePdfUrl } from "@/lib/config";

function ViewerContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const file = searchParams.get("file") || "";
    const title = searchParams.get("title") || "";
    const embedOnly = searchParams.get("embed") === "1";

    const safe = file && isSafePdfUrl(file);
    const displayTitle =
        title ||
        (file ? file.split("/").pop().split("?")[0].replace(/\.pdf$/i, "").replace(/[-_]+/g, " ") : "Document Viewer");

    const embedUrl = safe ? buildCleanPdfEmbedUrl(file) : "";
    const directUrl = safe ? buildDirectPdfUrl(file) : "";

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                height: "100vh",
                background: "#1e293b",
                color: "#f8fafc"
            }}
        >
            {!embedOnly && (
                <header
                    style={{
                        height: "52px",
                        background: "#0f172a",
                        borderBottom: "1px solid #334155",
                        padding: "0 16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "12px",
                        flexShrink: 0
                    }}
                >
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                        <button
                            type="button"
                            onClick={() => router.back()}
                            style={{
                                color: "#e2e8f0",
                                background: "#1e293b",
                                border: "none",
                                borderRadius: "6px",
                                padding: "6px 10px",
                                fontWeight: 600,
                                fontSize: "13px",
                                cursor: "pointer"
                            }}
                        >
                            ← Back
                        </button>
                        <span
                            style={{
                                fontSize: "14px",
                                fontWeight: 600,
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis"
                            }}
                        >
                            {displayTitle}
                        </span>
                    </div>

                    {directUrl && (
                        <a
                            href={directUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                color: "#fff",
                                background: "#0B337A",
                                borderRadius: "6px",
                                padding: "6px 12px",
                                fontSize: "12.5px",
                                fontWeight: 600,
                                textDecoration: "none",
                                whiteSpace: "nowrap"
                            }}
                        >
                            ↗ Open Original
                        </a>
                    )}
                </header>
            )}

            {safe ? (
                <iframe
                    src={embedUrl}
                    title={displayTitle}
                    style={{ flex: 1, width: "100%", border: "none", background: "#334155" }}
                />
            ) : (
                <div
                    style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        textAlign: "center",
                        padding: "24px",
                        color: "#cbd5e1"
                    }}
                >
                    <div>
                        <h2 style={{ margin: "0 0 8px" }}>
                            {file ? "Invalid Document URL" : "No document selected"}
                        </h2>
                        <p style={{ margin: 0 }}>
                            {file
                                ? "This document URL is not allowed for security reasons."
                                : "Please select a syllabus, note, or question paper to view."}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function ViewerPage() {
    return (
        <Suspense fallback={<div style={{ height: "100vh", background: "#1e293b", color: "#fff", padding: "24px" }}>Loading PDF...</div>}>
            <ViewerContent />
        </Suspense>
    );
}
