import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Editor from "@monaco-editor/react";

function SubmissionDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [submission, setSubmission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedComplexity, setSelectedComplexity] = useState("");
    const [checkingComplexity, setCheckingComplexity] = useState(false);
    const [complexityResult, setComplexityResult] = useState(null);

    useEffect(() => {
        fetchSubmission();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const fetchSubmission = async () => {
        try {
            const response = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/submissions/${id}`,
                {
                    headers: {
                        Authorization:
                            `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            setSubmission(response.data);
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    const complexities = [
        "O(1)",
        "O(log n)",
        "O(n)",
        "O(n log n)",
        "O(n²)",
        "O(n³)",
        "O(2ⁿ)",
        "O(n!)"
    ];

    const checkComplexity = async () => {
        if (!selectedComplexity) {
            alert("Please select a time complexity.");
            return;
        }

        try {
            setCheckingComplexity(true);

            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/complexity/check`,
                {
                    submissionId: submission.id,
                    predictedTimeComplexity: selectedComplexity
                },
                {
                    headers: {
                        Authorization:
                            `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            setComplexityResult(response.data);
        } catch (error) {
            console.log(error);
        } finally {
            setCheckingComplexity(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#050816] text-white text-3xl">
                Loading Submission...
            </div>
        );
    }

    if (!submission) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#050816] text-white text-3xl">
                Submission not found
            </div>
        );
    }

    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#050816] via-[#0f172a] to-[#020617] text-white">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:45px_45px]" />
            <div className="absolute top-[-180px] left-[-150px] h-[420px] w-[420px] rounded-full bg-indigo-500/20 blur-[140px]" />
            <div className="absolute bottom-[-180px] right-[-150px] h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[140px]" />

            <div className="relative z-10">
                <header className="sticky top-0 z-50 border-b border-white/10 bg-white/5 backdrop-blur-xl">
                    <div className="max-w-7xl mx-auto px-8 py-5 flex justify-between items-center">
                        <button
                            onClick={() => navigate("/submissions")}
                            className="px-6 py-3 rounded-xl border border-white/10 bg-white/5 hover:border-indigo-500/40"
                        >
                            ← Back
                        </button>
                    </div>
                </header>

                <div className="max-w-6xl mx-auto px-8 py-10">
                    <h1 className="text-5xl font-black">
                        Submission Details
                    </h1>

                    <p className="text-zinc-400 mt-3">
                        {submission.problem?.title}
                    </p>

                    <div className="grid md:grid-cols-3 gap-6 my-8">
                        <div className="rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 p-6">
                            <p className="text-zinc-400">
                                Language
                            </p>

                            <h3 className="text-3xl font-bold mt-3">
                                {submission.language}
                            </h3>
                        </div>

                        <div className="rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 p-6">
                            <p className="text-zinc-400">
                                Verdict
                            </p>

                            <h3
                                className={`text-3xl font-bold mt-3 ${
                                    submission.verdict === "ACCEPTED"
                                        ? "text-emerald-400"
                                        : submission.verdict === "TLE"
                                        ? "text-yellow-400"
                                        : "text-red-400"
                                }`}
                            >
                                {submission.verdict}
                            </h3>
                        </div>

                        <div className="rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 p-6">
                            <p className="text-zinc-400">
                                Submitted
                            </p>

                            <h3 className="text-xl font-bold mt-3">
                                {new Date(submission.submittedAt).toLocaleString()}
                            </h3>
                        </div>
                    </div>

                    <div className="rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden">
                        <div className="px-6 py-4 border-b border-white/10 flex justify-between">
                            <h2 className="text-xl font-bold">
                                Submitted Code
                            </h2>

                            <span className="text-zinc-400">
                                {submission.language}
                            </span>
                        </div>

                        <Editor
                            height="600px"
                            theme="vs-dark"
                            language={
                                submission.language === "JAVA"
                                    ? "java"
                                    : "cpp"
                            }
                            value={submission.code}
                            options={{
                                readOnly: true,
                                minimap: {
                                    enabled: false
                                },
                                fontSize: 16,
                                scrollBeyondLastLine: false
                            }}
                        />
                    </div>

                    {submission.verdict === "ACCEPTED" && (
                        <div className="mt-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl p-8">
                            <h2 className="text-3xl font-bold">
                                🧠 Complexity Challenge
                            </h2>

                            <p className="text-zinc-400 mt-2">
                                Predict the time complexity of your accepted solution.
                            </p>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                                {complexities.map((complexity) => (
                                    <button
                                        key={complexity}
                                        onClick={() => setSelectedComplexity(complexity)}
                                        className={`rounded-xl py-4 font-semibold transition ${
                                            selectedComplexity === complexity
                                                ? "bg-indigo-500 text-white"
                                                : "bg-zinc-900 hover:bg-zinc-800"
                                        }`}
                                    >
                                        {complexity}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={checkComplexity}
                                disabled={checkingComplexity}
                                className="mt-8 px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 font-bold hover:scale-105 transition disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {checkingComplexity ? "Checking..." : "Check"}
                            </button>

                            {complexityResult && (
                                <div className="mt-8 rounded-2xl bg-zinc-900 p-6 border border-zinc-800">
                                    <h3
                                        className={`text-2xl font-bold ${
                                            complexityResult.correct
                                                ? "text-emerald-400"
                                                : "text-red-400"
                                        }`}
                                    >
                                        {complexityResult.correct
                                            ? "✅ Correct"
                                            : "❌ Incorrect"}
                                    </h3>

                                    <p className="mt-5">
                                        <b>Your Answer:</b>{" "}
                                        {complexityResult.predictedTimeComplexity}
                                    </p>

                                    <p className="mt-2">
                                        <b>Correct Complexity:</b>{" "}
                                        {complexityResult.actualTimeComplexity}
                                    </p>

                                    <p className="mt-5 text-zinc-300 leading-8">
                                        {complexityResult.reason}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default SubmissionDetails;
