// =====================================================================
// TU SATHI - SHARED CONFIG & HELPERS
// =====================================================================

export function getApiBase() {
    if (process.env.NEXT_PUBLIC_API_URL) {
        return process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, "");
    }
    // Browser requests go through Next.js rewrite proxy (/api -> Backend)
    if (typeof window !== "undefined") {
        return "/api";
    }
    // Server-side requests talk directly to the configured backend
    const backend = (
        process.env.BACKEND_URL ||
        (process.env.NODE_ENV === "production"
            ? "https://backend-8imn.onrender.com"
            : "http://localhost:5000")
    ).replace(/\/+$/, "");
    return `${backend}/api`;
}

export function getFileBase() {
    if (process.env.NEXT_PUBLIC_API_URL) {
        return process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/?$/, "");
    }
    return "";
}

export function slugify(value) {
    return String(value ?? "")
        .trim()
        .toLowerCase()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

export function getOrdinal(num) {
    const n = Number(num);
    if (n % 100 >= 11 && n % 100 <= 13) return "th";
    if (n % 10 === 1) return "st";
    if (n % 10 === 2) return "nd";
    if (n % 10 === 3) return "rd";
    return "th";
}

export function buildDirectPdfUrl(rawUrl) {
    if (!rawUrl) return "";
    const trimmed = String(rawUrl).trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    const clean = trimmed.replace(/^\/+/, "").replace(/^Backend\/+/i, "");
    const base = getFileBase();
    return base ? `${base}/${clean}` : `/${clean}`;
}

export function buildCleanPdfEmbedUrl(rawUrl) {
    if (!rawUrl) return "";
    const trimmed = String(rawUrl).trim();
    if (!trimmed) return "";

    const full = buildDirectPdfUrl(trimmed);

    // Local / rewritten uploaded PDFs embed directly with zero website chrome
    if (full.startsWith("/")) {
        return `${full}#toolbar=0&navpanes=0&scrollbar=1`;
    }

    if (typeof window !== "undefined" && full.startsWith(window.location.origin)) {
        return `${full}#toolbar=0&navpanes=0&scrollbar=1`;
    }

    // Proxy official TU external PDFs through our backend binary proxy
    // so only the raw PDF renders cleanly inside the iframe
    if (/tu\.edu\.np|tuexam\.edu\.np|fomecd\.edu\.np|backend-8imn\.onrender\.com/i.test(full)) {
        const apiBase = getApiBase();
        return `${apiBase}/resources/proxy-pdf?url=${encodeURIComponent(full)}#toolbar=0&navpanes=0&scrollbar=1`;
    }

    return `${full}#toolbar=0&navpanes=0&scrollbar=1`;
}

export function isSafePdfUrl(urlStr) {
    if (!urlStr || typeof urlStr !== "string") return false;
    const trimmed = urlStr.trim();
    if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return false;
    if (trimmed.startsWith("/")) return true;
    try {
        const parsed = new URL(trimmed);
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
        return allowedHosts.some(
            host => parsed.hostname === host || parsed.hostname.endsWith("." + host)
        );
    } catch {
        return false;
    }
}

export const COURSE_PRIORITY = [
    "bca",
    "bsc csit",
    "csit",
    "bba",
    "bbs",
    "bit",
    "bsc",
    "ba",
    "bim",
    "bhm",
    "bed",
    "b.ed"
];

export function sortCoursesByPriority(courses = []) {
    return [...courses].sort((a, b) => {
        const nameA = String(a.name || "").trim().toLowerCase();
        const nameB = String(b.name || "").trim().toLowerCase();
        const idxA = COURSE_PRIORITY.indexOf(nameA);
        const idxB = COURSE_PRIORITY.indexOf(nameB);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return nameA.localeCompare(nameB);
    });
}

export const DEFAULT_COURSES = [
    { _id: "6a9c5098108d9c375a9a21f0", slug: "bca", name: "BCA", subtitle: "Bachelor of Computer Application", description: "Computer application, software development and programming.", structureType: "semester", icon: "🎓" },
    { _id: "6a9c5de22ed8ff337fc68994", slug: "bsc-csit", name: "BSc CSIT", subtitle: "Bachelor of Science in CS & IT", description: "Computer science, networking, database and IT subjects.", structureType: "semester", icon: "⌨" },
    { _id: "6a9c5de22ed8ff337fc68993", slug: "bba", name: "BBA", subtitle: "Bachelor of Business Administration", description: "Business administration resources including notes and syllabus.", structureType: "semester", icon: "💼" },
    { _id: "6a9c5de22ed8ff337fc68992", slug: "bbs", name: "BBS", subtitle: "Bachelor of Business Studies", description: "Business studies programme with academic resources and notes.", structureType: "semester", icon: "🏛" },
    { _id: "6a9c5de22ed8ff337fc68995", slug: "bit", name: "BIT", subtitle: "Bachelor of Information Technology", description: "Information technology notes, syllabus and examination resources.", structureType: "semester", icon: "⚙" },
    { _id: "6a9c5de22ed8ff337fc68996", slug: "bsc", name: "BSC", subtitle: "Bachelor of Science", description: "General Science courses including Physics, Chemistry and Math.", structureType: "semester", icon: "🎓" },
    { _id: "6a9c5de22ed8ff337fc68997", slug: "ba", name: "BA", subtitle: "Bachelor of Arts", description: "Arts, humanities, sociology, English and Nepali literature.", structureType: "semester", icon: "🎓" },
    { _id: "6a9c5de22ed8ff337fc68998", slug: "bim", name: "BIM", subtitle: "Bachelor of Information Management", description: "Integrated management and information technology studies.", structureType: "semester", icon: "🎓" },
    { _id: "6a9c5de22ed8ff337fc68999", slug: "bhm", name: "BHM", subtitle: "Bachelor of Hotel Management", description: "Hotel management, hospitality, culinary arts and tourism.", structureType: "semester", icon: "🏨" },
    { _id: "6aa3a60f5bf51638cc1882b5", slug: "b-ed", name: "B.Ed", subtitle: "Bachelor of Education", description: "Educational theory, methodology, curriculum and pedagogy.", structureType: "yearly", icon: "📚" }
];

export const DEFAULT_NOTICES = [
    {
        title: "BSc CSIT Entrance Examination & Admission Notice",
        description: "Tribhuvan University Institute of Science and Technology (IOST) official admission notice.",
        faculty: "BSc CSIT",
        category: "Admission",
        source: "TU IOST",
        link: "https://iost.tu.edu.np/notices",
        date: "2026-11-20"
    },
    {
        title: "Bachelor in Information Technology (BIT) Semester Exam Result",
        description: "Official BIT Semester Examination Results published by IOST.",
        faculty: "BIT",
        category: "Result",
        source: "TU IOST",
        link: "https://iost.tu.edu.np/notices/16359",
        date: "2026-11-18"
    },
    {
        title: "BCA & BSc CSIT Examination Form Notice",
        description: "Latest examination form deadline and schedule published by Tribhuvan University.",
        faculty: "BCA",
        category: "Exam",
        source: "Tribhuvan University",
        link: "https://tuexam.edu.np",
        date: "2026-11-15"
    },
    {
        title: "BBA & BBS Examination Updates",
        description: "Official news and schedules from TU Faculty of Management (FoM).",
        faculty: "BBA",
        category: "Notice",
        source: "TU FoM",
        link: "https://fomecd.edu.np",
        date: "2026-11-12"
    }
];
