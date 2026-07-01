import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

function GenerateProblem() {
    // =========================
    // STATE
    // =========================

    const [topic, setTopic] = useState("ARRAY");
    const [difficulty, setDifficulty] = useState("EASY");
    const [loading, setLoading] = useState(false);
    const [generatedProblem, setGeneratedProblem] = useState(null);
    const [message, setMessage] = useState("");
    const [remainingAttempts, setRemainingAttempts] = useState(3);
    const [copied, setCopied] = useState(false);

    const navigate = useNavigate();

    // 1. ADDED TOPICS ARRAY & LABELS JUST BELOW useNavigate()
    const topics = [
        "ARRAY",
        "STRING",
        "HASHING",
        "TWO_POINTERS",
        "SLIDING_WINDOW",
        "BINARY_SEARCH",
        "SORTING",
        "STACK",
        "QUEUE",
        "HEAP",
        "GREEDY",
        "PREFIX_SUM",
        "GRAPH",
        "DFS",
        "BFS",
        "DP",
        "BACKTRACKING",
        "BIT_MANIPULATION",
        "MATH"
    ];

    const topicLabels = {
        ARRAY: "Array",
        STRING: "String",
        HASHING: "Hashing",
        TWO_POINTERS: "Two Pointers",
        SLIDING_WINDOW: "Sliding Window",
        BINARY_SEARCH: "Binary Search",
        SORTING: "Sorting",
        STACK: "Stack",
        QUEUE: "Queue",
        HEAP: "Heap",
        GREEDY: "Greedy",
        PREFIX_SUM: "Prefix Sum",
        GRAPH: "Graph",
        DFS: "DFS",
        BFS: "BFS",
        DP: "Dynamic Programming",
        BACKTRACKING: "Backtracking",
        BIT_MANIPULATION: "Bit Manipulation",
        MATH: "Math"
    };

    // =========================
    // FETCH ATTEMPTS
    // =========================

    useEffect(() => {
        fetchAttempts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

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
        } catch (error) {
            console.log("Failed to fetch attempts", error);
        }
    };

    // =========================
    // COPY TO CLIPBOARD
    // =========================
    
    const handleCopy = () => {
        if (!generatedProblem) return;
        const textToCopy =
`${generatedProblem.title}

Description:
${generatedProblem.description}

Constraints:
${generatedProblem.constraints}`;
        navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // =========================
    // GENERATE PROBLEM
    // =========================

    const handleGenerate = async () => {
        try {
            setLoading(true);
            setMessage("");
            setGeneratedProblem(null);

            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/ai/generate-problem`,
                {
                    topic,
                    difficulty,
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                }
            );

            console.log("Generated Problem:", response.data);

            setGeneratedProblem(response.data);
            await fetchAttempts();
        } catch (error) {
            console.log("FULL ERROR:", error);
            
            const status = error.response?.status;
            if (status === 429 || status === 403) {
                setMessage("🚫 Daily AI limit exceeded. Try again tomorrow.");
                await fetchAttempts();
                return;
            }

            setMessage("Error in problem generation. Try again later.");
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // UI
    // =========================

    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#050816] via-[#0f172a] to-[#020617] text-white">
            
            {/* BACKGROUND ELEMENTS */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:45px_45px]" />
            <div className="absolute top-[-180px] left-[-150px] h-[420px] w-[420px] rounded-full bg-indigo-500/20 blur-[150px]" />
            <div className="absolute bottom-[-180px] right-[-150px] h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[150px]" />

            <div className="relative z-10">
                
                {/* RESPONSIVE NAVBAR */}
                <div className="sticky top-0 z-50 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between px-6 py-5 border-b border-white/10 bg-white/5 backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 font-bold">
                            {"</>"}
                        </div>
                        <div>
                            <h1 className="text-2xl font-black">PolyCode</h1>
                            <p className="text-xs text-zinc-400">AI Coding Platform</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 lg:gap-4">
                        <button
                            onClick={() => navigate("/problems")}
                            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 backdrop-blur transition hover:border-indigo-400 hover:bg-indigo-500"
                        >
                            Problems
                        </button>
                        <button
                            onClick={() => navigate("/submissions")}
                            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 backdrop-blur transition hover:border-indigo-400 hover:bg-indigo-500"
                        >
                            Submissions
                        </button>
                        <button
                            onClick={() => navigate("/generate-problem")}
                            className="rounded-xl border border-indigo-400 bg-indigo-500 px-4 py-2.5 backdrop-blur transition text-white font-medium shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                        >
                            AI Generate
                        </button>
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 backdrop-blur transition hover:border-indigo-400 hover:bg-indigo-500"
                        >
                            Dashboard
                        </button>
                        <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-center">
                            <p className="text-xs text-cyan-300">⚡ AI Credits</p>
                            <p className="text-sm font-bold">{remainingAttempts}/3</p>
                        </div>
                        <button
                            onClick={() => {
                                localStorage.removeItem("token");
                                navigate("/login");
                            }}
                            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 backdrop-blur transition hover:border-red-400 hover:bg-red-500"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                {/* CONTENT */}
                <div className="max-w-5xl mx-auto p-6 sm:p-10">
                    <span className="inline-flex rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1 text-sm text-indigo-300 mb-4">
                        ✨ AI Powered
                    </span>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black">AI Problem Generator</h1>
                    <p className="mt-3 text-zinc-400 text-lg">
                        Generate unique interview-quality problems powered by AI.
                    </p>

                    {/* ATTEMPTS CARD & ANIMATED PROGRESS */}
                    <div className="mt-8 mb-8">
                        <div className="inline-flex items-center gap-4 rounded-2xl border border-cyan-500/20 bg-cyan-500/10 px-6 py-4">
                            <span className="text-3xl">⚡</span>
                            <div>
                                <p className="text-sm text-cyan-300">Daily AI Credits</p>
                                <p className="text-xl font-bold">
                                    {remainingAttempts}/3 Remaining
                                </p>
                            </div>
                        </div>
                        <div className="mt-4 h-2 w-64 rounded-full bg-zinc-800 overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{
                                    width: `${(remainingAttempts / 3) * 100}%`,
                                }}
                                transition={{ duration: 0.8 }}
                                className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500"
                            />
                        </div>
                    </div>

                    {/* FORM */}
                    <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl shadow-[0_0_40px_rgba(99,102,241,.2)] p-6 sm:p-8">
                        
                        {/* 2 & 3 & 5. REMOVED SELECT, REPLACED WITH CHIPS AND NEW HEADING */}
                        <div className="mb-8">
                            <div className="mb-3">
                                <h3 className="text-lg font-semibold text-white">
                                    Choose a Topic
                                </h3>
                                <p className="text-sm text-gray-400 mt-1">
                                    Select the topic for your AI-generated coding problem.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {topics.map((item) => (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => setTopic(item)}
                                        className={`
                                            rounded-full
                                            px-5
                                            py-2.5
                                            text-sm
                                            font-medium
                                            border
                                            transition-all
                                            duration-300

                                            ${
                                                topic === item
                                                    ? "border-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/30"
                                                    : "border-white/10 bg-white/5 text-gray-300 hover:border-indigo-400 hover:text-white"
                                            }
                                        `}
                                    >
                                        {topicLabels[item]}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* DIFFICULTY */}
                        <div className="mb-8">
                            <label className="block text-lg mb-3">🎯 Difficulty</label>
                            <select
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value)}
                                className="w-full bg-black/50 border border-zinc-700 p-4 rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-400 transition-all text-white appearance-none"
                            >
                                <option value="EASY">EASY</option>
                                <option value="MEDIUM">MEDIUM</option>
                                <option value="HARD">HARD</option>
                            </select>
                        </div>

                        {/* BUTTON */}
                        <button
                            onClick={handleGenerate}
                            disabled={loading || remainingAttempts <= 0}
                            className={`w-full rounded-xl py-4 font-bold transition-all text-lg
                                ${
                                    remainingAttempts <= 0 || loading
                                        ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700"
                                        : "bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 hover:scale-[1.02] hover:shadow-[0_0_35px_rgba(99,102,241,.5)] text-white"
                                }
                            `}
                        >
                            {loading ? (
                                <div className="flex justify-center items-center gap-3">
                                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                    Generating... AI is thinking...
                                </div>
                            ) : remainingAttempts <= 0 ? (
                                "No AI Attempts Left Today"
                            ) : (
                                "✨ Generate AI Problem"
                            )}
                        </button>
                    </div>

                    {/* MESSAGE */}
                    {message && (
                        <div className="mt-6 text-center text-lg text-rose-400 font-semibold">
                            {message}
                        </div>
                    )}

                    {/* DYNAMIC CONTENT AREA */}
                    <div className="mt-10">
                        {loading ? (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="rounded-3xl border border-indigo-500/30 bg-indigo-500/5 backdrop-blur-xl p-12 text-center"
                            >
                                <div className="h-12 w-12 mx-auto mb-4 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
                                <h3 className="text-2xl font-bold text-indigo-300">Forging your challenge...</h3>
                                <p className="text-zinc-400 mt-2">Our AI is crafting a unique problem just for you.</p>
                            </motion.div>

                        ) : generatedProblem ? (
                            <motion.div
                                initial={{ opacity: 0, y: 25 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-10 shadow-[0_0_40px_rgba(99,102,241,.15)]"
                            >
                                {/* TITLE & COPY BUTTON */}
                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                                    <div>
                                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black">
                                            {generatedProblem.title}
                                        </h2>
                                        
                                        {/* BADGES */}
                                        <div className="mt-5 flex gap-3 items-center flex-wrap">
                                            <span
                                                className={`px-4 py-2 rounded-full text-sm font-bold text-white
                                                    ${
                                                        generatedProblem.difficulty === "EASY"
                                                            ? "bg-emerald-600"
                                                            : generatedProblem.difficulty === "MEDIUM"
                                                                ? "bg-amber-600"
                                                                : "bg-rose-600"
                                                    }
                                                `}
                                            >
                                                {generatedProblem.difficulty === "EASY" && "🟢 EASY"}
                                                {generatedProblem.difficulty === "MEDIUM" && "🟡 MEDIUM"}
                                                {generatedProblem.difficulty === "HARD" && "🔴 HARD"}
                                            </span>
                                            
                                            {/* 4. UPDATED GENERATED PROBLEM BADGE */}
                                            <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-sm text-indigo-300">
                                                {topicLabels[generatedProblem.topic || topic]}
                                            </span>
                                        </div>
                                    </div>

                                    {/* COPY BUTTON */}
                                    <button
                                        onClick={handleCopy}
                                        className="shrink-0 rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 font-medium hover:bg-white/10 hover:border-white/20 transition-all text-zinc-300 flex items-center gap-2"
                                    >
                                        {copied ? "✓ Copied" : "📋 Copy"}
                                    </button>
                                </div>

                                {/* DESCRIPTION */}
                                <div className="mt-10">
                                    <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
                                        📖 Description
                                    </h3>
                                    <div className="rounded-2xl border border-transparent bg-zinc-900/70 p-6 transition-all duration-300 hover:border-indigo-400">
                                        <p className="text-gray-300 leading-8 whitespace-pre-wrap">
                                            {generatedProblem.description}
                                        </p>
                                    </div>
                                </div>

                                {/* CONSTRAINTS */}
                                <div className="mt-10">
                                    <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
                                        📏 Constraints
                                    </h3>
                                    <div className="rounded-2xl border border-transparent bg-zinc-900/70 p-6 overflow-auto transition-all duration-300 hover:border-indigo-400">
                                        <pre className="text-gray-300 whitespace-pre-wrap font-mono text-sm sm:text-base">
                                            {generatedProblem.constraints}
                                        </pre>
                                    </div>
                                </div>

                                {/* SOLVE CARD */}
                                <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
                                    <div>
                                        <h3 className="text-2xl font-bold">Ready to solve?</h3>
                                        <p className="text-zinc-400 mt-1">Start solving this AI-generated problem.</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            console.log("Navigating to:", generatedProblem);
                                            navigate(`/problems/${generatedProblem.id}`);
                                        }}
                                        className="shrink-0 flex items-center gap-3 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 px-10 py-4 text-lg font-bold transition-all hover:scale-[1.02] hover:shadow-[0_0_35px_rgba(99,102,241,.5)]"
                                    >
                                        🚀 Start Solving
                                        <span className="text-xl">→</span>
                                    </button>
                                </div>
                            </motion.div>

                        ) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-12 text-center"
                            >
                                <div className="text-6xl mb-4">✨</div>
                                <h3 className="text-2xl font-bold text-white">Generate a unique coding challenge</h3>
                                <p className="text-zinc-400 mt-2 text-lg">Choose a topic and difficulty.</p>
                                <p className="text-zinc-400 text-lg">Press <strong>Generate AI Problem</strong> to begin.</p>
                            </motion.div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}

export default GenerateProblem;