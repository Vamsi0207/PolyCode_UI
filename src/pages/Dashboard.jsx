import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Dashboard() {

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    useEffect(() => {

        const fetchDashboard = async () => {

            try {

                const response =
                    await axios.get(
                `${import.meta.env.VITE_API_URL}/api/dashboard`,
                        {
                            headers: {
                                Authorization:
                                    `Bearer ${localStorage.getItem("token")}`
                            }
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
            <div className="min-h-screen bg-black flex items-center justify-center text-white text-2xl">
                Loading Dashboard...
            </div>
        );
    }

    return (

        <div className="min-h-screen bg-black text-white p-8">

            <div className="max-w-6xl mx-auto">

                {/* HEADER */}

                <div className="flex justify-between items-center mb-8">

                    <h1 className="text-4xl font-bold">
                        Dashboard
                    </h1>

                    <button
                        onClick={() =>
                            navigate("/problems")
                        }
                        className="
                            bg-blue-600
                            hover:bg-blue-700
                            px-5
                            py-2
                            rounded-lg
                            font-medium
                        "
                    >
                        ← Home
                    </button>

                </div>

                {/* WELCOME BANNER */}

                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 rounded-2xl mb-8">

                    <h1 className="text-4xl font-bold">
                        Welcome Back,
                        {" "}
                        {dashboard.username}
                        👋
                    </h1>

                    <p className="mt-3 text-lg text-gray-200">
                        Keep solving problems and improve your coding skills.
                    </p>

                </div>

                {/* PROFILE + AI */}

                <div className="grid md:grid-cols-2 gap-6 mb-8">

                    <div className="bg-zinc-900 rounded-xl p-6">

                        <h2 className="text-2xl font-bold mb-4">
                            Profile
                        </h2>

                        <div className="space-y-3">

                            <p>
                                <span className="font-semibold">
                                    Username:
                                </span>
                                {" "}
                                {dashboard.username}
                            </p>

                            <p>
                                <span className="font-semibold">
                                    Email:
                                </span>
                                {" "}
                                {dashboard.email}
                            </p>

                        </div>

                    </div>

                    <div className="bg-zinc-900 rounded-xl p-6">

                        <h2 className="text-2xl font-bold mb-4">
                            AI Usage
                        </h2>

                        <div className="flex items-center justify-between">

                            <div>

                                <p className="text-gray-400">
                                    AI Problems Generated
                                </p>

                                <h1 className="text-5xl font-bold text-purple-500 mt-2">
                                    {dashboard.aiProblemsGenerated}
                                </h1>

                            </div>

                            <div className="text-6xl">
                                🤖
                            </div>

                        </div>

                    </div>

                </div>

                {/* STATS */}

                <div className="grid md:grid-cols-4 gap-6 mb-8">

                    <div className="bg-zinc-900 p-6 rounded-xl text-center">

                        <p className="text-gray-400">
                            Total Solved
                        </p>

                        <h2 className="text-5xl font-bold text-green-500 mt-3">
                            {dashboard.problemsSolved}
                        </h2>

                    </div>

                    <div className="bg-zinc-900 p-6 rounded-xl text-center">

                        <p className="text-gray-400">
                            Easy
                        </p>

                        <h2 className="text-5xl font-bold text-green-400 mt-3">
                            {dashboard.easySolved}
                        </h2>

                    </div>

                    <div className="bg-zinc-900 p-6 rounded-xl text-center">

                        <p className="text-gray-400">
                            Medium
                        </p>

                        <h2 className="text-5xl font-bold text-yellow-400 mt-3">
                            {dashboard.mediumSolved}
                        </h2>

                    </div>

                    <div className="bg-zinc-900 p-6 rounded-xl text-center">

                        <p className="text-gray-400">
                            Hard
                        </p>

                        <h2 className="text-5xl font-bold text-red-500 mt-3">
                            {dashboard.hardSolved}
                        </h2>

                    </div>

                </div>

                {/* PROGRESS */}

                <div className="bg-zinc-900 rounded-xl p-6 mb-8">

                    <h2 className="text-2xl font-bold mb-6">
                        Difficulty Breakdown
                    </h2>

                    <div className="space-y-6">

                        <div>

                            <div className="flex justify-between">
                                <span>Easy</span>
                                <span>{dashboard.easySolved}</span>
                            </div>

                            <div className="w-full bg-zinc-700 h-3 rounded mt-2">
                                <div
                                    className="bg-green-500 h-3 rounded"
                                    style={{
                                        width: `${Math.min(
                                            dashboard.easySolved * 10,
                                            100
                                        )}%`
                                    }}
                                />
                            </div>

                        </div>

                        <div>

                            <div className="flex justify-between">
                                <span>Medium</span>
                                <span>{dashboard.mediumSolved}</span>
                            </div>

                            <div className="w-full bg-zinc-700 h-3 rounded mt-2">
                                <div
                                    className="bg-yellow-500 h-3 rounded"
                                    style={{
                                        width: `${Math.min(
                                            dashboard.mediumSolved * 10,
                                            100
                                        )}%`
                                    }}
                                />
                            </div>

                        </div>

                        <div>

                            <div className="flex justify-between">
                                <span>Hard</span>
                                <span>{dashboard.hardSolved}</span>
                            </div>

                            <div className="w-full bg-zinc-700 h-3 rounded mt-2">
                                <div
                                    className="bg-red-500 h-3 rounded"
                                    style={{
                                        width: `${Math.min(
                                            dashboard.hardSolved * 10,
                                            100
                                        )}%`
                                    }}
                                />
                            </div>

                        </div>

                    </div>

                </div>

                {/* ACHIEVEMENTS */}

                <div className="bg-zinc-900 rounded-xl p-6">

                    <h2 className="text-2xl font-bold mb-6">
                        Achievements
                    </h2>

                    <div className="flex gap-4 flex-wrap">

                        {dashboard.problemsSolved >= 1 && (
                            <div className="bg-green-600 px-4 py-2 rounded-lg">
                                First Solve 🏆
                            </div>
                        )}

                        {dashboard.problemsSolved >= 10 && (
                            <div className="bg-blue-600 px-4 py-2 rounded-lg">
                                10 Problems Solved 🚀
                            </div>
                        )}

                        {dashboard.problemsSolved >= 25 && (
                            <div className="bg-purple-600 px-4 py-2 rounded-lg">
                                25 Problems Solved ⭐
                            </div>
                        )}

                        {dashboard.problemsSolved >= 50 && (
                            <div className="bg-yellow-600 px-4 py-2 rounded-lg">
                                Coding Master 👑
                            </div>
                        )}

                        {dashboard.aiProblemsGenerated >= 10 && (
                            <div className="bg-pink-600 px-4 py-2 rounded-lg">
                                AI Explorer 🤖
                            </div>
                        )}

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Dashboard;