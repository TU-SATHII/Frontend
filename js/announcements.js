/* =========================================================
   ANNOUNCEMENTS.JS
   TU Sathi
   MongoDB API ONLY
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    loadAnnouncements();
});


const NOTICES_CACHE_KEY = "tu-sathi-notices-cache";

const DEFAULT_FALLBACK_NOTICES = [
    {
        title: "स्नातकाेत्तर तह २०८३ काे नयाँ विद्यार्थी भर्नाका लागि प्रवेश परीक्षा तथा अन्य भर्ना सम्बन्धी सूचना",
        description: "Tribhuvan University official entrance examination & admission notice.",
        link: "https://iost.tu.edu.np/notices/16379",
        date: "2026-11-20"
    },
    {
        title: "Bachelor in Information Technology (BIT) VII Semester-2079 Exam Result",
        description: "Official BIT Semester Examination Results published by IOST.",
        link: "https://iost.tu.edu.np/notices/16359",
        date: "2026-11-18"
    },
    {
        title: "Master in Data Science IV Semester-2081 Exam Schedule",
        description: "Semester exam schedule published by Office of the Dean.",
        link: "https://iost.tu.edu.np/notices/16314",
        date: "2026-11-15"
    },
    {
        title: "B.Tech.(Food Technology) II Semester-2082 Exam Center Notice",
        description: "Examination centers allocated for B.Tech Food Technology students.",
        link: "https://iost.tu.edu.np/notices/16313",
        date: "2026-11-12"
    }
];

async function loadAnnouncements() {

    const container = document.querySelector(".announcement-list");

    if (!container) {
        console.error("Announcement container not found.");
        return;
    }

    let notices = [];

    try {
        const apiHost = (typeof window !== "undefined" && window.location && window.location.hostname) ? window.location.hostname : "localhost";
        const response = await fetch(
            "http://" + apiHost + ":5000/api/notices",
            {
                method: "GET",
                cache: "no-store"
            }
        );

        if (response.ok) {
            const data = await response.json();
            if (data.success && Array.isArray(data.notices) && data.notices.length > 0) {
                notices = data.notices;
                try {
                    localStorage.setItem(NOTICES_CACHE_KEY, JSON.stringify(notices));
                } catch (_) {}
            }
        }
    } catch (error) {
        console.warn("Notice API load warning, reading from cache fallback:", error.message);
    }

    // Fallback to cache if network fetch did not return notices
    if (notices.length === 0) {
        try {
            const cached = localStorage.getItem(NOTICES_CACHE_KEY);
            if (cached) {
                const parsed = JSON.parse(cached);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    notices = parsed;
                }
            }
        } catch (_) {}
    }

    // Ultimate fallback if cache is empty
    if (notices.length === 0) {
        notices = DEFAULT_FALLBACK_NOTICES;
    }

    renderAnnouncementsList(container, notices);
}

function renderAnnouncementsList(container, notices) {
    container.replaceChildren();

    /* =================================================
       NO NOTICES
    ================================================= */
    if (!notices || notices.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No announcements yet.</h3>
                <p>New TU Sathi notices will appear here.</p>
            </div>
        `;
        return;
    }

    /* =================================================
       SORT NEWEST FIRST
    ================================================= */
    notices.sort((a, b) => {
        return (
            new Date(b.createdAt || b.date || 0) -
            new Date(a.createdAt || a.date || 0)
        );
    });

    const fragment = document.createDocumentFragment();

    notices.forEach(notice => {
        const article = document.createElement("article");
        article.className = "panel announcement-card";
        article.setAttribute("data-announcement", "");
        article.setAttribute("tabindex", "0");
        article.setAttribute("role", "button");

        const title = notice.title || "Announcement";
        const description = notice.description || "";
        const link = notice.link || "";
        const date = notice.date || notice.createdAt || "";

        const parsedDate = new Date(date);
        let dateLabel = date;

        if (!Number.isNaN(parsedDate.getTime())) {
            dateLabel = parsedDate.toLocaleDateString("en-US", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }).toUpperCase();
        }

        article.setAttribute("aria-label", `Open ${title}`);
        article.dataset.link = link;

        article.innerHTML = `
            <time class="announcement-date" datetime="${escapeAnnouncement(date)}">
                ${escapeAnnouncement(dateLabel)}
            </time>
            <div class="announcement-content">
                <h2>${escapeAnnouncement(title)}</h2>
                <p>${escapeAnnouncement(description)}</p>
            </div>
            <span class="announcement-arrow" aria-hidden="true">→</span>
        `;

        article.addEventListener("click", () => {
            if (!link) return;
            if (link.endsWith(".pdf") || link.includes("/downloads/") || link.includes("/notice/")) {
                window.location.href = `viewer.html?file=${encodeURIComponent(link)}&title=${encodeURIComponent(title)}`;
            } else {
                window.open(link, "_blank", "noopener,noreferrer");
            }
        });

        article.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                if (!link) return;
                if (link.endsWith(".pdf") || link.includes("/downloads/") || link.includes("/notice/")) {
                    window.location.href = `viewer.html?file=${encodeURIComponent(link)}&title=${encodeURIComponent(title)}`;
                } else {
                    window.open(link, "_blank", "noopener,noreferrer");
                }
            }
        });

        fragment.appendChild(article);
    });

    container.replaceChildren(fragment);
}


/* =========================================================
   ESCAPE HTML
   ========================================================= */

function escapeAnnouncement(value) {

    return String(value ?? "").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]
    );

}