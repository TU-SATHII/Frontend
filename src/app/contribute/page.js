"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api } from "@/lib/api";
import "@/styles/contribute.css";

function ContributeFormContent() {
    const searchParams = useSearchParams();

    const [courses, setCourses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [contributors, setContributors] = useState([]);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [college, setCollege] = useState("");
    const [courseId, setCourseId] = useState("");
    const [period, setPeriod] = useState("");
    const [subjectName, setSubjectName] = useState("");
    const [title, setTitle] = useState("");
    const [type, setType] = useState("notes");
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState("");
    const [permission, setPermission] = useState(false);

    const [loadingSubjects, setLoadingSubjects] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState({ text: "", ok: false });

    const selectedCourse = courses.find(c => String(c._id) === String(courseId)) || null;
    const isYearly = String(selectedCourse?.structureType || "").toLowerCase().includes("year");
    const periodLabel = isYearly ? "Year" : "Semester";
    const periodCount = isYearly ? 4 : 8;

    useEffect(() => {
        api.getContributors().then(setContributors).catch(() => {});

        api.getCourses()
            .then(list => {
                setCourses(list);

                const preCourse = searchParams.get("course");
                const prePeriod = searchParams.get("period") || searchParams.get("semester");
                const preType = searchParams.get("type");
                if (preType && ["notes", "syllabus", "old_questions", "papers"].includes(preType)) {
                    setType(preType);
                }

                if (preCourse) {
                    const matched = list.find(
                        c =>
                            String(c._id) === String(preCourse) ||
                            c.slug === preCourse.toLowerCase() ||
                            c.name.toLowerCase() === preCourse.toLowerCase()
                    );
                    if (matched) {
                        setCourseId(matched._id);
                        if (prePeriod) setPeriod(String(prePeriod));
                    }
                }
            })
            .catch(() => {});
    }, [searchParams]);

    useEffect(() => {
        if (!courseId || !period) {
            setSubjects([]);
            return;
        }
        let active = true;
        setLoadingSubjects(true);

        api.getSubjectsByCourseAndLevel(courseId, period)
            .then(list => {
                if (!active) return;
                setSubjects(list);

                const preSubject = searchParams.get("subject");
                if (preSubject) {
                    const match = list.find(
                        s =>
                            String(s._id) === String(preSubject) ||
                            s.slug === preSubject.toLowerCase() ||
                            s.name.toLowerCase() === preSubject.toLowerCase()
                    );
                    if (match) setSubjectName(match.name);
                }
            })
            .catch(() => {
                if (active) setSubjects([]);
            })
            .finally(() => {
                if (active) setLoadingSubjects(false);
            });

        return () => { active = false; };
    }, [courseId, period, searchParams]);

    async function handleSubmit(e) {
        e.preventDefault();
        setFeedback({ text: "", ok: false });

        if (!file) {
            setFeedback({ text: "Please select a PDF file to upload.", ok: false });
            return;
        }
        if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
            setFeedback({ text: "Only PDF files are allowed.", ok: false });
            return;
        }
        if (!permission) {
            setFeedback({ text: "Please confirm permission to share these notes.", ok: false });
            return;
        }

        const fd = new FormData();
        fd.append("name", name.trim());
        fd.append("email", email.trim());
        fd.append("college", college.trim());
        fd.append("course", selectedCourse?.name || courseId);
        fd.append("period", period);
        fd.append("subject", subjectName);
        fd.append("title", title.trim());
        fd.append("type", type);
        fd.append("message", message.trim());
        fd.append("permission", "accepted");
        fd.append("file", file);

        setSubmitting(true);
        try {
            const res = await api.submitContribution(fd);
            setFeedback({
                text: res?.message || "Contribution submitted! It will appear on the subject page once approved by admin.",
                ok: true
            });
            setTitle("");
            setMessage("");
            setFile(null);
            setPermission(false);
            const fileEl = document.getElementById("contribFile");
            if (fileEl) fileEl.value = "";
        } catch (err) {
            setFeedback({ text: err.message || "Failed to submit contribution.", ok: false });
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="container section">
            <div className="form-layout">
                <section className="form-card panel">
                    <h1>Contribute Your Notes</h1>
                    <p>
                        Help thousands of TU students by uploading notes, syllabus, old questions, or board papers in PDF format.
                    </p>

                    <form onSubmit={handleSubmit}>
                        <div className="form-grid">
                            <label className="field">
                                Full Name
                                <input
                                    type="text"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    required
                                    placeholder="Your full name"
                                />
                            </label>

                            <label className="field">
                                Email
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required
                                    placeholder="you@email.com"
                                />
                            </label>

                            <label className="field">
                                College
                                <input
                                    type="text"
                                    value={college}
                                    onChange={e => setCollege(e.target.value)}
                                    placeholder="Your college name"
                                />
                            </label>

                            <label className="field">
                                Faculty / Course
                                <select
                                    value={courseId}
                                    onChange={e => {
                                        setCourseId(e.target.value);
                                        setPeriod("");
                                        setSubjectName("");
                                    }}
                                    required
                                >
                                    <option value="">Select course</option>
                                    {courses.map(c => (
                                        <option key={c._id} value={c._id}>{c.name}</option>
                                    ))}
                                </select>
                            </label>

                            <label className="field">
                                {courseId ? periodLabel : "Semester / Year"}
                                <select
                                    value={period}
                                    onChange={e => {
                                        setPeriod(e.target.value);
                                        setSubjectName("");
                                    }}
                                    disabled={!courseId}
                                    required
                                >
                                    <option value="">Select {courseId ? periodLabel.toLowerCase() : "period"}</option>
                                    {Array.from({ length: periodCount }, (_, idx) => (
                                        <option key={idx + 1} value={String(idx + 1)}>
                                            {periodLabel} {idx + 1}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="field">
                                Subject
                                <select
                                    value={subjectName}
                                    onChange={e => setSubjectName(e.target.value)}
                                    disabled={!courseId || !period || loadingSubjects}
                                    required
                                >
                                    <option value="">
                                        {loadingSubjects ? "Loading subjects..." : "Select subject"}
                                    </option>
                                    {subjects.map(s => (
                                        <option key={s._id} value={s.name}>
                                            {s.name}{s.code ? ` (${s.code})` : ""}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="field">
                                Resource Title
                                <input
                                    type="text"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    required
                                    placeholder="e.g. Chapter 1-3 Complete Notes"
                                />
                            </label>

                            <label className="field">
                                Resource Type
                                <select value={type} onChange={e => setType(e.target.value)} required>
                                    <option value="notes">Notes (PDF)</option>
                                    <option value="syllabus">Syllabus (PDF)</option>
                                    <option value="old_questions">Old Questions (PDF)</option>
                                    <option value="papers">Board Papers (PDF)</option>
                                </select>
                            </label>

                            <label className="field full">
                                Upload PDF (max 10 MB)
                                <input
                                    id="contribFile"
                                    type="file"
                                    accept="application/pdf,.pdf"
                                    onChange={e => setFile(e.target.files?.[0] || null)}
                                    required
                                />
                            </label>

                            <label className="field full">
                                Message (Optional)
                                <textarea
                                    value={message}
                                    onChange={e => setMessage(e.target.value)}
                                    placeholder="Tell students about these notes..."
                                />
                            </label>
                        </div>

                        <label className="check">
                            <input
                                type="checkbox"
                                checked={permission}
                                onChange={e => setPermission(e.target.checked)}
                                required
                            />
                            I confirm these notes belong to me or I have permission to share them.
                        </label>

                        {feedback.text && (
                            <p
                                style={{
                                    padding: "12px 14px",
                                    borderRadius: "8px",
                                    marginBottom: "14px",
                                    fontSize: "13.5px",
                                    fontWeight: 600,
                                    background: feedback.ok ? "#dcfce7" : "#fee2e2",
                                    color: feedback.ok ? "#166534" : "#991b1b"
                                }}
                            >
                                {feedback.text}
                            </p>
                        )}

                        <button className="btn" type="submit" disabled={submitting}>
                            {submitting ? "Uploading PDF..." : "Submit Contribution →"}
                        </button>
                    </form>
                </section>

                <aside className="contribute-sidebar">
                    <section className="contributors-card panel">
                        <div className="contributors-header">
                            <div>
                                <h2>Our Contributors</h2>
                                <p>Students who have shared their knowledge with TU Sathi.</p>
                            </div>
                        </div>

                        <div className="contributors-list" aria-live="polite">
                            {contributors.length > 0 ? (
                                contributors.map((c, idx) => (
                                    <div key={c._id || idx} className="contributor-item">
                                        <strong>{c.name}</strong>
                                        {c.college && <small>{c.college}</small>}
                                    </div>
                                ))
                            ) : (
                                <p className="contributors-loading">Be the first contributor to appear here!</p>
                            )}
                        </div>
                    </section>

                    <section className="bank-support-card panel">
                        <div className="bank-support-header">
                            <span className="bank-icon">♡</span>
                            <div>
                                <h2>Support TU Sathi</h2>
                                <p>Your support helps us keep notes and past papers free for every student.</p>
                            </div>
                        </div>
                        <div style={{ textAlign: "center", marginTop: "14px" }}>
                            <img
                                src="/assets/images/esewa.png"
                                alt="Support TU Sathi via eSewa"
                                width={150}
                                height={150}
                                style={{ borderRadius: "10px" }}
                            />
                        </div>
                    </section>
                </aside>
            </div>
        </main>
    );
}

export default function ContributePage() {
    return (
        <Suspense fallback={<main className="container section"><p>Loading form...</p></main>}>
            <ContributeFormContent />
        </Suspense>
    );
}
