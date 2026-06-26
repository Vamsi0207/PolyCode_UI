import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

function Dashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await axios.get(
                    `${import.meta.env.VITE_API_URL}/api/dashboard`,
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("token")}`,
                        },
                    }
                );

                setDashboard(response.data);
            } catch (error) {
                console.log(error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center text-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
                    <p className="text-2xl">Loading your Dashboard...</p>
                    <p className="text-zinc-500">Fetching latest statistics...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#050816] via-[#0f172a] to-[#020617] text-white">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:45px_45px]" />
            <div className="absolute top-[-180px] left-[-150px] h-[420px] w-[420px] rounded-full bg-indigo-500/20 blur-[140px]" />
            <div className="absolute bottom-[-180px] right-[-150px] h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[140px]" />

            <div className="relative z-10 max-w-7xl mx-auto px-6 py-10">
                {/* HEADER */}
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-4xl font-bold">Dashboard</h1>
                    <button
                        onClick={() => navigate("/problems")}
                        className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-2.5 backdrop-blur-xl transition-all duration-300 hover:border-indigo-400 hover:bg-indigo-500 hover:-translate-y-1 font-medium"
                    >
                        ← Back to Problems
                    </button>
                </div>

                {/* WELCOME BANNER */}
                <motion.div
                    whileHover={{ y: -6, scale: 1.015 }}
                    transition={{ duration: 0.2 }}
                    className="mb-8 rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8 shadow-[0_20px_60px_rgba(79,70,229,.25)]"
                >
                    <div className="flex items-center gap-5">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-3xl font-bold shadow-lg shadow-indigo-500/30">
                            {dashboard.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black">
                                Welcome Back, {dashboard.username} 👋
                            </h1>
                            <p className="mt-3 text-lg text-zinc-300">
                                Every solved problem brings you one step closer to mastery.
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* PROFILE + AI */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    <motion.div
                        whileHover={{ y: -6, scale: 1.015 }}
                        transition={{ duration: 0.2 }}
                        className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-6"
                    >
                        <h2 className="text-3xl font-bold mb-4">Profile</h2>
                        
                        <div className="flex items-center gap-4 mb-6">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 font-bold text-xl">
                                {dashboard.username.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">
                                    {dashboard.username}
                                </h3>
                                <p className="text-zinc-400 text-sm">
                                    Competitive Programmer
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <p>
                                <span className="font-semibold text-zinc-300">Username:</span>{" "}
                                {dashboard.username}
                            </p>
                            <p>
                                <span className="font-semibold text-zinc-300">Email:</span>{" "}
                                {dashboard.email}
                            </p>
                        </div>
                    </motion.div>

                    <motion.div
                        whileHover={{ y: -6, scale: 1.015 }}
                        transition={{ duration: 0.2 }}
                        className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-6"
                    >
                        <h2 className="text-3xl font-bold mb-4">AI Usage</h2>
                        <div className="flex items-center justify-between mt-6">
                            <div>
                                <p className="text-gray-400">
                                    AI Problems Generated
                                </p>
                                <h1 className="text-5xl font-bold text-purple-500 mt-2">
                                    {dashboard.aiProblemsGenerated}
                                </h1>
                            </div>
                            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-purple-500 to-indigo-500 text-5xl shadow-lg shadow-purple-500/30">
                                ⚡
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* STATS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-6 text-center transition-all duration-300 hover:-translate-y-2 hover:scale-[1.02] hover:border-indigo-400 hover:shadow-[0_0_25px_rgba(99,102,241,.25)]">
                        <p className="text-gray-400">🏆 Total Solved</p>
                        <h2 className="text-6xl font-black bg-gradient-to-r from-green-300 to-emerald-500 bg-clip-text text-transparent mt-3">
                            {dashboard.problemsSolved}
                        </h2>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-6 text-center transition-all duration-300 hover:-translate-y-2 hover:scale-[1.02] hover:border-indigo-400 hover:shadow-[0_0_25px_rgba(99,102,241,.25)]">
                        <p className="text-gray-400">🟢 Easy</p>
                        <h2 className="text-6xl font-black bg-gradient-to-r from-green-300 to-emerald-500 bg-clip-text text-transparent mt-3">
                            {dashboard.easySolved}
                        </h2>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-6 text-center transition-all duration-300 hover:-translate-y-2 hover:scale-[1.02] hover:border-indigo-400 hover:shadow-[0_0_25px_rgba(99,102,241,.25)]">
                        <p className="text-gray-400">🟡 Medium</p>
                        <h2 className="text-6xl font-black bg-gradient-to-r from-yellow-300 to-orange-500 bg-clip-text text-transparent mt-3">
                            {dashboard.mediumSolved}
                        </h2>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-6 text-center transition-all duration-300 hover:-translate-y-2 hover:scale-[1.02] hover:border-indigo-400 hover:shadow-[0_0_25px_rgba(99,102,241,.25)]">
                        <p className="text-gray-400">🔴 Hard</p>
                        <h2 className="text-6xl font-black bg-gradient-to-r from-red-300 to-pink-500 bg-clip-text text-transparent mt-3">
                            {dashboard.hardSolved}
                        </h2>
                    </div>
                </div>

                {/* PROGRESS */}
                <motion.div
                    whileHover={{ y: -6, scale: 1.015 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-6 mb-8"
                >
                    <h2 className="text-3xl font-bold mb-6">
                        Difficulty Breakdown
                    </h2>
                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="font-medium text-zinc-300">Easy</span>
                                <span className="font-bold">{dashboard.easySolved}</span>
                            </div>
                            <div className="w-full bg-zinc-800 h-3 rounded overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{
                                        width: `${Math.min(
                                            dashboard.easySolved * 10,
                                            100
                                        )}%`,
                                    }}
                                    transition={{ duration: 0.8 }}
                                    className="bg-gradient-to-r from-emerald-400 to-green-500 h-3 rounded"
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="font-medium text-zinc-300">Medium</span>
                                <span className="font-bold">{dashboard.mediumSolved}</span>
                            </div>
                            <div className="w-full bg-zinc-800 h-3 rounded overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{
                                        width: `${Math.min(
                                            dashboard.mediumSolved * 10,
                                            100
                                        )}%`,
                                    }}
                                    transition={{ duration: 0.8 }}
                                    className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded"
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="font-medium text-zinc-300">Hard</span>
                                <span className="font-bold">{dashboard.hardSolved}</span>
                            </div>
                            <div className="w-full bg-zinc-800 h-3 rounded overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{
                                        width: `${Math.min(
                                            dashboard.hardSolved * 10,
                                            100
                                        )}%`,
                                    }}
                                    transition={{ duration: 0.8 }}
                                    className="bg-gradient-to-r from-red-400 to-pink-500 h-3 rounded"
                                />
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* ACHIEVEMENTS */}
                <motion.div
                    whileHover={{ y: -6, scale: 1.015 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-6"
                >
                    <h2 className="text-3xl font-bold mb-6">Achievements</h2>
                    
                    {dashboard.problemsSolved === 0 && dashboard.aiProblemsGenerated < 10 ? (
                        <div className="w-full rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center">
                            <div className="text-5xl mb-3">🏆</div>
                            <h3 className="text-xl font-bold text-white">
                                No achievements yet
                            </h3>
                            <p className="text-zinc-400 mt-2">
                                Solve your first problem to unlock achievements.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {dashboard.problemsSolved >= 1 && (
                                <div className="rounded-xl border border-green-500/30 bg-green-500/10 px-5 py-4 text-green-300">
                                    <div className="font-bold text-base text-green-200">🏆 First Solve</div>
                                    <div className="text-sm opacity-80 mt-1">Completed your first problem.</div>
                                </div>
                            )}

                            {dashboard.problemsSolved >= 10 && (
                                <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-5 py-4 text-blue-300">
                                    <div className="font-bold text-base text-blue-200">🚀 10 Problems Solved</div>
                                    <div className="text-sm opacity-80 mt-1">Consistently crushing it.</div>
                                </div>
                            )}

                            {dashboard.problemsSolved >= 25 && (
                                <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-5 py-4 text-purple-300">
                                    <div className="font-bold text-base text-purple-200">⭐ 25 Problems Solved</div>
                                    <div className="text-sm opacity-80 mt-1">On a serious streak.</div>
                                </div>
                            )}

                            {dashboard.problemsSolved >= 50 && (
                                <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-5 py-4 text-yellow-300">
                                    <div className="font-bold text-base text-yellow-200">👑 Coding Master</div>
                                    <div className="text-sm opacity-80 mt-1">Fifty problems down!</div>
                                </div>
                            )}

                            {dashboard.aiProblemsGenerated >= 10 && (
                                <div className="rounded-xl border border-pink-500/30 bg-pink-500/10 px-5 py-4 text-pink-300">
                                    <div className="font-bold text-base text-pink-200">🤖 AI Explorer</div>
                                    <div className="text-sm opacity-80 mt-1">Generated 10 AI problems.</div>
                                </div>
                            )}
                        </div>
                    )}
                </motion.div>

                {/* FOOTER */}
                <div className="mt-12 text-center text-zinc-500 pb-8">
                    Built for Competitive Programmers
                    <p className="text-sm mt-2">Powered by PolyCode AI</p>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;