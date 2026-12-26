import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ThemeScript from "@/components/ThemeScript";

export const metadata = {
    title: "TU Sathi | Your Study Partner",
    description:
        "TU Sathi - Chapters, verified notes, official syllabus, old questions, board papers, and Tribhuvan University notices."
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <ThemeScript />
            </head>
            <body>
                <Navbar />
                {children}
                <Footer />
            </body>
        </html>
    );
}
