// =====================================================================
// TU SATHI - CENTRALIZED API CLIENT
// Clean, reusable functions for all backend calls
// =====================================================================

import { getApiBase, slugify } from "./config";

async function request(endpoint, options = {}) {
    const base = getApiBase();
    const url = `${base}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`;

    const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
    const headers = {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...(options.headers || {})
    };

    const res = await fetch(url, {
        cache: "no-store",
        ...options,
        headers
    });

    const contentType = res.headers.get("content-type") || "";
    const data = contentType.includes("application/json") ? await res.json() : null;

    if (!res.ok) {
        const error = new Error(data?.message || `API request failed (${res.status})`);
        error.status = res.status;
        error.data = data;
        throw error;
    }

    return data;
}

export const api = {
    // -----------------------------------------------------------------
    // Courses / Faculties
    // -----------------------------------------------------------------
    async getCourses() {
        const data = await request("/courses");
        const courses = Array.isArray(data) ? data : (data?.courses || []);
        return courses.map(c => ({ ...c, slug: c.slug || slugify(c.name) }));
    },

    async getCourse(idOrSlug) {
        try {
            const data = await request(`/courses/${encodeURIComponent(idOrSlug)}`);
            if (data?.course) {
                return { ...data.course, slug: data.course.slug || slugify(data.course.name) };
            }
        } catch (_) {}

        // Fallback for backends that only support /courses/:id with ObjectId
        const all = await this.getCourses();
        const target = slugify(idOrSlug);
        return (
            all.find(
                c =>
                    String(c._id) === String(idOrSlug) ||
                    c.slug === target ||
                    slugify(c.name) === target
            ) || null
        );
    },

    // -----------------------------------------------------------------
    // Subjects & Chapters
    // -----------------------------------------------------------------
    async getSubjects(params = {}) {
        const qs = new URLSearchParams();
        if (params.courseId) qs.set("courseId", params.courseId);
        if (params.course) qs.set("course", params.course);
        if (params.level) qs.set("level", String(params.level));
        if (params.search) qs.set("search", params.search);
        const query = qs.toString() ? `?${qs.toString()}` : "";
        const data = await request(`/subjects${query}`);
        return (data?.subjects || []).map(s => ({ ...s, slug: s.slug || slugify(s.name) }));
    },

    async getSubjectsByCourseAndLevel(courseIdOrSlug, level) {
        const data = await request(
            `/subjects/course/${encodeURIComponent(courseIdOrSlug)}/level/${encodeURIComponent(level)}`
        );
        return (data?.subjects || []).map(s => ({ ...s, slug: s.slug || slugify(s.name) }));
    },

    async getSubjectBySlug(slug, { course, level } = {}) {
        const qs = new URLSearchParams();
        if (course) qs.set("course", course);
        if (level) qs.set("level", String(level));
        const query = qs.toString() ? `?${qs.toString()}` : "";
        const isObjectId = /^[0-9a-fA-F]{24}$/.test(String(slug));
        const endpoint = isObjectId
            ? `/subjects/${encodeURIComponent(slug)}`
            : `/subjects/slug/${encodeURIComponent(slug)}${query}`;

        try {
            const data = await request(endpoint);
            if (data?.subject) {
                return { ...data.subject, slug: data.subject.slug || slugify(data.subject.name) };
            }
        } catch (_) {}

        // Fallback: fetch /api/subjects list and match by slug/name/id (works even if Render backend is not yet redeployed)
        const all = await this.getSubjects();
        const targetSlug = slugify(slug);
        const courseSlug = course ? slugify(course) : "";

        const matchesCourse = s => {
            if (!courseSlug) return true;
            const cObj = typeof s.courseId === "object" ? s.courseId : null;
            const cId = cObj ? String(cObj._id || "") : String(s.courseId || "");
            const cNameSlug = cObj?.name ? slugify(cObj.name) : "";
            const cSlugVal = cObj?.slug ? slugify(cObj.slug) : "";
            return cId === course || cNameSlug === courseSlug || cSlugVal === courseSlug;
        };

        const matchesSubject = s =>
            String(s._id) === String(slug) ||
            (s.slug && s.slug === targetSlug) ||
            slugify(s.name) === targetSlug ||
            (s.code && slugify(s.code) === targetSlug);

        return (
            all.find(s => matchesSubject(s) && matchesCourse(s)) ||
            all.find(matchesSubject) ||
            null
        );
    },

    // -----------------------------------------------------------------
    // Resources (Notes, Syllabus, Old Questions, Board Papers)
    // -----------------------------------------------------------------
    async getResources({ courseId, subjectId, level, type } = {}) {
        const qs = new URLSearchParams();
        if (courseId) qs.set("courseId", courseId);
        if (subjectId) qs.set("subjectId", subjectId);
        if (level) qs.set("level", String(level));
        if (type) qs.set("type", type);
        const data = await request(`/resources/filter?${qs.toString()}`);
        return data?.resources || [];
    },

    // -----------------------------------------------------------------
    // News & Notices
    // -----------------------------------------------------------------
    async getNotices({ faculty, category } = {}) {
        const qs = new URLSearchParams();
        if (faculty && faculty !== "all") qs.set("faculty", faculty);
        if (category && category !== "all") qs.set("category", category);
        const query = qs.toString() ? `?${qs.toString()}` : "";
        const data = await request(`/notices${query}`);
        return data?.notices || [];
    },

    // -----------------------------------------------------------------
    // Contributions & Contributors
    // -----------------------------------------------------------------
    async getContributors() {
        try {
            const data = await request("/contributions/contributors");
            return data?.contributors || [];
        } catch {
            return [];
        }
    },

    async submitContribution(formData) {
        return request("/contributions", {
            method: "POST",
            body: formData
        });
    },

    // -----------------------------------------------------------------
    // Contact Messages & Newsletter Subscribers
    // -----------------------------------------------------------------
    async sendMessage(payload) {
        return request("/messages", {
            method: "POST",
            body: JSON.stringify(payload)
        });
    },

    async subscribeEmail(email) {
        return request("/subscribers", {
            method: "POST",
            body: JSON.stringify({ email })
        });
    }
};
