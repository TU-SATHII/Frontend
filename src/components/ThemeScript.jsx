export default function ThemeScript() {
    const script = `
        (function () {
            try {
                if (localStorage.getItem("studyhub-theme") === "dark") {
                    document.documentElement.classList.add("dark");
                    document.body && document.body.classList.add("dark");
                }
            } catch (e) {}
        })();
    `;
    return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
