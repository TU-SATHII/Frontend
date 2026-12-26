/* =========================================================
   ANNOUNCEMENTS.JS - TU SATHI
   Faculty-wise & Category-wise TU News & Official Notices
   ========================================================= */

const API_BASE = (() => {
    const h = window.location.hostname;
    const p = window.location.port;
    if (h === "localhost" || h === "127.0.0.1") {
        return p === "5000" ? "/api" : "http://localhost:5000/api";
    }
    return "https://backend-8imn.onrender.com/api";
})();

const NOTICES_CACHE_KEY = "tu-sathi-notices-cache";

const DEFAULT_FALLBACK_NOTICES = [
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
        title: "BBA & BBS Yearly/Semester Examination Updates",
        description: "Official news and schedules from TU Faculty of Management (FoM).",
        faculty: "BBA",
        category: "Notice",
        source: "TU FoM",
        link: "https://fomecd.edu.np",
        date: "2026-11-12"
    }
];

let allNotices = [];
let selectedFaculty = "all";
let selectedCategory = "all";
let searchQuery = "";

document.addEventListener("DOMContentLoaded", () => {
    setupFilters();
    loadAnnouncements();
});

function setupFilters() {
    document.querySelectorAll("#facultyFilterPills .filter-pill").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll("#facultyFilterPills .filter-pill").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            selectedFaculty = btn.dataset.faculty || "all";
            renderFiltered();
        });
    });

    document.querySelectorAll("#categoryFilterPills .filter-pill").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll("#categoryFilterPills .filter-pill").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            selectedCategory = btn.dataset.category || "all";
            renderFiltered();
        });
    });

    const searchInput = document.getElementById("noticeSearch");
    if (searchInput) {
        searchInput.addEventListener("input", e => {
            searchQuery = (e.target.value || "").trim().toLowerCase();
            renderFiltered();
        });
    }
}

async function loadAnnouncements() {
    const container = document.querySelector(".announcement-list");
    if (!container) return;

    container.innerHTML = `<div class="empty-state"><p>Loading official TU notices...</p></div>`;

    let notices = [];
    try {
        const res = await fetch(`${API_BASE}/notices`, { method: "GET", cache: "no-store" });
        if (res.ok) {
            const data = await res.json();
            if (data.success && Array.isArray(data.notices) && data.notices.length > 0) {
                notices = data.notices;
                try {
                    localStorage.setItem(NOTICES_CACHE_KEY, JSON.stringify(notices));
                } catch (_) {}
            }
        }
    } catch (error) {
        console.warn("Notice API unavailable, using cache fallback:", error.message);
    }

    if (!notices.length) {
        try {
            const cached = JSON.parse(localStorage.getItem(NOTICES_CACHE_KEY) || "[]");
            if (Array.isArray(cached) && cached.length) notices = cached;
        } catch (_) {}
    }

    if (!notices.length) notices = DEFAULT_FALLBACK_NOTICES;

    allNotices = notices.sort((a, b) =>
        new Date(b.createdAt || b.date || 0) - new Date(a.createdAt || a.date || 0)
    );

    renderFiltered();
}

function inferFaculty(notice) {
    if (notice.faculty && notice.faculty !== "All") return notice.faculty;
    const text = `${notice.title || ""} ${notice.description || ""}`.toLowerCase();
    if (text.includes("csit")) return "BSc CSIT";
    if (text.includes("bca")) return "BCA";
    if (text.includes("bba")) return "BBA";
    if (text.includes("bbs")) return "BBS";
    if (text.includes("bit")) return "BIT";
    if (text.includes("bhm")) return "BHM";
    if (text.includes("bim")) return "BIM";
    if (text.includes("b.ed") || text.includes("bed")) return "B.Ed";
    if (text.includes("iost") || text.includes("b.sc") || text.includes("bsc")) return "IOST";
    return "All TU";
}

function inferCategory(notice) {
    if (notice.category && notice.category !== "Notice") return notice.category;
    const text = `${notice.title || ""} ${notice.description || ""}`.toLowerCase();
    if (text.includes("result")) return "Result";
    if (text.includes("exam") || text.includes("schedule") || text.includes("center") || text.includes("centre")) return "Exam";
    if (text.includes("admission") || text.includes("entrance") || text.includes("भर्ना")) return "Admission";
    if (text.includes("syllabus") || text.includes("curriculum")) return "Syllabus";
    return notice.category || "Notice";
}

function renderFiltered() {
    const container = document.querySelector(".announcement-list");
    if (!container) return;

    const filtered = allNotices.filter(n => {
        const fac = inferFaculty(n);
        const cat = inferCategory(n);

        if (selectedFaculty !== "all" && fac.toLowerCase() !== selectedFaculty.toLowerCase()) {
            return false;
        }
        if (selectedCategory !== "all" && cat.toLowerCase() !== selectedCategory.toLowerCase()) {
            return false;
        }
        if (searchQuery) {
            const hay = `${n.title || ""} ${n.description || ""} ${fac} ${cat}`.toLowerCase();
            if (!hay.includes(searchQuery)) return false;
        }
        return true;
    });

    if (!filtered.length) {
        container.innerHTML = `
            <div class="empty-state panel" style="padding:36px; text-align:center;">
                <h3>No matching notices found</h3>
                <p>Try selecting "All Faculties" or clearing your search filter.</p>
            </div>
        `;
        return;
    }

    const fragment = document.createDocumentFragment();

    filtered.forEach(notice => {
        const article = document.createElement("article");
        article.className = "panel announcement-card";
        article.setAttribute("tabindex", "0");
        article.setAttribute("role", "button");

        const title = notice.title || "Announcement";
        const description = notice.description || "";
        const link = notice.link || "";
        const date = notice.date || notice.createdAt || "";
        const faculty = inferFaculty(notice);
        const category = inferCategory(notice);

        const parsedDate = new Date(date);
        let dateLabel = date;
        if (!Number.isNaN(parsedDate.getTime())) {
            dateLabel = parsedDate.toLocaleDateString("en-US", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }).toUpperCase();
        }

        article.innerHTML = `
            <time class="announcement-date" datetime="${esc(date)}">${esc(dateLabel)}</time>
            <div class="announcement-content">
                <div class="notice-badges">
                    <span class="notice-badge faculty">${esc(faculty)}</span>
                    <span class="notice-badge category">${esc(category)}</span>
                </div>
                <h2>${esc(title)}</h2>
                <p>${esc(description)}</p>
            </div>
            <span class="announcement-arrow" aria-hidden="true">→</span>
        `;

        const openNotice = () => {
            if (!link) return;
            if (/\.pdf(\?|$)/i.test(link)) {
                window.location.href = `viewer.html?file=${encodeURIComponent(link)}&title=${encodeURIComponent(title)}`;
            } else {
                window.open(link, "_blank", "noopener,noreferrer");
            }
        };

        article.addEventListener("click", openNotice);
        article.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openNotice();
            }
        });

        fragment.appendChild(article);
    });

    container.replaceChildren(fragment);
}

function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[ch]);
}
