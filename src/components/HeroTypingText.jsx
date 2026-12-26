"use client";

import { useEffect, useState } from "react";

const FACILITIES = [
    "Chapter Notes",
    "Official Syllabus",
    "TU Notices & News",
    "Board Papers",
    "Old Questions",
    "TU Curriculum",
    "Verified Study PDFs"
];

export default function HeroTypingText() {
    const [wordIndex, setWordIndex] = useState(0);
    const [displayed, setDisplayed] = useState(FACILITIES[0]);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const currentWord = FACILITIES[wordIndex];
        let timeout;

        if (!isDeleting && displayed === currentWord) {
            timeout = setTimeout(() => setIsDeleting(true), 1600);
        } else if (isDeleting && displayed === "") {
            setIsDeleting(false);
            setWordIndex(prev => (prev + 1) % FACILITIES.length);
        } else {
            const nextText = isDeleting
                ? currentWord.slice(0, displayed.length - 1)
                : currentWord.slice(0, displayed.length + 1);
            timeout = setTimeout(() => setDisplayed(nextText), isDeleting ? 45 : 85);
        }

        return () => clearTimeout(timeout);
    }, [displayed, isDeleting, wordIndex]);

    return (
        <span className="hero-typing-wrap" aria-live="polite">
            <span className="hero-typing-word">{displayed}</span>
            <span className="hero-typing-cursor" aria-hidden="true">|</span>
        </span>
    );
}
