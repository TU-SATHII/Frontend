import "@/styles/about.css";

export const metadata = {
    title: "About Us | TU Sathi",
    description:
        "Learn about TU Sathi, our mission, vision, and the team working to make quality academic resources accessible across Nepal."
};

const TEAM = [
    {
        name: "Aashika Chaudhary",
        role: "Founder & Developer",
        photo: "/assets/images/Team/Aashika.jpg",
        bio: "Leads development and overall direction of TU Sathi, building accessible tools and resources for students."
    },
    {
        name: "Aabhash",
        role: "Content & Operations",
        photo: "/assets/images/Team/Aabhash.jpg",
        bio: "Helps organize, review and improve academic resources so students find reliable study materials."
    },
    {
        name: "Binay",
        role: "Design & Experience",
        photo: "/assets/images/Team/Binay.jpg",
        bio: "Designs clean, intuitive interfaces that make TU Sathi enjoyable to study on."
    },
    {
        name: "Prajwol",
        role: "Community & Support",
        photo: "/assets/images/Team/Prajwol.jpg",
        bio: "Coordinates student contributions and ensures timely updates from Tribhuvan University."
    }
];

export default function AboutPage() {
    return (
        <main className="about-page">
            <div className="about-container">
                <section className="about-hero">
                    <div className="about-hero-content">
                        <span className="about-label">About TU Sathi</span>
                        <h1 className="about-title">Built for every learner in Nepal</h1>
                        <p className="about-description">
                            TU Sathi is a student-focused learning platform created to make quality academic resources—syllabus, chapter notes, old questions, board papers, and official Tribhuvan University news—easier to find and share.
                        </p>
                    </div>

                    <div className="about-hero-visual">
                        <div className="about-hero-illustration">
                            <img src="/assets/illustrations/about-learning.png" alt="TU Sathi learning illustration" loading="lazy" />
                        </div>
                    </div>
                </section>

                <section className="about-purpose" aria-label="Our mission and vision">
                    <article className="about-purpose-card">
                        <div className="about-purpose-icon" aria-hidden="true">◎</div>
                        <div className="about-purpose-content">
                            <h2 className="about-purpose-title">Our Mission</h2>
                            <p className="about-purpose-text">
                                To make high-quality academic resources accessible to every TU student by creating a simple platform where learners can discover, read, and contribute study materials.
                            </p>
                        </div>
                    </article>

                    <article className="about-purpose-card">
                        <div className="about-purpose-icon" aria-hidden="true">◉</div>
                        <div className="about-purpose-content">
                            <h2 className="about-purpose-title">Our Vision</h2>
                            <p className="about-purpose-text">
                                To build a connected learning community across BSc CSIT, BCA, BBA, BBS, BIT and all Tribhuvan University faculties.
                            </p>
                        </div>
                    </article>
                </section>

                <section className="about-team" aria-labelledby="team-title">
                    <div className="about-team-header">
                        <span className="about-section-label">The People Behind TU Sathi</span>
                        <h2 className="about-team-title" id="team-title">Meet Our Team</h2>
                        <p className="about-team-description">
                            Built by a dedicated team with a shared goal: making Tribhuvan University resources accessible for all.
                        </p>
                    </div>

                    <div className="about-team-grid">
                        {TEAM.map(member => (
                            <article key={member.name} className="about-team-card">
                                <div className="about-team-photo">
                                    <img src={member.photo} alt={member.name} loading="lazy" />
                                </div>
                                <h3 className="about-team-name">{member.name}</h3>
                                <p className="about-team-role">{member.role}</p>
                                <p className="about-team-bio">{member.bio}</p>
                            </article>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}
