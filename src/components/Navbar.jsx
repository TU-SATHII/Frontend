"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV_ITEMS = [
    { href: "/", label: "Home" },
    { href: "/courses", label: "Courses" },
    { href: "/announcements", label: "TU News" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" }
];

function SunIcon() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
    );
}

function MoonIcon() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
    );
}

export default function Navbar() {
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem("studyhub-theme") === "dark";
        setIsDark(saved);
        document.documentElement.classList.toggle("dark", saved);
        document.body.classList.toggle("dark", saved);
    }, []);

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

    function toggleTheme() {
        const next = !isDark;
        setIsDark(next);
        document.documentElement.classList.toggle("dark", next);
        document.body.classList.toggle("dark", next);
        localStorage.setItem("studyhub-theme", next ? "dark" : "light");
    }

    if (pathname === "/viewer") return null;

    return (
        <header>
            <nav className="nav">
                <div className="container nav-wrap">
                    <Link className="brand" href="/" aria-label="TU Sathi home">
                        <img className="brand-mark" src="/assets/logo/logo.png" alt="TU Sathi Logo" />
                        <span>
                            <strong>TU Sathi <span>Nepal</span></strong>
                            <small>Your Academic Companion</small>
                        </span>
                    </Link>

                    <div className={`nav-links${menuOpen ? " open" : ""}`} id="navMenu">
                        {NAV_ITEMS.map(item => {
                            const active =
                                item.href === "/"
                                    ? pathname === "/"
                                    : pathname?.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={active ? "active" : ""}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                        {menuOpen && (
                            <Link href="/contribute" className={pathname?.startsWith("/contribute") ? "active" : ""}>
                                ＋ Contribute Notes
                            </Link>
                        )}
                    </div>

                    <div className="nav-actions">
                        <Link href="/contribute" className="nav-cta">
                            ＋ Contribute Notes
                        </Link>

                        <button
                            type="button"
                            className="mode"
                            onClick={toggleTheme}
                            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                            title={isDark ? "Light mode" : "Dark mode"}
                        >
                            {isDark ? <SunIcon /> : <MoonIcon />}
                        </button>

                        <button
                            type="button"
                            className="hamb"
                            onClick={() => setMenuOpen(open => !open)}
                            aria-label="Open menu"
                            aria-expanded={menuOpen}
                        >
                            {menuOpen ? "✕" : "☰"}
                        </button>
                    </div>
                </div>
            </nav>
        </header>
    );
}
