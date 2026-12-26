"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

function formatNoticeDate(dateVal) {
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return dateVal || "Latest";
    return d.toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

export default function LatestNoticeDialog({ notice, onOpenNotice }) {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!notice || !notice.title) return;

        const noticeKey = String(notice._id || notice.link || notice.title);
        try {
            const seenKey = sessionStorage.getItem("tu-sathi-latest-notice-seen");
            if (seenKey !== noticeKey) {
                setOpen(true);
            }
        } catch {
            setOpen(true);
        }
    }, [notice]);

    useEffect(() => {
        if (!open) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function handleKeyDown(e) {
            if (e.key === "Escape") closeDialog();
        }
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    function closeDialog() {
        setOpen(false);
        if (!notice) return;
        const noticeKey = String(notice._id || notice.link || notice.title);
        try {
            sessionStorage.setItem("tu-sathi-latest-notice-seen", noticeKey);
        } catch {}
    }

    if (!open || !notice) return null;

    return (
        <div
            className="notice-dialog-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="latest-notice-title"
            onClick={e => {
                if (e.target === e.currentTarget) closeDialog();
            }}
        >
            <div className="notice-dialog">
                <div className="notice-dialog-header">
                    <div className="notice-dialog-badges">
                        <span className="notice-dialog-pill">Latest TU Notice</span>
                        {notice.faculty && notice.faculty !== "All" && (
                            <span className="notice-dialog-tag">{notice.faculty}</span>
                        )}
                        {notice.category && (
                            <span className="notice-dialog-tag subtle">{notice.category}</span>
                        )}
                    </div>
                    <button
                        type="button"
                        className="notice-dialog-close"
                        onClick={closeDialog}
                        aria-label="Close notice dialog"
                    >
                        ✕
                    </button>
                </div>

                <div className="notice-dialog-body">
                    <span className="notice-dialog-date">
                        {formatNoticeDate(notice.date || notice.createdAt)}
                    </span>
                    <h2 id="latest-notice-title">{notice.title}</h2>
                    {notice.description && <p>{notice.description}</p>}
                </div>

                <div className="notice-dialog-footer">
                    <Link href="/announcements" className="btn ghost" onClick={closeDialog}>
                        All Notices
                    </Link>
                    <button
                        type="button"
                        className="btn"
                        onClick={() => {
                            closeDialog();
                            onOpenNotice?.(notice);
                        }}
                    >
                        Read Notice →
                    </button>
                </div>
            </div>
        </div>
    );
}
