import { useState, useEffect } from "react";

import axios from "axios";

import { useNavigate } from "react-router-dom";

function GenerateProblem() {

    // =========================
    // STATE
    // =========================

    const [topic, setTopic] =
        useState("ARRAY");

    const [difficulty, setDifficulty] =
        useState("EASY");

    const [loading, setLoading] =
        useState(false);

    const [generatedProblem, setGeneratedProblem] =
        useState(null);

    const [message, setMessage] =
        useState("");

    const [remainingAttempts, setRemainingAttempts] =
        useState(3);

    const navigate = useNavigate();

    // =========================
    // FETCH ATTEMPTS
    // =========================

    useEffect(() => {

        fetchAttempts();

    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchAttempts = async () => {

        try {

            const response =
                await axios.get(
            `${import.meta.env.VITE_API_URL}/api/ai/attempts`,
                    {
                        headers: {
                            Authorization:
                                `Bearer ${localStorage.getItem("token")}`
                        }
                    }
                );

            setRemainingAttempts(
                response.data.remainingAttempts
            );

        }

        catch (error) {

            console.log("Failed to fetch attempts");
            console.log(error);
        }
    };

    // =========================
    // GENERATE PROBLEM
    // =========================

    const handleGenerate = async () => {

        try {

            setLoading(true);

            setMessage("");

            setGeneratedProblem(null);

            const response =
                await axios.post(
                   `${import.meta.env.VITE_API_URL}/api/ai/generate-problem`,
                    {
                        topic,
                        difficulty
                    },
                    {
                        headers: {
                            Authorization:
                                `Bearer ${localStorage.getItem("token")}`
                        }
                    }
                );

            console.log(response.data);

            setGeneratedProblem(response.data);

            // Refresh remaining attempts
            await fetchAttempts();

        }

        catch(error) {

            console.log("FULL ERROR:", error);
            console.log("STATUS:", error.response?.status);
            console.log("DATA:", error.response?.data);

            const status = error.response?.status;

            if(
                status === 429 ||
                status === 403
            ) {

                setMessage(
                    "🚫 Daily AI limit exceeded. Try again tomorrow."
                );

                await fetchAttempts();

                return;
            }

            setMessage(
                "Error in problem generation. Try again later."
            );
        }

        finally {

            setLoading(false);
        }
    };

    // =========================
    // UI
    // =========================

    return (

        <div className="min-h-screen bg-black text-white">

            {/* NAVBAR */}

            <div className="flex items-center justify-between p-6 border-b border-zinc-800">

                <h1 className="text-3xl font-bold">

                    PolyCode AI

                </h1>

                <button
                    onClick={() => navigate("/problems")}
                    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"
                >

                    Problems

                </button>

            </div>

            {/* CONTENT */}

            <div className="max-w-5xl mx-auto p-10">

                <h2 className="text-5xl font-bold mb-6">

                    AI Problem Generator

                </h2>

                {/* ATTEMPTS */}

                <div className="mb-8">

                    <span className="bg-zinc-900 border border-zinc-700 px-4 py-3 rounded-lg text-lg">

                        AI Turns Left: {remainingAttempts}/3

                    </span>

                </div>

                {/* FORM */}

                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">

                    {/* TOPIC */}

                    <div className="mb-6">

                        <label className="block text-lg mb-3">

                            Topic

                        </label>

                        <select
                            value={topic}
                            onChange={(e) =>
                                setTopic(e.target.value)
                            }
                            className="w-full bg-black border border-zinc-700 p-4 rounded-xl outline-none"
                        >

                            <option value="ARRAY">
                                ARRAY
                            </option>

                            <option value="STRING">
                                STRING
                            </option>

                            <option value="LINKED_LIST">
                                LINKED LIST
                            </option>

                            <option value="TREE">
                                TREE
                            </option>

                            <option value="GRAPH">
                                GRAPH
                            </option>

                            <option value="DP">
                                DP
                            </option>

                        </select>

                    </div>

                    {/* DIFFICULTY */}

                    <div className="mb-8">

                        <label className="block text-lg mb-3">

                            Difficulty

                        </label>

                        <select
                            value={difficulty}
                            onChange={(e) =>
                                setDifficulty(e.target.value)
                            }
                            className="w-full bg-black border border-zinc-700 p-4 rounded-xl outline-none"
                        >

                            <option value="EASY">
                                EASY
                            </option>

                            <option value="MEDIUM">
                                MEDIUM
                            </option>

                            <option value="HARD">
                                HARD
                            </option>

                        </select>

                    </div>

                    {/* BUTTON */}

                    <button
                        onClick={handleGenerate}
                        disabled={
                            loading ||
                            remainingAttempts <= 0
                        }
                        className={`w-full p-4 rounded-xl text-lg font-bold transition

                            ${
                                remainingAttempts <= 0
                                    ? "bg-gray-700 cursor-not-allowed"
                                    : "bg-green-600 hover:bg-green-700"
                            }
                        `}
                    >

                        {
                            loading
                                ? "Generating..."
                                : remainingAttempts <= 0
                                    ? "No AI Attempts Left Today"
                                    : "Generate Problem"
                        }

                    </button>

                </div>

                {/* MESSAGE */}

                {
                    message && (

                        <div className="mt-6 text-center text-lg text-red-400 font-semibold">

                            {message}

                        </div>
                    )
                }

                {/* GENERATED PROBLEM */}

                {
                    generatedProblem && (

                        <div className="mt-10 bg-zinc-900 border border-zinc-800 rounded-2xl p-8">

                            <h2 className="text-4xl font-bold">

                                {generatedProblem.title}

                            </h2>

                            {/* DIFFICULTY */}

                            <div className="mt-5">

                                <span
                                    className={`
                                        px-4 py-2 rounded-lg text-sm font-bold

                                        ${
                                            generatedProblem.difficulty === "EASY"
                                                ? "bg-green-600"
                                                : generatedProblem.difficulty === "MEDIUM"
                                                ? "bg-yellow-600"
                                                : "bg-red-600"
                                        }
                                    `}
                                >

                                    {generatedProblem.difficulty}

                                </span>

                            </div>

                            {/* DESCRIPTION */}

                            <div className="mt-10">

                                <h3 className="text-2xl font-bold mb-4">

                                    Description

                                </h3>

                                <p className="text-gray-300 leading-8">

                                    {generatedProblem.description}

                                </p>

                            </div>

                            {/* CONSTRAINTS */}

                            <div className="mt-10">

                                <h3 className="text-2xl font-bold mb-4">

                                    Constraints

                                </h3>

                                <pre className="bg-black p-5 rounded-xl text-gray-300 whitespace-pre-wrap">

                                    {generatedProblem.constraints}

                                </pre>

                            </div>

                            {/* EXAMPLES */}

                            <div className="mt-10">

                                <h3 className="text-2xl font-bold mb-4">

                                    Examples

                                </h3>

                                <pre className="bg-black p-5 rounded-xl text-gray-300 whitespace-pre-wrap">

                                    {generatedProblem.examples}

                                </pre>

                            </div>

                        </div>
                    )
                }

            </div>

        </div>
    );
}

export default GenerateProblem;