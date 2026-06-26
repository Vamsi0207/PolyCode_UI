import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

function Problems() {
    const [problems, setProblems] = useState([]);
    const [loading, setLoading] = useState(true);

    const [difficulty, setDifficulty] = useState("");
    const [topic, setTopic] = useState("");
    const [search, setSearch] = useState("");

    const [remainingAttempts, setRemainingAttempts] = useState(
        Number(localStorage.getItem("remainingAttempts") || 3)
    );

    const navigate = useNavigate();
    const location = useLocation();

    // =========================
    // FETCH PROBLEMS
    // =========================

    const fetchFilteredProblems = async () => {
        try {
            const response = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/problems/filter`,
                {
                    params: {
                        difficulty: difficulty || undefined,
                        topic: topic || undefined,
                    },
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                }
            );

            setProblems(response.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // FETCH AI ATTEMPTS
    // =========================

    const fetchAttempts = async () => {
        try {
            const response = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/ai/attempts`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                }
            );

            setRemainingAttempts(response.data.remainingAttempts);

            localStorage.setItem(
                "remainingAttempts",
                response.data.remainingAttempts
            );
        } catch (error) {
            console.log("Failed to fetch attempts");
            console.log(error);
        }
    };

    // =========================
    // EFFECTS
    // =========================

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        fetchFilteredProblems();
    }, []);

    useEffect(() => {
        fetchAttempts();
    }, [location.pathname]);

    useEffect(() => {
        fetchFilteredProblems();
    }, [difficulty, topic]);

    // =========================
    // LOGOUT
    // =========================

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");

        navigate("/login");
    };

    // =========================
    // FILTER LOGIC
    // =========================

    const filteredProblems = problems.filter((problem) => {
        const searchText = search.toLowerCase().trim();

        if (!searchText) return true;

        return (
            problem.title?.toLowerCase().includes(searchText) ||
            problem.description?.toLowerCase().includes(searchText) ||
            problem.difficulty?.toLowerCase().includes(searchText) ||
            problem.topic?.toLowerCase().includes(searchText)
        );
    });

    // =========================
    // LOADING
    // =========================

    if (loading) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center text-3xl">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
                    <p>Loading Problem Library...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#050816] via-[#0f172a] to-[#020617] text-white">
            {/* Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:45px_45px]" />

            {/* Glow */}
            <div className="absolute top-[-180px] left-[-150px] h-[420px] w-[420px] rounded-full bg-indigo-500/20 blur-[140px]" />
            <div className="absolute bottom-[-180px] right-[-150px] h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[140px]" />

            <div className="relative z-10">
                {/* NAVBAR */}
                <div className="sticky top-0 z-50 flex items-center justify-between px-8 py-5 border-b border-white/10 bg-white/5 backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/30">
    <span className="text-lg font-bold text-white">
        {"</>"}
    </span>
</div>
                        <div>
                            <h1 className="text-2xl font-black">PolyCode</h1>
                            <p className="text-xs text-zinc-400">AI Coding Platform</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate("/submissions")}
                            className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 backdrop-blur transition hover:border-indigo-400 hover:bg-indigo-500"
                        >
                            Submissions
                        </button>

                        <button
                            onClick={() => navigate("/generate-problem")}
                            className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 backdrop-blur transition hover:border-indigo-400 hover:bg-indigo-500"
                        >
                            AI Generate
                        </button>

                        <button
                            onClick={() => navigate("/dashboard")}
                            className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 backdrop-blur transition hover:border-indigo-400 hover:bg-indigo-500"
                        >
                            Dashboard
                        </button>

                        <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-5 py-2 text-center">
                            <p className="text-xs text-cyan-300">⚡ AI Credits</p>
                            <p className="text-lg font-bold">{remainingAttempts}/3</p>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 backdrop-blur transition hover:border-indigo-400 hover:bg-indigo-500"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                {/* CONTENT */}
                <div className="max-w-7xl mx-auto px-6 py-10">
                    
                    <div className="mb-10">
                        <h2 className="text-5xl font-black">Problem Library</h2>
                        <p className="mt-2 text-zinc-400">
                            Choose a problem and start coding.
                        </p>
                        <p className="mt-2 text-zinc-400">
                            Showing {filteredProblems.length} problem{filteredProblems.length !== 1 ? "s" : ""}
                        </p>
                    </div>

                    {/* FILTERS */}
                    <div className="mb-10 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                        <div className="flex flex-col gap-4 md:flex-row">
                            <input
                                type="text"
                                placeholder="🔍 Search Problems..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Escape") {
                                        setSearch("");
                                    }
                                }}
                                className="w-full rounded-xl border border-zinc-700 bg-zinc-900/70 px-5 py-3 text-white placeholder:text-zinc-500 outline-none transition-all duration-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20"
                            />

                            <select
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value)}
                                className="rounded-xl border border-zinc-700 bg-zinc-900/70 px-4 py-3 text-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20"
                            >
                                <option value="">All Difficulties</option>
                                <option value="EASY">EASY</option>
                                <option value="MEDIUM">MEDIUM</option>
                                <option value="HARD">HARD</option>
                            </select>

                            <select
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                className="rounded-xl border border-zinc-700 bg-zinc-900/70 px-4 py-3 text-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20"
                            >
                                <option value="">All Topics</option>
                                <option value="ARRAY">ARRAY</option>
                                <option value="STRING">STRING</option>
                                <option value="LINKED_LIST">LINKED LIST</option>
                                <option value="TREE">TREE</option>
                                <option value="GRAPH">GRAPH</option>
                                <option value="DP">DP</option>
                            </select>
                        </div>
                    </div>

                    {/* EMPTY */}
                    {filteredProblems.length === 0 && (
                        <div className="rounded-2xl border border-zinc-700 bg-white/5 p-10 text-center">
                            <p className="text-xl">📭 No problems match your filters.</p>
                            <p className="mt-2 text-zinc-400">
                                Try changing the selected difficulty or topic.
                            </p>
                        </div>
                    )}

                    {/* LIST */}
                    <div className="space-y-5">
                        {filteredProblems.map((problem) => (
                            <Link key={problem.id} to={`/problems/${problem.id}`}>
                                <motion.div
                                    whileHover={{ y: -5, scale: 1.01 }}
                                    transition={{ duration: 0.2 }}
                                    className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all duration-300 hover:border-indigo-400 hover:shadow-[0_0_35px_rgba(99,102,241,0.3)] cursor-pointer"
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-2xl font-bold">
                                                {problem.title}
                                            </h3>
                                            <p className="text-gray-400 mt-3 max-w-4xl">
                                                {problem.description}
                                            </p>
                                        </div>

                                        <div className="flex flex-col items-end gap-3 shrink-0">
                                            <span
                                                className={`px-4 py-2 rounded-lg text-sm font-semibold text-white ${
                                                    problem.difficulty === "EASY"
                                                        ? "bg-emerald-500"
                                                        : problem.difficulty === "MEDIUM"
                                                        ? "bg-amber-500"
                                                        : "bg-rose-500"
                                                }`}
                                            >
                                                {problem.difficulty}
                                            </span>
                                            
                                            <span className="text-indigo-400 font-semibold">
                                                Solve →
                                            </span>
                                        </div>
                                    </div>
                                </motion.div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Problems;