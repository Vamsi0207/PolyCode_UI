import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Editor from "@monaco-editor/react";

const JAVA_TEMPLATE = `import java.util.*;

public class Main {
    public static void main(String[] args) {

    }
}`;

const CPP_TEMPLATE = `#include <iostream>

using namespace std;

int main() {

    return 0;
}`;

function ProblemDetails() {
    // =========================
    // ROUTER
    // =========================
    const { id } = useParams();
    const navigate = useNavigate();

    // =========================
    // STATE
    // =========================
    const [problem, setProblem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [code, setCode] = useState(JAVA_TEMPLATE);
    const [language, setLanguage] = useState("JAVA");
    const [result, setResult] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [runResult, setRunResult] = useState("");
    const [review, setReview] = useState("");
    const [reviewing, setReviewing] = useState(false);
    const [submissionId, setSubmissionId] = useState(null);
    const [running, setRunning] = useState(false);
    const [error, setError] = useState("");
    const [outputHeight, setOutputHeight] = useState(250);
    const [activeConsole, setActiveConsole] = useState("run");
    const [reviewUsed, setReviewUsed] = useState(false);

    // =========================
    // HANDLERS
    // =========================
    const handleLanguageChange = (e) => {
        const selectedLanguage = e.target.value;
        setLanguage(selectedLanguage);
        setReview("");
        setSubmissionId(null);
        setResult("");
        setReviewUsed(false);

        if (selectedLanguage === "JAVA") {
            setCode(JAVA_TEMPLATE);
        } else {
            setCode(CPP_TEMPLATE);
        }
    };

    // =========================
    // AUTH CHECK
    // =========================
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }
        fetchProblem();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // =========================
    // FETCH PROBLEM
    // =========================
    const fetchProblem = async () => {
        try {
            setError("");
            const response = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/problems/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );
            setProblem(response.data);
        } catch (error) {
            console.log(error);
            setError(
                error.response?.data || "Failed to load problem"
            );
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // SUBMIT CODE
    // =========================
    const handleSubmit = async () => {
        try {
            setSubmitting(true);
            setResult("");
            setReview("");
            setSubmissionId(null);
            setReviewUsed(false);

            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/submissions`,
                {
                    userId: Number(localStorage.getItem("userId")),
                    problemId: Number(id),
                    language: language,
                    code: code
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            if (typeof response.data === "string") {
                setResult(response.data);
                setActiveConsole("submit");
            } else {
                setSubmissionId(response.data.submissionId);
                setResult(response.data.verdict);
                setActiveConsole("submit");
            }
        } catch (error) {
            console.log("Submission Error:", error.response?.data);
            setResult(
                error.response?.data || error.message || "Submission Failed"
            );
        } finally {
            setSubmitting(false);
        }
    };

    // =========================
    // RUN CODE
    // =========================
    const handleRunCode = async () => {
        try {
            setRunning(true);
            setRunResult("");

            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/run`,
                {
                    problemId: Number(id),
                    code: code,
                    language: language
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            setRunResult(response.data);
            setActiveConsole("run");
        } catch (error) {
            console.log("Run Error:", error.response?.data);
            setRunResult(
                error.response?.data || error.message || "Run Failed"
            );
        } finally {
            setRunning(false);
        }
    };

    // =========================
    // AI REVIEW
    // =========================
    const handleReview = async () => {
        if (!submissionId) {
            return;
        }
        try {
            setReviewing(true);
            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/review/${submissionId}`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );
            setReview(response.data.review);
            setReviewUsed(true);
            setActiveConsole("review");
        } catch (error) {
            console.log(error);
            setReview(
                error.response?.data || "Failed to generate review."
            );
        } finally {
            setReviewing(false);
        }
    };

    // =========================
    // FORMATTERS & HELPERS
    // =========================
    const getStatusColor = (text) => {
        if (!text) {
            return "text-gray-300";
        }
        const lower = text.toLowerCase();
        if (
            lower.includes("wrong answer") ||
            lower.includes("fail") ||
            lower.includes("error") ||
            lower.includes("exceeded")
        ) {
            return "text-red-400";
        }
        if (
            lower.includes("accepted") ||
            lower.includes("correct") ||
            lower.includes("pass")
        ) {
            return "text-green-400";
        }
        return "text-gray-300";
    };

    const decodeText = (text) => {
        if (!text) return "";
        return text
            .replace(/\\u003c/g, "<")
            .replace(/\\u003e/g, ">")
            .replace(/\\u2264/g, "≤")
            .replace(/\\u2265/g, "≥")
            .replace(/\\n/g, "\n")
            .replace(/•/g, "\n• ")
            .replace(/\. /g, ".\n\n");
    };

    const startResize = (e) => {
        e.preventDefault();
        const startY = e.clientY;
        const startHeight = outputHeight;

        const onMouseMove = (event) => {
            const delta = event.clientY - startY;
            const newHeight = startHeight - delta;
            setOutputHeight(
                Math.max(
                    120,
                    Math.min(newHeight, window.innerHeight * 0.6)
                )
            );
        };

        const onMouseUp = () => {
            document.removeEventListener("mousemove", onMouseMove);
            document.removeEventListener("mouseup", onMouseUp);
        };

        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
    };

    const canReview =
        submissionId &&
        !reviewUsed &&
        result &&
        (
            result.toLowerCase().includes("wrong answer") ||
            result.toLowerCase().includes("time limit") ||
            result.toLowerCase().includes("runtime error") ||
            result.toLowerCase().includes("compilation error")
        );

    const formattedDescription = decodeText(problem?.description);
    const formattedConstraints = decodeText(problem?.constraints);

    // =========================
    // INLINE STYLES FOR SCROLLBAR
    // =========================
    const ScrollbarStyles = () => (
        <style>{`
            ::-webkit-scrollbar {
                width: 8px;
                height: 8px;
            }
            ::-webkit-scrollbar-track {
                background: #0B1120;
            }
            ::-webkit-scrollbar-thumb {
                background: #374151;
                border-radius: 999px;
            }
            ::-webkit-scrollbar-thumb:hover {
                background: #4B5563;
            }
        `}</style>
    );

    // =========================
    // LOADING
    // =========================
    if (loading) {
        return (
            <div className="min-h-screen bg-[#0B1120] text-white flex items-center justify-center relative overflow-hidden">
                <ScrollbarStyles />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:45px_45px]" />
                <div className="absolute top-[-180px] left-[-150px] h-[420px] w-[420px] rounded-full bg-indigo-500/20 blur-[140px]" />
                <div className="absolute bottom-[-180px] right-[-150px] h-[420px] w-[420px] rounded-full bg-cyan-500/15 blur-[150px]" />
                
                <div className="flex flex-col items-center relative z-10">
                    <div className="h-14 w-14 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
                    <p className="mt-5 text-gray-400">Loading Problem...</p>
                </div>
            </div>
        );
    }

    if (!problem) {
        return (
            <div className="min-h-screen bg-[#0B1120] text-white flex items-center justify-center relative overflow-hidden">
                <ScrollbarStyles />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:45px_45px]" />
                Failed To Load Problem
            </div>
        );
    }

    // =========================
    // MAIN UI
    // =========================
    return (
        <div className="relative min-h-screen bg-[#0B1120] text-white overflow-hidden">
            <ScrollbarStyles />
            
            {/* Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:45px_45px]" />
            
            {/* Glow */}
            <div className="absolute top-[-180px] left-[-150px] h-[420px] w-[420px] rounded-full bg-indigo-500/20 blur-[140px]" />
            <div className="absolute bottom-[-180px] right-[-150px] h-[420px] w-[420px] rounded-full bg-cyan-500/15 blur-[150px]" />

            <div className="relative z-10 h-screen flex flex-col">
                {/* TOP BAR */}
                <div className="sticky top-0 z-50 flex items-center justify-between px-8 py-5 bg-[#111827]/80 backdrop-blur-xl border-b border-white/10">
                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => navigate("/problems")}
                            className="text-gray-400 hover:text-white transition flex items-center gap-2"
                        >
                            ← Problems
                        </button>

                        <div>
                            <h1 className="text-3xl font-black tracking-tight">{problem.title}</h1>
                            <div className="flex items-center gap-3 mt-2">
                                <span className={`
                                    px-3 py-1 rounded-full text-xs font-semibold border
                                    ${problem.difficulty === "EASY"
                                        ? "bg-green-500/15 text-green-400 border-green-500/30"
                                        : problem.difficulty === "MEDIUM"
                                            ? "bg-yellow-500/15 text-yellow-300 border-yellow-500/30"
                                            : "bg-red-500/15 text-red-400 border-red-500/30"
                                    }
                                `}>
                                    {problem.difficulty}
                                </span>
                                {problem.topic && (
                                    <span className="px-3 py-1 rounded-full bg-zinc-800 text-gray-300 text-xs border border-white/10">
                                        {problem.topic}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        {/* AI Helper Button */}
                        <button
                            onClick={handleReview}
                            disabled={!canReview || reviewing || running || submitting}
                            className={`
                                px-5 py-2 rounded-lg font-semibold transition-all duration-300
                                ${canReview
                                    ? "bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white hover:-translate-y-1 hover:shadow-[0_10px_40px_rgba(0,0,0,.35)] hover:scale-[1.02] active:scale-95 shadow-lg shadow-purple-500/20"
                                    : "bg-zinc-800 text-gray-500 cursor-not-allowed border border-white/10"
                                }
                            `}
                        >
                            {reviewing ? "Thinking..." : "AI Helper"}
                        </button>

                        {/* Run Button */}
                        <button
                            onClick={handleRunCode}
                            disabled={running || submitting}
                            className={`
                                px-5 py-2 rounded-lg font-semibold transition-all duration-300
                                ${running || submitting
                                    ? "bg-zinc-800 text-gray-500 cursor-not-allowed border border-white/10"
                                    : "bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:-translate-y-1 hover:shadow-[0_10px_40px_rgba(0,0,0,.35)] hover:scale-[1.02] active:scale-95 shadow-lg shadow-green-500/20"
                                }
                            `}
                        >
                            {running ? "Running..." : "Run"}
                        </button>

                        {/* Submit Button */}
                        <button
                            onClick={handleSubmit}
                            disabled={submitting || running}
                            className={`
                                px-5 py-2 rounded-lg font-semibold transition-all duration-300
                                ${submitting || running
                                    ? "bg-zinc-800 text-gray-500 cursor-not-allowed border border-white/10"
                                    : "bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 text-white hover:-translate-y-1 hover:shadow-[0_10px_40px_rgba(0,0,0,.35)] hover:scale-[1.02] active:scale-95 shadow-lg shadow-indigo-500/20"
                                }
                            `}
                        >
                            {submitting ? "Submitting..." : "Submit"}
                        </button>
                    </div>
                </div>

                {/* MAIN CONTENT */}
                <div className="grid grid-cols-[45%_55%] flex-grow overflow-hidden bg-transparent">
                    
                    {/* LEFT PANEL */}
                    <div className="overflow-y-auto border-r border-white/10 px-8 py-8 bg-transparent h-full space-y-6 custom-scrollbar">
                        {error && (
                            <div className="bg-red-900/30 border border-red-700 text-red-200 p-4 rounded-xl mb-6">
                                {error}
                            </div>
                        )}

                        {/* DESCRIPTION */}
                        <div className="bg-[#111827]/85 backdrop-blur-sm rounded-2xl border border-white/10 p-7 shadow-[0_10px_40px_rgba(0,0,0,.35)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/30">
                            <h2 className="text-xl font-bold flex items-center gap-3 mb-5">
                                📖 Description
                            </h2>
                            <div className="text-gray-300 leading-8 text-lg whitespace-pre-wrap">
                                {formattedDescription}
                            </div>
                        </div>

                        {/* CONSTRAINTS */}
                        <div className="bg-[#111827]/85 backdrop-blur-sm rounded-2xl border border-white/10 p-7 shadow-[0_10px_40px_rgba(0,0,0,.35)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/30">
                            <h2 className="text-xl font-bold flex items-center gap-3 mb-5">
                                ⚡ Constraints
                            </h2>
                            <ul className="list-disc pl-6 space-y-2 text-gray-300 text-lg">
                                {formattedConstraints
                                    ?.split("\n")
                                    ?.filter((line) => line.trim())
                                    ?.map((line, index) => (
                                        <li key={index}>{line}</li>
                                    ))}
                            </ul>
                        </div>

                        {/* INPUT FORMAT */}
                        <div className="bg-[#111827]/85 backdrop-blur-sm rounded-2xl border border-white/10 p-7 shadow-[0_10px_40px_rgba(0,0,0,.35)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/30">
                            <h2 className="text-xl font-bold flex items-center gap-3 mb-5">
                                📥 Input Format
                            </h2>
                            <div className="text-gray-300 whitespace-pre-wrap leading-8 text-lg">
                                {decodeText(problem.inputFormat)}
                            </div>
                        </div>

                        {/* OUTPUT FORMAT */}
                        <div className="bg-[#111827]/85 backdrop-blur-sm rounded-2xl border border-white/10 p-7 shadow-[0_10px_40px_rgba(0,0,0,.35)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/30">
                            <h2 className="text-xl font-bold flex items-center gap-3 mb-5">
                                📤 Output Format
                            </h2>
                            <div className="text-gray-300 whitespace-pre-wrap leading-8 text-lg">
                                {decodeText(problem.outputFormat)}
                            </div>
                        </div>

                        {/* EXAMPLES */}
                        <div className="bg-[#111827]/85 backdrop-blur-sm rounded-2xl border border-white/10 p-7 shadow-[0_10px_40px_rgba(0,0,0,.35)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/30">
                            <div className="space-y-8">
                                {problem?.examples?.map((example, index) => (
                                    <div key={index}>
                                        <h2 className="text-xl font-bold flex items-center gap-3 mb-5 text-white">
                                            🧪 Example {index + 1}
                                        </h2>
                                        <div className="mb-5">
                                            <p className="font-semibold text-gray-400 mb-2">Input</p>
                                            <pre className="bg-[#0F172A] border border-white/10 p-4 rounded-xl whitespace-pre-wrap overflow-x-auto text-gray-300 shadow-inner">
                                                {example.input}
                                            </pre>
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-400 mb-2">Output</p>
                                            <pre className="bg-[#0F172A] border border-white/10 p-4 rounded-xl whitespace-pre-wrap overflow-x-auto text-gray-300 shadow-inner">
                                                {example.output}
                                            </pre>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT PANEL */}
                    <div className="flex flex-col h-full overflow-hidden bg-transparent p-4 pb-4">
                        
                        {/* EDITOR CONTAINER */}
                        <div className="bg-[#111827]/90 backdrop-blur-xl rounded-3xl border border-white/10 p-3 shadow-[0_20px_60px_rgba(0,0,0,.45)] flex flex-col flex-grow min-h-0 transition-all duration-300">
                            {/* EDITOR TOOLBAR */}
                            <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-[#0F172A] border border-white/10 mb-3 shadow-inner">
                                <span className="text-blue-300 font-mono text-sm">
                                    {language === "JAVA" ? "Main.java" : "main.cpp"}
                                </span>
                                <select
                                    value={language}
                                    onChange={handleLanguageChange}
                                    className="bg-transparent text-gray-300 text-sm focus:outline-none cursor-pointer font-semibold"
                                >
                                    <option value="JAVA" className="bg-zinc-900">Java</option>
                                    <option value="CPP" className="bg-zinc-900">C++</option>
                                </select>
                            </div>

                            {/* MONACO EDITOR */}
                            <div style={{ height: `calc(100% - ${outputHeight}px - 20px)` }} className="rounded-xl overflow-hidden">
                                <Editor
                                    height="100%"
                                    theme="vs-dark"
                                    language={language === "JAVA" ? "java" : "cpp"}
                                    value={code}
                                    onChange={(value) => setCode(value || "")}
                                    options={{
                                        fontSize: 15,
                                        lineHeight: 24,
                                        fontFamily: "JetBrains Mono",
                                        fontLigatures: true,
                                        cursorBlinking: "smooth",
                                        cursorSmoothCaretAnimation: "on",
                                        padding: { top: 20 },
                                        renderLineHighlight: "gutter",
                                        renderLineHighlightOnlyWhenFocus: true,
                                        automaticLayout: true,
                                        scrollBeyondLastLine: false,
                                        minimap: { enabled: false }
                                    }}
                                />
                            </div>

                            {/* RESIZE HANDLE */}
                            <div
                                onMouseDown={startResize}
                                className="h-4 bg-transparent hover:bg-white/5 cursor-row-resize transition-all duration-300 flex items-center justify-center my-1 rounded"
                            >
                                <div className="w-20 h-1 rounded-full bg-zinc-600/50" />
                            </div>

                            {/* OUTPUT PANEL */}
                            <div
                                style={{ height: `${outputHeight}px` }}
                                className="bg-[#111827]/90 backdrop-blur-xl border-t border-white/10 rounded-b-2xl p-4 overflow-y-auto custom-scrollbar shadow-inner"
                            >
                                {/* CONSOLE TABS */}
                                <div className="flex gap-2 mb-4">
                                    <button
                                        onClick={() => setActiveConsole("run")}
                                        className={`px-5 py-2 rounded-lg font-semibold text-sm transition-all duration-300 hover:scale-[1.02] active:scale-95 ${
                                            activeConsole === "run"
                                                ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/20"
                                                : "bg-[#0F172A] hover:bg-[#1E293B] text-gray-400 border border-white/5"
                                        }`}
                                    >
                                        Run
                                    </button>
                                    <button
                                        onClick={() => setActiveConsole("submit")}
                                        className={`px-5 py-2 rounded-lg font-semibold text-sm transition-all duration-300 hover:scale-[1.02] active:scale-95 ${
                                            activeConsole === "submit"
                                                ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/20"
                                                : "bg-[#0F172A] hover:bg-[#1E293B] text-gray-400 border border-white/5"
                                        }`}
                                    >
                                        Submit
                                    </button>
                                    <button
                                        onClick={() => setActiveConsole("review")}
                                        className={`px-5 py-2 rounded-lg font-semibold text-sm transition-all duration-300 hover:scale-[1.02] active:scale-95 ${
                                            activeConsole === "review"
                                                ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/20"
                                                : "bg-[#0F172A] hover:bg-[#1E293B] text-gray-400 border border-white/5"
                                        }`}
                                    >
                                        AI Helper
                                    </button>
                                </div>

                                {/* CONSOLE CONTENT */}
                                <div>
                                    {activeConsole === "review" && review ? (
                                        <div className="bg-[#24163B]/90 backdrop-blur-lg border border-white/10 border-l-4 border-l-purple-500 rounded-2xl p-6 shadow-[0_10px_40px_rgba(0,0,0,.35)]">
                                            <div className="text-purple-300 font-bold mb-3 flex items-center gap-2">
                                                ✨ AI Analysis
                                            </div>
                                            <div className="text-gray-200 leading-relaxed whitespace-pre-wrap">
                                                {review}
                                            </div>
                                        </div>
                                    ) : (
                                        <div
                                            className={`font-mono text-sm p-4 rounded-xl min-h-[120px] whitespace-pre-wrap bg-[#0F172A]/50 border border-white/5 shadow-inner ${
                                                activeConsole === "run"
                                                    ? getStatusColor(runResult)
                                                    : activeConsole === "submit"
                                                        ? getStatusColor(result)
                                                        : "text-gray-400"
                                            }`}
                                        >
                                            {activeConsole === "run"
                                                ? runResult || "Click Run to test your solution"
                                                : activeConsole === "submit"
                                                    ? result || "Click Submit to judge your solution"
                                                    : review || "Use AI Helper after receiving a failed verdict."}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProblemDetails;