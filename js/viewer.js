/**
 * TU Sathi
 * Document Viewer
 */

document.addEventListener("DOMContentLoaded", () => {
    initViewer();
});


function isSafePdfUrl(urlStr) {
    if (!urlStr || typeof urlStr !== 'string') return false;
    const trimmed = urlStr.trim();
    if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
        return false;
    }
    try {
        const parsed = new URL(trimmed, window.location.href);
        const allowedHosts = [
            'localhost',
            '127.0.0.1',
            'backend-8imn.onrender.com',
            'portal.tu.edu.np',
            'iost.tu.edu.np',
            'tu.edu.np',
            'tuexam.edu.np'
        ];
        const isAllowedOrigin = (parsed.origin === window.location.origin) ||
                                allowedHosts.some(host => parsed.hostname === host || parsed.hostname.endsWith('.' + host));
        if (!isAllowedOrigin) return false;
        const pathname = parsed.pathname.toLowerCase();
        return pathname.endsWith('.pdf') || pathname.startsWith('/uploads/') || pathname.startsWith('/api/resources/') || parsed.href.includes('.pdf');
    } catch {
        return false;
    }
}

function initViewer() {

    const params = new URLSearchParams(window.location.search);

    const file = params.get("file");
    const title = params.get("title");

    const viewer = document.querySelector("[data-pdf-viewer]");
    const documentTitle =
        document.querySelector("[data-document-title]");


    // -----------------------------------------
    // Check viewer
    // -----------------------------------------

    if (!viewer) {

        console.error(
            "TU Sathi: PDF viewer not found."
        );

        return;
    }


    // -----------------------------------------
    // No file provided
    // -----------------------------------------

    if (!file) {

        console.warn(
            "TU Sathi: No PDF file provided."
        );

        if (documentTitle) {

            documentTitle.textContent =
                "Select a document";

        }

        return;
    }


    // -----------------------------------------
    // Decode PDF path & Validate
    // -----------------------------------------

    const pdfPath = decodeURIComponent(file);

    if (!isSafePdfUrl(pdfPath)) {
        console.error("TU Sathi: Blocked potentially malicious or invalid document URL:", pdfPath);
        if (documentTitle) {
            documentTitle.textContent = "Invalid Document URL";
        }
        return;
    }

    console.log(
        "TU Sathi PDF:",
        pdfPath
    );


    // -----------------------------------------
    // Load PDF
    // -----------------------------------------

    viewer.src = pdfPath;


    // -----------------------------------------
    // Set document title
    // -----------------------------------------

    if (documentTitle) {

        if (title) {

            documentTitle.textContent =
                decodeURIComponent(title);

        } else {

            const fileName =
                pdfPath
                    .split("/")
                    .pop()
                    .replace(/\.pdf$/i, "")
                    .replace(/[-_]+/g, " ");

            documentTitle.textContent =
                fileName;

        }

    }


    // -----------------------------------------
    // Browser page title
    // -----------------------------------------

    if (title) {

        document.title =
            `${decodeURIComponent(title)} | TU Sathi`;

    }

}


/* ==================================================
   Resource List
   ================================================== */

function setupResourceLinks() {

    const resourceLinks =
        document.querySelectorAll("[data-resource]");

    const viewer =
        document.querySelector("[data-pdf-viewer]");

    const documentTitle =
        document.querySelector("[data-document-title]");


    if (!viewer) {
        return;
    }


    resourceLinks.forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();


            // Remove active state

            resourceLinks.forEach(item => {

                item.classList.remove("active");

            });


            // Add active state

            link.classList.add("active");


            // Get PDF path

            const file =
                link.dataset.resource;


            if (!file) {
                return;
            }


            // Load PDF

            viewer.src = file;


            // Update title

            if (documentTitle) {

                documentTitle.textContent =
                    link.dataset.title ||
                    link.textContent.trim();

            }

        });

    });

}


/* ==================================================
   Initialize Resource Links
   ================================================== */

document.addEventListener("DOMContentLoaded", () => {

    setupResourceLinks();

});