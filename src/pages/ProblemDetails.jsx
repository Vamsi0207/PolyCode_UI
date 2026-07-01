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
    
    // Resize States
    const [outputHeight, setOutputHeight] = useState(210);
    const [leftWidth, setLeftWidth] = useState(30); // Initial left panel width percentage

    const [activeConsole, setActiveConsole] = useState("run");
    const [reviewUsed, setReviewUsed] = useState(false);
    const [timeComplexity, setTimeComplexity] = useState("");
    const [checkingTC, setCheckingTC] = useState(false);
    const [tcResult, setTcResult] = useState(null);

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
        setTimeComplexity("");
        setTcResult(null);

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
            setTimeComplexity("");
            setTcResult(null);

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

    const handleCheckTimeComplexity = async () => {
        if (!submissionId) {
            return;
        }

        if (!timeComplexity.trim()) {
            alert("Please enter the time complexity.");
            return;
        }

        try {
            setCheckingTC(true);

            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/complexity/check`,
                {
                    submissionId,
                    predictedTimeComplexity: timeComplexity
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            setTcResult(response.data);
        } catch (error) {
            console.log(error);
            setTcResult({
                correct: false,
                actualTimeComplexity: "",
                reason:
                    error.response?.data?.message ||
                    error.response?.data ||
                    "Failed to check time complexity."
            });
        } finally {
            setCheckingTC(false);
        }
    };

    // =========================
    // MONACO THEME INIT
    // =========================
    const handleEditorWillMount = (monaco) => {
        monaco.editor.defineTheme("polycode-dark", {
            base: "vs-dark",
            inherit: true,
            rules: [],
            colors: {
                "editor.background": "#111827",
                "editor.lineHighlightBackground": "#1E293B",
                "editor.selectionBackground": "#312E81",
                "editorCursor.foreground": "#818CF8"
            }
        });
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

    // =========================
    // RESIZE LOGIC
    // =========================
    const startResize = (e) => {
        e.preventDefault();
        const startY = e.clientY;
        const startHeight = outputHeight;

        const onMouseMove = (event) => {
            const delta = event.clientY - startY;
            const newHeight = startHeight - delta;
            setOutputHeight(
                Math.max(
                    150,
                    Math.min(newHeight, window.innerHeight * 0.45)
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

    const startHorizontalResize = (e) => {
        e.preventDefault();
        const startX = e.clientX;
        const startWidth = leftWidth;

        const onMouseMove = (event) => {
            const delta = event.clientX - startX;
            const percentage = startWidth + (delta / window.innerWidth) * 100;
            setLeftWidth(Math.min(55, Math.max(20, percentage)));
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
    const cleanedReview = review
        .replace(/^✨\s*AI Analysis\s*/i, "")
        .trim();

    const sections = cleanedReview.split(
        /\n\s*(?:(?:\*\*)?(?:Hints|Suggestions|Advice)(?:\*\*)?|#{1,6}\s*(?:Hints|Suggestions|Advice))\s*\n/i
    );
    const bugAnalysis = sections[0] ?? "";
    const hints = sections[1] ?? "";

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
                background: transparent;
            }
            ::-webkit-scrollbar-thumb {
                background: #374151;
                border-radius: 999px;
            }
            ::-webkit-scrollbar-thumb:hover {
                background: #4B5563;
            }
            .custom-scrollbar {
                padding-right: 8px;
            }
        `}</style>
    );

    // =========================
    // LOADING & ERROR STATES
    // =========================
    if (loading) {
        return (
            <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#050816] via-[#0f172a] to-[#020617] text-white flex items-center justify-center">
                <ScrollbarStyles />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:45px_45px]" />
                <div className="absolute top-[-180px] left-[-150px] h-[420px] w-[420px] rounded-full bg-indigo-500/20 blur-[140px]" />
                <div className="absolute bottom-[-180px] right-[-150px] h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[140px]" />
                
                <div className="flex flex-col items-center relative z-10">
                    <div className="h-14 w-14 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
                    <p className="mt-5 text-gray-400 font-bold tracking-wide">Loading Problem...</p>
                </div>
            </div>
        );
    }

    if (!problem) {
        return (
            <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#050816] via-[#0f172a] to-[#020617] text-white flex items-center justify-center">
                <ScrollbarStyles />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:45px_45px]" />
                <div className="relative z-10 text-2xl font-bold tracking-tight">Failed To Load Problem</div>
            </div>
        );
    }

    // =========================
    // MAIN UI
    // =========================
    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#050816] via-[#0f172a] to-[#020617] text-white">
            <ScrollbarStyles />
            
            {/* Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:45px_45px]" />
            
            {/* Glow */}
            <div className="absolute top-[-180px] left-[-150px] h-[420px] w-[420px] rounded-full bg-indigo-500/20 blur-[140px]" />
            <div className="absolute bottom-[-180px] right-[-150px] h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[140px]" />

            {/* Main Outer Container: Locked to screen height */}
            <div className="relative z-10 h-screen flex flex-col overflow-hidden">
                {/* NAVBAR */}
                <div className="sticky top-0 z-50 flex items-center justify-between px-8 py-5 border-b border-white/10 bg-white/5 backdrop-blur-xl">
                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => navigate("/problems")}
                            className="text-gray-400 hover:text-white transition font-semibold flex items-center gap-2"
                        >
                            &larr; Back to Problems
                        </button>
                    </div>

                    <div className="flex gap-4">
                        {/* AI Review Button */}
                        <button
                            onClick={handleReview}
                            disabled={!canReview || reviewing || running || submitting}
                            className={`
                                rounded-xl px-6 py-2.5 font-bold transition-all duration-300
                                ${canReview
                                    ? "bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white hover:scale-[1.02] hover:shadow-lg active:scale-95 shadow-purple-500/20"
                                    : "bg-white/5 border border-white/10 text-gray-500 cursor-not-allowed"
                                }
                            `}
                        >
                            {reviewing ? "Thinking..." : "AI Review"}
                        </button>

                        {/* Run Button */}
                        <button
                            onClick={handleRunCode}
                            disabled={running || submitting}
                            className={`
                                rounded-xl px-6 py-2.5 font-bold transition-all duration-300
                                ${running || submitting
                                    ? "bg-white/5 border border-white/10 text-gray-500 cursor-not-allowed"
                                    : "bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:scale-[1.02] hover:shadow-lg active:scale-95 shadow-green-500/20"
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
                                rounded-xl px-6 py-2.5 font-bold transition-all duration-300
                                ${submitting || running
                                    ? "bg-white/5 border border-white/10 text-gray-500 cursor-not-allowed"
                                    : "bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 text-white hover:scale-[1.02] hover:shadow-lg active:scale-95 shadow-indigo-500/20"
                                }
                            `}
                        >
                            {submitting ? "Submitting..." : "Submit"}
                        </button>
                    </div>
                </div>

                {/* MAIN IDE CONTENT */}
                <div 
                    style={{ gridTemplateColumns: `calc(${leftWidth}% - 4px) 8px calc(${100 - leftWidth}% - 4px)` }}
                    className="max-w-[1700px] mx-auto px-8 py-8 w-full flex-grow grid gap-0 overflow-hidden"
                >
                    
                    {/* LEFT PANEL */}
                    <div className="overflow-y-auto custom-scrollbar h-full pr-4">
                        
                        {/* PROBLEM HEADER */}
                        <div className="mb-8 pl-2">
                            <h1 className="text-5xl font-black">
                                {problem.title}
                            </h1>
                            <div className="flex flex-wrap gap-3 mt-5">
                                <span
                                    className={`
                                    px-4 py-2 rounded-full text-sm font-semibold
                                    ${
                                        problem.difficulty === "EASY"
                                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                            : "problem.difficulty" === "MEDIUM"
                                            ? "bg-yellow-500/15 text-yellow-300 border border-yellow-500/30"
                                            : "bg-red-500/15 text-red-400 border border-red-500/30"
                                    }
                                `}
                                >
                                    {problem.difficulty}
                                </span>
                                {problem.topic && (
                                    <span
                                        className="
                                        px-4 py-2
                                        rounded-full
                                        bg-indigo-500/15
                                        text-indigo-300
                                        border
                                        border-indigo-500/30
                                        text-sm
                                        font-semibold
                                    "
                                    >
                                        {problem.topic}
                                    </span>
                                )}
                            </div>
                            <p className="mt-6 text-zinc-400 text-lg">
                                Solve the problem using the editor on the right.
                            </p>
                        </div>

                        {error && (
                            <div className="bg-red-900/30 border border-red-700 text-red-200 p-4 rounded-2xl mb-6">
                                {error}
                            </div>
                        )}

                        {/* ONE LARGE CARD FOR CONTENT */}
                        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-10 transition-all duration-300 hover:border-indigo-400 hover:shadow-[0_0_35px_rgba(99,102,241,0.3)]">
                            
                            {/* DESCRIPTION */}
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight mb-5">Description</h2>
                                <div className="text-gray-300 leading-9 text-lg whitespace-pre-wrap">
                                    {formattedDescription}
                                </div>
                            </div>

                            <hr className="my-10 border-white/10"/>

                            {/* CONSTRAINTS */}
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight mb-5">Constraints</h2>
                                <ul className="list-disc pl-6 space-y-2 text-gray-300 text-lg leading-9">
                                    {formattedConstraints
                                        ?.split("\n")
                                        ?.filter((line) => line.trim())
                                        ?.map((line, index) => (
                                            <li key={index}>{line}</li>
                                        ))}
                                </ul>
                            </div>

                            <hr className="my-10 border-white/10"/>

                            {/* INPUT FORMAT */}
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight mb-5">Input Format</h2>
                                <div className="text-gray-300 whitespace-pre-wrap leading-9 text-lg">
                                    {decodeText(problem.inputFormat)}
                                </div>
                            </div>

                            <hr className="my-10 border-white/10"/>

                            {/* OUTPUT FORMAT */}
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight mb-5">Output Format</h2>
                                <div className="text-gray-300 whitespace-pre-wrap leading-9 text-lg">
                                    {decodeText(problem.outputFormat)}
                                </div>
                            </div>

                            <hr className="my-10 border-white/10"/>

                            {/* EXAMPLES */}
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight mb-8">Examples</h2>
                                <div className="space-y-10">
                                    {problem?.examples?.map((example, index) => (
                                        <div key={index}>
                                            <h3 className="text-xl font-bold text-white mb-5">
                                                Example {index + 1}
                                            </h3>
                                            <div className="mb-6">
                                                <p className="font-semibold text-gray-400 mb-3">Input</p>
                                                <pre className="bg-[#0B1220] border border-white/10 p-5 rounded-2xl whitespace-pre-wrap overflow-x-auto text-gray-300 text-lg">
                                                    {example.input}
                                                </pre>
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-400 mb-3">Output</p>
                                                <pre className="bg-[#0B1220] border border-white/10 p-5 rounded-2xl whitespace-pre-wrap overflow-x-auto text-gray-300 text-lg">
                                                    {example.output}
                                                </pre>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* HORIZONTAL DIVIDER */}
                    <div
                        onMouseDown={startHorizontalResize}
                        className="w-[8px] cursor-col-resize flex items-center justify-center group"
                    >
                        <div
                            className="
                                h-full
                                w-[2px]
                                rounded-full
                                bg-white/10
                                transition-all
                                duration-300
                                group-hover:bg-indigo-400
                                group-hover:shadow-[0_0_20px_rgba(99,102,241,.8)]
                            "
                        />
                    </div>

                    {/* RIGHT PANEL: EDITOR + CONSOLE */}
                    <div className="flex flex-col h-full rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-5 overflow-hidden">
                        
                        {/* MONACO EDITOR */}
                        <div
                            className="rounded-2xl overflow-hidden border border-white/5"
                            style={{
                                flex: "1 1 auto",
                                minHeight: 0
                            }}
                        >
                            <Editor
                                height="100%"
                                theme="polycode-dark"
                                language={language === "JAVA" ? "java" : "cpp"}
                                value={code}
                                onChange={(value) => setCode(value || "")}
                                beforeMount={handleEditorWillMount}
                                options={{
                                    fontSize: 16,
                                    lineHeight: 26,
                                    fontFamily: "JetBrains Mono",
                                    fontLigatures: true,
                                    cursorBlinking: "smooth",
                                    cursorSmoothCaretAnimation: "on",
                                    padding: { top: 8 },
                                    renderLineHighlight: "gutter",
                                    renderLineHighlightOnlyWhenFocus: true,
                                    automaticLayout: true,
                                    scrollBeyondLastLine: false,
                                    minimap: { enabled: false }
                                }}
                            />
                        </div>

                        {/* VERTICAL RESIZE HANDLE */}
                        <div
                            onMouseDown={startResize}
                            className="h-2 cursor-row-resize flex items-center justify-center group"
                        >
                            <div
                                className="
                                    w-14
                                    h-1
                                    rounded-full
                                    bg-white/15
                                    transition-all
                                    duration-300
                                    group-hover:bg-indigo-400
                                    group-hover:w-20
                                "
                            />
                        </div>

                        {/* CONSOLE AREA */}
                        <div
                            className="flex flex-col flex-shrink-0 overflow-hidden"
                            style={{
                                height: outputHeight
                            }}
                        >
                            {/* CONSOLE TABS */}
                            <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setActiveConsole("run")}
                                        className={`rounded-xl border border-white/10 px-6 py-2.5 font-semibold text-sm transition-all duration-300 ${
                                            activeConsole === "run"
                                                ? "bg-indigo-500 shadow-lg shadow-indigo-500/30 text-white"
                                                : "bg-white/5 text-gray-400 hover:bg-white/10"
                                        }`}
                                    >
                                        Run
                                    </button>

                                    <button
                                        onClick={() => setActiveConsole("submit")}
                                        className={`rounded-xl border border-white/10 px-6 py-2.5 font-semibold text-sm transition-all duration-300 ${
                                            activeConsole === "submit"
                                                ? "bg-indigo-500 shadow-lg shadow-indigo-500/30 text-white"
                                                : "bg-white/5 text-gray-400 hover:bg-white/10"
                                        }`}
                                    >
                                        Submit
                                    </button>

                                    <button
                                        onClick={() => setActiveConsole("review")}
                                        className={`rounded-xl border border-white/10 px-6 py-2.5 font-semibold text-sm transition-all duration-300 ${
                                            activeConsole === "review"
                                                ? "bg-indigo-500 shadow-lg shadow-indigo-500/30 text-white"
                                                : "bg-white/5 text-gray-400 hover:bg-white/10"
                                        }`}
                                    >
                                        AI Review
                                    </button>
                                </div>

                                <select
                                    value={language}
                                    onChange={handleLanguageChange}
                                    className="
                                        rounded-xl
                                        border
                                        border-white/10
                                        bg-[#0B1220]
                                        px-4
                                        py-2
                                        text-gray-300
                                        font-semibold
                                        outline-none
                                    "
                                >
                                    <option value="JAVA">Java</option>
                                    <option value="CPP">C++</option>
                                </select>
                            </div>

                            {/* CONSOLE CONTENT */}
                            <div className="flex-1 overflow-y-auto custom-scrollbar">
                                {activeConsole === "review" && review ? (
                                    <div className="space-y-8">
                                        <div>
                                            <h3 className="text-xl font-bold text-red-400 mb-4">
                                                🐞 Bug Analysis
                                            </h3>
                                            <div className="space-y-4 text-gray-300 leading-8">
                                                {bugAnalysis
                                                    .replace(
                                                        /^(?:#+\s*|\*\*)?Bug Analysis(?::)?(?:\*\*)?\s*/i,
                                                        ""
                                                    )
                                                    .trim()
                                                    .split(/\n\s*\n/)
                                                    .filter((paragraph) => paragraph.trim())
                                                    .map((paragraph, index) => (
                                                        <p
                                                            key={index}
                                                            className="whitespace-pre-wrap"
                                                        >
                                                            {paragraph}
                                                        </p>
                                                    ))}
                                            </div>
                                        </div>

                                        {hints && (
                                            <div>
                                                <h3 className="text-xl font-bold text-yellow-400 mb-4">
                                                    💡 Hints
                                                </h3>
                                                <div className="space-y-3">
                                                    {hints
                                                        .replace(
                                                            /^(?:#+\s*|\*\*)?(Hints|Suggestions|Advice)(?::)?(?:\*\*)?\s*/i,
                                                            ""
                                                        )
                                                        .trim()
                                                        .split(/\s*(?=\d+\.\s)|\n(?=[A-Za-z])/)
                                                        .filter((line) => line.trim())
                                                        .map((line, index) => (
                                                            <div
                                                                key={index}
                                                                className="
                                                                    flex
                                                                    gap-4
                                                                    rounded-xl
                                                                    bg-white/5
                                                                    border
                                                                    border-white/10
                                                                    p-4
                                                                "
                                                            >
                                                                <span
                                                                    className="
                                                                        flex
                                                                        h-8
                                                                        w-8
                                                                        items-center
                                                                        justify-center
                                                                        rounded-full
                                                                        bg-yellow-500/20
                                                                        text-yellow-400
                                                                        font-bold
                                                                        shrink-0
                                                                    "
                                                                >
                                                                    {index + 1}
                                                                </span>
                                                                <span className="text-gray-300 leading-7">
                                                                    {line.replace(/^\d+\.\s*/, "")}
                                                                </span>
                                                            </div>
                                                        ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div
                                        className={`font-mono text-base px-4 py-2 h-full whitespace-pre-wrap ${
                                            activeConsole === "run"
                                                ? getStatusColor(runResult)
                                                : activeConsole === "submit"
                                                    ? getStatusColor(result)
                                                    : "text-gray-400"
                                        }`}
                                    >
                                        {activeConsole === "run" && !runResult && (
                                            <div className="flex flex-col items-center justify-center h-full text-center opacity-70">
                                                <span className="text-4xl mb-4">🚀</span>
                                                <p className="text-gray-200 text-xl font-bold tracking-tight">Run your solution.</p>
                                                <p className="mt-2 text-zinc-500 font-medium">Output will appear here.</p>
                                            </div>
                                        )}
                                        {activeConsole === "submit" && !result && (
                                            <div className="flex flex-col items-center justify-center h-full text-center opacity-70">
                                                <span className="text-4xl mb-4">🏆</span>
                                                <p className="text-gray-200 text-xl font-bold tracking-tight">Submit your solution.</p>
                                                <p className="mt-2 text-zinc-500 font-medium">Final verdict will appear here.</p>
                                            </div>
                                        )}
                                        {activeConsole === "review" && !review && (
                                            <div className="flex flex-col items-center justify-center h-full text-center opacity-70">
                                                <span className="text-4xl mb-4">🤖</span>
                                                <p className="text-gray-200 text-xl font-bold tracking-tight">AI Review</p>
                                                <p className="mt-2 text-zinc-500 font-medium max-w-sm mx-auto">Submit a solution that receives a failed verdict, then use AI Review to understand the likely cause and receive hints without revealing the full solution.</p>
                                            </div>
                                        )}

                                        {/* Print the actual result if it exists */}
                                        {activeConsole === "run" && runResult && runResult}
                                        <>
                                            {activeConsole === "submit" && result && (
                                                <div className="mb-6">
                                                    {result}
                                                </div>
                                            )}

                                            {activeConsole === "submit" &&
                                                result &&
                                                result.toUpperCase().includes("ACCEPTED") && (
                                                    <div className="mt-6 rounded-xl border border-white/10 bg-[#111827] p-5">
                                                        <h3 className="text-xl font-bold mb-4">
                                                            🧠 Predict Time Complexity
                                                        </h3>

                                                        <input
                                                            type="text"
                                                            value={timeComplexity}
                                                            onChange={(e) => setTimeComplexity(e.target.value)}
                                                            placeholder="Examples: O(n), O(n log n), O(V + E)"
                                                            className="
                                                                w-full
                                                                rounded-xl
                                                                border
                                                                border-white/10
                                                                bg-[#0B1220]
                                                                p-4
                                                                text-white
                                                                outline-none
                                                                focus:border-indigo-500
                                                            "
                                                        />

                                                        <button
                                                            onClick={handleCheckTimeComplexity}
                                                            disabled={checkingTC}
                                                            className="
                                                                mt-4
                                                                rounded-lg
                                                                bg-gradient-to-r
                                                                from-indigo-500
                                                                to-cyan-500
                                                                px-5
                                                                py-3
                                                                font-bold
                                                                transition
                                                                hover:scale-105
                                                                disabled:opacity-50
                                                            "
                                                        >
                                                            {checkingTC ? "Checking..." : "Check"}
                                                        </button>

                                                        {tcResult && (
                                                            <div className="mt-6 rounded-2xl border border-white/10 bg-[#0B1220] p-5">
                                                                <h3
                                                                    className={`text-xl font-bold ${
                                                                        tcResult.correct
                                                                            ? "text-green-400"
                                                                            : "text-red-400"
                                                                    }`}
                                                                >
                                                                    {tcResult.correct
                                                                        ? "✅ Correct!"
                                                                        : "❌ Incorrect"}
                                                                </h3>

                                                                <div className="mt-4 space-y-4">
                                                                    <p>
                                                                        <span className="font-semibold text-white">
                                                                            Your Answer:
                                                                        </span>
                                                                        {" "}
                                                                        {timeComplexity}
                                                                    </p>

                                                                    <p>
                                                                        <span className="font-semibold text-white">
                                                                            Correct Complexity:
                                                                        </span>
                                                                        {" "}
                                                                        {
                                                                            tcResult.actualTimeComplexity ??
                                                                            tcResult.correctComplexity ??
                                                                            "Not Available"
                                                                        }
                                                                    </p>

                                                                    <div className="border-t border-white/10 pt-4">
                                                                        <p className="font-semibold text-white mb-2">
                                                                            Explanation
                                                                        </p>
                                                                        <p className="leading-7 whitespace-pre-wrap text-gray-300">
                                                                            {tcResult.reason}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                        </>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProblemDetails;