"use client";

import Link from "next/link";
import { buildCleanPdfEmbedUrl, buildDirectPdfUrl } from "@/lib/config";

export default function PdfViewer({
    title,
    filePath,
    emptyTitle = "No PDF available",
    emptyDescription = "Choose a document from the left sidebar or contribute a PDF for your classmates.",
    contributeHref = "/contribute"
}) {
    const embedUrl = filePath ? buildCleanPdfEmbedUrl(filePath) : "";
    const directUrl = filePath ? buildDirectPdfUrl(filePath) : "";

    return (
        <section className="pdf-frame panel">
            <div className="pdf-frame-header">
                <h3>{title || (embedUrl ? "Document" : emptyTitle)}</h3>
                {directUrl && (
                    <a
                        href={directUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pdf-open-btn"
                    >
                        ↗ Open PDF
                    </a>
                )}
            </div>

            <div className="pdf-embed-wrap">
                {embedUrl ? (
                    <iframe
                        key={embedUrl}
                        src={embedUrl}
                        title={title || "PDF Document"}
                        loading="lazy"
                    />
                ) : (
                    <div className="pdf-empty-state">
                        <div className="pdf-empty-icon">📄</div>
                        <h4>{emptyTitle}</h4>
                        <p>{emptyDescription}</p>
                        <Link href={contributeHref} className="contribute-cta-btn">
                            ＋ Contribute PDF Notes
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}
