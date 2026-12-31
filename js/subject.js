// ============================================================
// TU SATHI - SUBJECT DETAIL PAGE
// Supports:
//  - Slug URLs: subject.html?course=bsc-csit&slug=data-structures-and-algorithms
//  - Legacy ID URLs: subject.html?course=<id>&semester=<n>&subject=<id>
//  - Chapters Sidebar + Content View
//  - Clean PDF Viewer (NO full website / navbar inside iframe!)
//  - Notes, Syllabus, Old Questions, Final Board Papers tabs
//  - Contribute Notes (PDF) pre-filled CTA
// ============================================================

import {
    getApiConfig,
    slugify,
    buildCleanPdfEmbedUrl,
    buildDirectPdfUrl
} from "./config.js";

const { API_BASE, FILE_BASE } = getApiConfig();

const state = {
    course: null,
    subject: null,
    courseParam: "",
    semesterParam: "",
    subjectParam: "",
    slugParam: "",
    activeTab: "chapters",
    chapters: [],
    activeChapterId: null
};

// ============================================================
// INIT
// ============================================================
async function initSubjectPage() {
    const params = new URLSearchParams(window.location.search);
    state.courseParam = params.get("course") || "";
    state.semesterParam = params.get("semester") || params.get("level") || "";
    state.subjectParam = params.get("subject") || "";
    state.slugParam = params.get("slug") || "";
    const requestedTab = params.get("tab") || "";
    const requestedChapter = params.get("chapter") || "";

    if (!state.slugParam && !state.subjectParam) {
        showGlobalError("Invalid subject URL. Please select a subject from a course page.");
        return;
    }

    await loadSubjectAndCourse();

    if (!state.subject) {
        showGlobalError("Subject not found. It may have been moved or removed.");
        return;
    }

    // Determine initial tab (default to Chapters when chapters exist, otherwise requested tab or Notes)
    if (["chapters", "notes", "syllabus", "old_questions", "papers"].includes(requestedTab)) {
        state.activeTab = requestedTab;
    } else if (state.chapters.length > 0) {
        state.activeTab = "chapters";
    } else {
        state.activeTab = "syllabus";
    }

    updateBreadcrumb();
    updateSubjectHeader();
    updateContributeLinks();
    setupTabs();
    switchTab(state.activeTab, false, requestedChapter);
}

// ============================================================
// LOAD SUBJECT & COURSE FROM API (supports slug OR ObjectId)
// ============================================================
async function loadSubjectAndCourse() {
    const lookupKey = state.slugParam || state.subjectParam;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(lookupKey);

    // 1. Fetch subject directly via slug or ID endpoint
    try {
        const query = new URLSearchParams();
        if (state.courseParam) query.set("course", state.courseParam);
        if (state.semesterParam) query.set("level", state.semesterParam);
        const qs = query.toString() ? `?${query.toString()}` : "";

        const url = isObjectId
            ? `${API_BASE}/subjects/${encodeURIComponent(lookupKey)}`
            : `${API_BASE}/subjects/slug/${encodeURIComponent(lookupKey)}${qs}`;

        const res = await fetch(url, { cache: "no-store" });
        if (res.ok) {
            const data = await res.json();
            if (data.subject) {
                state.subject = data.subject;
                state.chapters = Array.isArray(data.subject.chapters)
                    ? [...data.subject.chapters].sort((a, b) => (a.order || a.number || 0) - (b.order || b.number || 0))
                    : [];
                if (data.subject.courseId && typeof data.subject.courseId === "object") {
                    state.course = data.subject.courseId;
                }
            }
        }
    } catch (err) {
        console.warn("Direct subject lookup failed:", err.message);
    }

    // 2. Fetch course separately if not populated
    if (!state.course) {
        const cid = state.subject?.courseId || state.courseParam;
        if (cid) {
            try {
                const cRes = await fetch(`${API_BASE}/courses/${encodeURIComponent(cid)}`, { cache: "no-store" });
                if (cRes.ok) {
                    const cData = await cRes.json();
                    if (cData.course) state.course = cData.course;
                }
            } catch (_) {}
        }
    }

    // 3. Fallback: search /api/subjects list if direct lookup missed (e.g. offline/fallback)
    if (!state.subject) {
        try {
            const sRes = await fetch(`${API_BASE}/subjects`, { cache: "no-store" });
            if (sRes.ok) {
                const sData = await sRes.json();
                const all = sData.subjects || [];
                const targetSlug = slugify(lookupKey);
                state.subject = all.find(s =>
                    String(s._id) === String(lookupKey) ||
                    (s.slug && s.slug === targetSlug) ||
                    slugify(s.name) === targetSlug
                );
                if (state.subject) {
                    state.chapters = Array.isArray(state.subject.chapters) ? state.subject.chapters : [];
                    if (!state.course && typeof state.subject.courseId === "object") {
                        state.course = state.subject.courseId;
                    }
                }
            }
        } catch (_) {}
    }

    // Keep clean slug in browser address bar if available
    if (state.subject) {
        const sSlug = state.subject.slug || slugify(state.subject.name);
        const cSlug = state.course?.slug || slugify(state.course?.name || state.courseParam);
        const lvl = state.subject.level || state.semesterParam || 1;
        state.semesterParam = String(lvl);
        if (!state.slugParam && sSlug) {
            const url = new URL(window.location.href);
            url.searchParams.set("slug", sSlug);
            if (cSlug) url.searchParams.set("course", cSlug);
            url.searchParams.set("semester", String(lvl));
            url.searchParams.delete("subject");
            window.history.replaceState({}, "", url.toString());
        }
    }
}

// ============================================================
// HEADER, BREADCRUMB & CONTRIBUTE LINKS
// ============================================================
function updateSubjectHeader() {
    const sub = state.subject;
    const course = state.course;

    const nameEl = document.querySelector("[data-subject-name]");
    const descEl = document.querySelector("[data-subject-description]");
    const courseEl = document.querySelector("[data-course-name]");
    const periodEl = document.querySelector("[data-period-name]");
    const codeEl = document.querySelector("[data-subject-code]");
    const iconEl = document.querySelector("[data-subject-icon]");

    if (nameEl) nameEl.textContent = sub.name || "Subject";
    if (descEl) descEl.textContent = sub.description || "Chapters, verified notes, syllabus, old questions, and board papers.";
    if (courseEl) courseEl.textContent = course?.name || "TU Faculty";
    if (iconEl) iconEl.textContent = course?.icon || "📘";

    if (codeEl) {
        if (sub.code) {
            codeEl.textContent = sub.code;
            codeEl.hidden = false;
        } else {
            codeEl.hidden = true;
        }
    }

    if (periodEl) {
        const structure = String(course?.structureType || "semester").toLowerCase();
        const lvl = Number(sub.level || state.semesterParam || 1);
        const label = structure === "yearly" ? "Year" : "Semester";
        periodEl.textContent = `${lvl}${getOrdinal(lvl)} ${label}`;
    }

    document.title = `${sub.name}${course?.name ? " - " + course.name : ""} | TU Sathi`;
}

function updateBreadcrumb() {
    const bc = document.querySelector("[data-breadcrumb]");
    if (!bc) return;

    const courseSlug = state.course?.slug || slugify(state.course?.name || "");
    const courseName = state.course?.name || "Courses";
    const lvl = Number(state.subject?.level || state.semesterParam || 1);
    const structure = String(state.course?.structureType || "semester").toLowerCase();
    const lvlLabel = `${lvl}${getOrdinal(lvl)} ${structure === "yearly" ? "Year" : "Sem"}`;

    bc.innerHTML = `
        <a href="index.html">Home</a>
        <span class="breadcrumb-divider">›</span>
        <a href="course.html?course=${encodeURIComponent(courseSlug || state.course?._id || "")}">${esc(courseName)}</a>
        <span class="breadcrumb-divider">›</span>
        <span>${esc(lvlLabel)}</span>
        <span class="breadcrumb-divider">›</span>
        <strong>${esc(state.subject?.name || "Subject")}</strong>
    `;
}

function updateContributeLinks() {
    const params = new URLSearchParams();
    if (state.course?._id) params.set("course", state.course._id);
    if (state.subject?.level) params.set("period", String(state.subject.level));
    if (state.subject?._id) params.set("subject", state.subject._id);
    params.set("type", state.activeTab === "papers" ? "papers" : state.activeTab === "old_questions" ? "old_questions" : state.activeTab === "syllabus" ? "syllabus" : "notes");

    const href = `contribute.html?${params.toString()}`;
    document.querySelectorAll("[data-contribute-btn], [data-contribute-sidebar-btn], [data-contribute-empty-btn]").forEach(el => {
        el.setAttribute("href", href);
    });
}

// ============================================================
// TABS
// ============================================================
function setupTabs() {
    document.querySelectorAll("[data-tab]").forEach(btn => {
        btn.addEventListener("click", () => {
            switchTab(btn.dataset.tab, true);
        });
    });
}

function switchTab(tab, updateUrl = true, chapterParam = "") {
    state.activeTab = tab;

    document.querySelectorAll("[data-tab]").forEach(btn => {
        const isActive = btn.dataset.tab === tab;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    if (updateUrl) {
        const url = new URL(window.location.href);
        url.searchParams.set("tab", tab);
        if (tab !== "chapters") url.searchParams.delete("chapter");
        window.history.replaceState({}, "", url.toString());
    }

    updateContributeLinks();

    const chaptersView = document.querySelector("[data-chapters-view]");
    const pdfView = document.querySelector("[data-pdf-view]");

    if (tab === "chapters") {
        chaptersView.hidden = false;
        pdfView.hidden = true;
        renderChaptersView(chapterParam);
    } else {
        chaptersView.hidden = true;
        pdfView.hidden = false;
        loadResourcesTab(tab);
    }
}

// ============================================================
// CHAPTERS SIDEBAR + CONTENT VIEW
// ============================================================
function renderChaptersView(preferredChapter = "") {
    const listEl = document.querySelector("[data-chapter-list]");
    const countEl = document.querySelector("[data-chapter-count]");
    const contentEl = document.querySelector("[data-chapter-content-panel]");

    countEl.textContent = String(state.chapters.length);

    if (!state.chapters.length) {
        listEl.innerHTML = `<div class="sidebar-empty">No chapters added yet for this subject.</div>`;
        contentEl.innerHTML = `
            <div class="chapter-content-empty">
                <div class="pdf-empty-icon">📑</div>
                <h3>Chapters coming soon</h3>
                <p>No chapter notes have been written yet for <strong>${esc(state.subject.name)}</strong>. Check the <strong>Notes (PDF)</strong> or <strong>Syllabus</strong> tabs, or help your peers by contributing PDF notes!</p>
                <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:16px;">
                    <button type="button" class="tab-jump-btn" id="jumpNotesBtn">View Notes (PDF)</button>
                    <button type="button" class="tab-jump-btn secondary" id="jumpSyllabusBtn">View Syllabus</button>
                </div>
            </div>
        `;
        document.getElementById("jumpNotesBtn")?.addEventListener("click", () => switchTab("notes"));
        document.getElementById("jumpSyllabusBtn")?.addEventListener("click", () => switchTab("syllabus"));
        return;
    }

    listEl.innerHTML = state.chapters.map((ch, idx) => `
        <button type="button" class="chapter-nav-item" data-chapter-id="${esc(ch._id || idx)}">
            <span class="chapter-num">Ch ${esc(ch.number || idx + 1)}</span>
            <span class="chapter-nav-meta">
                <strong>${esc(ch.title)}</strong>
                ${ch.pdfUrl ? `<small>📎 Includes PDF</small>` : ""}
            </span>
        </button>
    `).join("");

    listEl.querySelectorAll("[data-chapter-id]").forEach(btn => {
        btn.addEventListener("click", () => {
            const match = state.chapters.find((c, i) => String(c._id || i) === btn.dataset.chapterId);
            if (match) selectChapter(match, true);
        });
    });

    // Pick initial chapter
    let initial = null;
    if (preferredChapter) {
        const prefSlug = slugify(preferredChapter);
        initial = state.chapters.find(c =>
            String(c._id) === preferredChapter ||
            String(c.number) === preferredChapter ||
            slugify(c.title) === prefSlug ||
            c.slug === prefSlug
        );
    }
    if (!initial) initial = state.chapters[0];
    selectChapter(initial, false);
}

function selectChapter(chapter, updateUrl = true) {
    const idx = state.chapters.indexOf(chapter);
    const id = String(chapter._id || idx);
    state.activeChapterId = id;

    document.querySelectorAll("[data-chapter-id]").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.chapterId === id);
    });

    if (updateUrl) {
        const url = new URL(window.location.href);
        url.searchParams.set("tab", "chapters");
        url.searchParams.set("chapter", chapter.slug || slugify(chapter.title));
        window.history.replaceState({}, "", url.toString());
    }

    const contentEl = document.querySelector("[data-chapter-content-panel]");
    const prevChapter = idx > 0 ? state.chapters[idx - 1] : null;
    const nextChapter = idx < state.chapters.length - 1 ? state.chapters[idx + 1] : null;

    const rawContent = String(chapter.content || "").trim();
    const formattedContent = rawContent
        ? (/<[a-z][\s\S]*>/i.test(rawContent)
            ? rawContent
            : rawContent.split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join(""))
        : `<p class="muted-note">Detailed written content for this chapter is being prepared.</p>`;

    const pdfEmbedUrl = chapter.pdfUrl ? buildCleanPdfEmbedUrl(chapter.pdfUrl, API_BASE, FILE_BASE) : "";
    const pdfDirectUrl = chapter.pdfUrl ? buildDirectPdfUrl(chapter.pdfUrl, FILE_BASE) : "";

    contentEl.innerHTML = `
        <div class="chapter-reader-head">
            <span class="chapter-pill">Chapter ${esc(chapter.number || idx + 1)}</span>
            <h2>${esc(chapter.title)}</h2>
            ${chapter.summary ? `<p class="chapter-summary">${esc(chapter.summary)}</p>` : ""}
        </div>

        ${pdfEmbedUrl ? `
            <div class="chapter-pdf-section">
                <div class="pdf-frame-header" style="margin-bottom:10px;">
                    <h3>📎 Chapter PDF</h3>
                    <a href="${esc(pdfDirectUrl)}" target="_blank" rel="noopener noreferrer" class="pdf-open-btn">↗ Open PDF</a>
                </div>
                <iframe src="${esc(pdfEmbedUrl)}" title="${esc(chapter.title)} PDF" class="chapter-pdf-frame"></iframe>
            </div>
        ` : `
            <div class="chapter-reader-body">
                ${formattedContent}
            </div>
        `}

        <div class="chapter-pager">
            ${prevChapter ? `<button type="button" class="chapter-pager-btn" id="prevChBtn">← Ch ${esc(prevChapter.number)}: ${esc(prevChapter.title)}</button>` : `<span></span>`}
            ${nextChapter ? `<button type="button" class="chapter-pager-btn primary" id="nextChBtn">Ch ${esc(nextChapter.number)}: ${esc(nextChapter.title)} →</button>` : `<span></span>`}
        </div>
    `;

    document.getElementById("prevChBtn")?.addEventListener("click", () => {
        selectChapter(prevChapter, true);
        contentEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    document.getElementById("nextChBtn")?.addEventListener("click", () => {
        selectChapter(nextChapter, true);
        contentEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

// ============================================================
// RESOURCES TABS (Notes, Syllabus, Old Questions, Board Papers)
// ============================================================
const TAB_LABELS = {
    notes: "Notes (PDF)",
    syllabus: "Syllabus",
    old_questions: "Old Questions",
    papers: "Final Board Papers"
};

async function loadResourcesTab(tab) {
    const listEl = document.querySelector("[data-resource-list]");
    const listTitle = document.querySelector("[data-list-title]");
    const countEl = document.querySelector("[data-resource-count]");

    listTitle.textContent = TAB_LABELS[tab] || "Documents";
    countEl.textContent = "…";
    listEl.innerHTML = `<div class="sidebar-empty">Loading ${esc(TAB_LABELS[tab] || "documents")}...</div>`;

    try {
        const courseId = state.course?._id || state.subject?.courseId || state.courseParam;
        const subjectId = state.subject?._id || state.slugParam;
        const level = state.subject?.level || state.semesterParam || "";

        const url =
            `${API_BASE}/resources/filter` +
            `?courseId=${encodeURIComponent(courseId)}` +
            `&subjectId=${encodeURIComponent(subjectId)}` +
            `&level=${encodeURIComponent(level)}` +
            `&type=${encodeURIComponent(tab)}`;

        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const resources = Array.isArray(data.resources) ? data.resources : [];

        renderResourceList(resources, tab);
    } catch (err) {
        console.error("Resource fetch error:", err);
        renderResourceList([], tab);
    }
}

function renderResourceList(resources, tab) {
    const listEl = document.querySelector("[data-resource-list]");
    const countEl = document.querySelector("[data-resource-count]");
    countEl.textContent = String(resources.length);

    if (!resources.length) {
        const label = TAB_LABELS[tab] || "documents";
        listEl.innerHTML = `
            <div class="sidebar-empty">
                No ${esc(label.toLowerCase())} uploaded yet for this subject.
            </div>
        `;
        showPdfEmpty(
            `No ${label} yet`,
            tab === "notes"
                ? `Be the first to share PDF notes for ${state.subject?.name || "this subject"} and help your batch!`
                : `No ${label.toLowerCase()} are available yet. If you have the PDF, you can contribute it below.`
        );
        return;
    }

    listEl.innerHTML = resources.map((r, i) => {
        const directUrl = buildDirectPdfUrl(r.filePath || r.path || "", FILE_BASE);
        const embedUrl = buildCleanPdfEmbedUrl(r.filePath || r.path || "", API_BASE, FILE_BASE);
        const subMeta = [
            r.year ? `Year ${r.year}` : "",
            r.contributorName ? `By ${r.contributorName}` : (r.source === "tu-official" || r.source === "TU Official" ? "TU Official" : "")
        ].filter(Boolean).join(" • ");

        return `
            <button
                type="button"
                class="note ${i === 0 ? "active" : ""}"
                data-embed-url="${esc(embedUrl)}"
                data-direct-url="${esc(directUrl)}"
                data-doc-title="${esc(r.title || "Document")}"
            >
                <strong>${esc(r.title || "Untitled PDF")}</strong>
                ${subMeta ? `<small>${esc(subMeta)}</small>` : ""}
            </button>
        `;
    }).join("");

    const buttons = listEl.querySelectorAll(".note");
    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            buttons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            displayPdf(btn.dataset.embedUrl, btn.dataset.directUrl, btn.dataset.docTitle);
        });
    });

    // Load first PDF cleanly
    const first = buttons[0];
    if (first) {
        displayPdf(first.dataset.embedUrl, first.dataset.directUrl, first.dataset.docTitle);
    }
}

function displayPdf(embedUrl, directUrl, title) {
    const iframe = document.querySelector("[data-pdf-viewer]");
    const emptyEl = document.querySelector("[data-pdf-empty]");
    const viewerTitle = document.querySelector("[data-viewer-title]");
    const openBtn = document.querySelector("[data-open-fullscreen]");

    if (viewerTitle) viewerTitle.textContent = title || "Document";

    if (!embedUrl) {
        showPdfEmpty("No PDF available", "Select another document from the sidebar.");
        return;
    }

    if (emptyEl) emptyEl.hidden = true;
    if (iframe) {
        iframe.hidden = false;
        // Direct raw PDF URL or backend binary PDF proxy — NEVER viewer.html!
        iframe.src = embedUrl;
    }
    if (openBtn && directUrl) {
        openBtn.href = directUrl;
        openBtn.hidden = false;
    }
}

function showPdfEmpty(title, description) {
    const iframe = document.querySelector("[data-pdf-viewer]");
    const emptyEl = document.querySelector("[data-pdf-empty]");
    const emptyTitle = document.querySelector("[data-pdf-empty-title]");
    const emptyDesc = document.querySelector("[data-pdf-empty-desc]");
    const viewerTitle = document.querySelector("[data-viewer-title]");
    const openBtn = document.querySelector("[data-open-fullscreen]");

    if (viewerTitle) viewerTitle.textContent = title;
    if (iframe) {
        iframe.src = "about:blank";
        iframe.hidden = true;
    }
    if (openBtn) openBtn.hidden = true;
    if (emptyTitle) emptyTitle.textContent = title;
    if (emptyDesc) emptyDesc.textContent = description;
    if (emptyEl) emptyEl.hidden = false;
}

// ============================================================
// HELPERS
// ============================================================
function showGlobalError(message) {
    const nameEl = document.querySelector("[data-subject-name]");
    const descEl = document.querySelector("[data-subject-description]");
    if (nameEl) nameEl.textContent = "Subject Not Found";
    if (descEl) descEl.textContent = message;
    showPdfEmpty("Subject Not Found", message);
}

function getOrdinal(n) {
    const num = Number(n);
    if (num % 100 >= 11 && num % 100 <= 13) return "th";
    if (num % 10 === 1) return "st";
    if (num % 10 === 2) return "nd";
    if (num % 10 === 3) return "rd";
    return "th";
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

document.addEventListener("DOMContentLoaded", initSubjectPage);
