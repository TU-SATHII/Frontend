// Shared API & file URL configuration for TU Sathi
// Automatically targets local backend when developing locally
export function getApiConfig() {
    const host = window.location.hostname;
    const port = window.location.port;

    if (host === "localhost" || host === "127.0.0.1") {
        if (port === "5000") {
            return {
                API_BASE: "/api",
                FILE_BASE: ""
            };
        }
        return {
            API_BASE: "http://localhost:5000/api",
            FILE_BASE: "http://localhost:5000"
        };
    }

    return {
        API_BASE: "https://backend-8imn.onrender.com/api",
        FILE_BASE: "https://backend-8imn.onrender.com"
    };
}

export function slugify(value) {
    return String(value ?? "")
        .trim()
        .toLowerCase()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

export function buildCleanPdfEmbedUrl(rawUrl, API_BASE, FILE_BASE) {
    if (!rawUrl) return "";
    const trimmed = String(rawUrl).trim();
    if (!trimmed) return "";

    let full = trimmed;
    if (!/^https?:\/\//i.test(trimmed)) {
        const clean = trimmed.replace(/^\/+/, "").replace(/^Backend\/+/i, "");
        full = `${FILE_BASE}/${clean}`;
    }

    // Same-origin uploaded PDFs can be embedded directly (no wrapper page)
    const isSameOrigin = full.startsWith("/") || full.startsWith(window.location.origin);
    if (isSameOrigin) {
        return `${full}#toolbar=0&navpanes=0&scrollbar=1`;
    }

    // Official TU external PDFs go through our clean binary PDF proxy
    // so only the raw PDF is rendered without website navbar/chrome
    if (/tu\.edu\.np|tuexam\.edu\.np|fomecd\.edu\.np|backend-8imn\.onrender\.com/i.test(full)) {
        return `${API_BASE}/resources/proxy-pdf?url=${encodeURIComponent(full)}#toolbar=0&navpanes=0&scrollbar=1`;
    }

    return `${full}#toolbar=0&navpanes=0&scrollbar=1`;
}

export function buildDirectPdfUrl(rawUrl, FILE_BASE) {
    if (!rawUrl) return "";
    const trimmed = String(rawUrl).trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    const clean = trimmed.replace(/^\/+/, "").replace(/^Backend\/+/i, "");
    return `${FILE_BASE}/${clean}`;
}
