import { getApiConfig, buildCleanPdfEmbedUrl, buildDirectPdfUrl } from "./config.js";

const { API_BASE, FILE_BASE } = getApiConfig();

function isSafePdfUrl(urlStr) {
    if (!urlStr || typeof urlStr !== "string") return false;
    const trimmed = urlStr.trim();
    if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return false;
    try {
        const parsed = new URL(trimmed, window.location.href);
        const allowedHosts = [
            "localhost",
            "127.0.0.1",
            "backend-8imn.onrender.com",
            "portal.tu.edu.np",
            "iost.tu.edu.np",
            "tu.edu.np",
            "tuexam.edu.np",
            "fomecd.edu.np"
        ];
        return (
            parsed.origin === window.location.origin ||
            allowedHosts.some(host => parsed.hostname === host || parsed.hostname.endsWith("." + host))
        );
    } catch {
        return false;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const file = params.get("file");
    const title = params.get("title");
    const embedOnly = params.get("embed") === "1";

    if (embedOnly) {
        document.body.classList.add("embed-only");
    }

    const frame = document.getElementById("pdfFrame");
    const emptyBox = document.getElementById("emptyBox");
    const titleEl = document.getElementById("docTitle");
    const openBtn = document.getElementById("openDirect");

    if (!file) {
        if (frame) frame.hidden = true;
        if (emptyBox) emptyBox.hidden = false;
        if (titleEl) titleEl.textContent = "No document selected";
        return;
    }

    const decoded = decodeURIComponent(file);
    if (!isSafePdfUrl(decoded)) {
        if (frame) frame.hidden = true;
        if (emptyBox) {
            emptyBox.hidden = false;
            emptyBox.innerHTML = `<div><h2>Invalid Document URL</h2><p>This document URL is not allowed for security reasons.</p></div>`;
        }
        return;
    }

    const displayTitle = title
        ? decodeURIComponent(title)
        : decoded.split("/").pop().split("?")[0].replace(/\.pdf$/i, "").replace(/[-_]+/g, " ");

    if (titleEl) titleEl.textContent = displayTitle || "PDF Document";
    document.title = `${displayTitle || "PDF Document"} | TU Sathi`;

    const directUrl = buildDirectPdfUrl(decoded, FILE_BASE);
    const embedUrl = buildCleanPdfEmbedUrl(decoded, API_BASE, FILE_BASE);

    if (openBtn && directUrl) {
        openBtn.href = directUrl;
        openBtn.hidden = false;
    }

    if (frame) {
        frame.src = embedUrl;
    }
});
