import Lenis from 'lenis';
import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TechStack from './components/TechStack';
import Projects from './components/Projects';
import Profiles from './components/Profiles';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Loader from './components/Loader';
import SocialStrip from './components/SocialStrip';
import Resume from './components/Resume';
import { fetchLeetCodeProfile } from './utils/leetcode';

const GITHUB_USERNAME = 'suhash-velusamy';
const LEETCODE_USERNAME = 'suhashvelusamy';

interface LeetCodeStats {
    totalSolved: number;
    easySolved: number;
    mediumSolved: number;
    hardSolved: number;
    ranking: number | string;
    submissionCalendar: Record<string, number> | null;
}

function App() {
    const [loading, setLoading] = useState(true);
    const [githubData, setGithubData] = useState<any>(null);
    const [leetcodeStats, setLeetcodeStats] = useState<LeetCodeStats | null>(null);

    useEffect(() => {
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            touchMultiplier: 2,
        });

        function raf(time: number) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }

        requestAnimationFrame(raf);

        // Handle anchor links
        function handleAnchorClick(e: MouseEvent) {
            const target = e.target as HTMLElement;
            const anchor = target.closest('a');

            if (anchor && anchor.getAttribute('href')?.startsWith('#')) {
                e.preventDefault();
                const id = anchor.getAttribute('href')?.substring(1);
                if (id) {
                    const element = document.getElementById(id);
                    if (element) {
                        lenis.scrollTo(element);
                    }
                }
            }
        }

        document.addEventListener('click', handleAnchorClick);

        // Initial Data Loading
        const loadData = async () => {
            try {
                // Preload critical images
                const imageUrls = [
                    '/Logo/s3v.png',
                    '/Logo/s3v.svg',
                    // Add other critical large images if any
                ];

                const imagePromises = imageUrls.map(url => {
                    return new Promise((resolve) => {
                        const img = new Image();
                        img.src = url;
                        img.onload = () => resolve(true);
                        img.onerror = () => resolve(true); // Continue even if image fails
                    });
                });

                // Fetch GitHub Data
                const githubPromise = Promise.all([
                    fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100`).then(r => r.json()),
                    fetch(`https://api.github.com/users/${GITHUB_USERNAME}`).then(r => r.json())
                ])
                    .then(([repos, user]) => {
                        if (Array.isArray(repos)) {
                            const topRepos = repos
                                .sort((a: any, b: any) => b.stargazers_count - a.stargazers_count)
                                .slice(0, 6);

                            setGithubData({ repos: topRepos, stats: user });
                        }
                    })
                    .catch((err) => console.error("Error fetching GitHub data:", err));

                // Fetch LeetCode Data (non-blocking if slow; updates state whenever ready)
                const leetcodePromise = fetchLeetCodeProfile(LEETCODE_USERNAME)
                    .then((stats) => {
                        if (stats) {
                            setLeetcodeStats(stats);
                        }
                    })
                    .catch((err) => console.error("Error fetching LeetCode data:", err));

                // Wait for minimum animation time + fast data fetches (cap wait at 3.5s so slow APIs don't block UI)
                await Promise.all([
                    ...imagePromises,
                    Promise.race([
                        Promise.all([githubPromise, leetcodePromise]),
                        new Promise(resolve => setTimeout(resolve, 3500))
                    ]),
                    new Promise(resolve => setTimeout(resolve, 2000)) // Min 2s loading
                ]);
            } catch (error) {
                console.error("Error loading data:", error);
            } finally {
                setLoading(false);
            }
        };

        loadData();

        return () => {
            lenis.destroy();
            document.removeEventListener('click', handleAnchorClick);
        };
    }, []);

    if (loading) {
        return <Loader />;
    }

    return (
        <div className="bg-white text-black min-h-screen w-[92%] max-w-[1600px] mx-auto relative animate-fadeIn">
            <Navbar />
            <Hero />
            <Resume />
            <TechStack />
            <Projects />
            <Profiles githubData={githubData} leetcodeStats={leetcodeStats} />
            <Contact />
            <SocialStrip />
            <Footer />
        </div>
    );
}

export default App;

