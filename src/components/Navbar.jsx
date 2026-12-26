"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV_ITEMS = [
    { href: "/", label: "Home" },
    { href: "/courses", label: "Courses" },
    { href: "/announcements", label: "TU News" },
    { href: "/contribute", label: "Contribute Notes" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact Us" }
];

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

    // Hide navbar inside PDF-only viewer
    if (pathname === "/viewer") return null;

    return (
        <header>
            <nav className="nav">
                <div className="container nav-wrap">
                    <Link className="brand" href="/" aria-label="TU Sathi home">
                        <img className="brand-mark" src="/assets/logo/logo.png" alt="TU Sathi Logo" />
                        <span>
                            <strong>TU Sathi <span>Nepal</span></strong>
                            <small>Your Study Partner</small>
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
                    </div>

                    <div className="nav-actions">
                        <button
                            type="button"
                            className="mode"
                            onClick={toggleTheme}
                            aria-label="Toggle colour mode"
                            style={{ cursor: "pointer" }}
                        >
                            <span className="theme-icon">{isDark ? "☀" : "☾"}</span>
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
