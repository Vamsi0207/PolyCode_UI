import {
    useEffect,
    useState
} from "react";

import axios from "axios";

import {
    useParams,
    useNavigate
} from "react-router-dom";

import Editor from "@monaco-editor/react";

const JAVA_TEMPLATE =
`import java.util.*;

public class Main {

    public static void main(String[] args) {



    }
}`;

const CPP_TEMPLATE =
`#include <iostream>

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

    const [problem, setProblem] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [code, setCode] =
        useState(JAVA_TEMPLATE);

    const [language, setLanguage] =
        useState("JAVA");

    const [result, setResult] =
        useState("");

    const [submitting, setSubmitting] =
        useState(false);

    const [runResult, setRunResult] =
        useState("");

    const [review, setReview] =
        useState("");

    const [reviewing, setReviewing] =
        useState(false);

    const [submissionId, setSubmissionId] =
        useState(null);

    const [running, setRunning] =
        useState(false);

    const [error, setError] =
        useState("");

    const [outputHeight, setOutputHeight] =
        useState(250);

    const [activeConsole, setActiveConsole] =
        useState("run");

    const [reviewUsed, setReviewUsed] =
        useState(false);

    // =========================
    // HANDLERS
    // =========================

    const handleLanguageChange = (e) => {

        const selectedLanguage =
            e.target.value;

        setLanguage(
            selectedLanguage
        );

        setReview("");
        setSubmissionId(null);
        setResult("");
        setReviewUsed(false);

        if(selectedLanguage === "JAVA") {

            setCode(
                JAVA_TEMPLATE
            );
        }

        else {

            setCode(
                CPP_TEMPLATE
            );
        }
    };


    // =========================
    // AUTH CHECK
    // =========================

    useEffect(() => {

        const token =
            localStorage.getItem("token");

        if(!token) {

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

            const response =
                await axios.get(
                   `${import.meta.env.VITE_API_URL}/api/problems/${id}`,
                    {
                        headers: {
                            Authorization:
                                `Bearer ${localStorage.getItem("token")}`
                        }
                    }
                );

            setProblem(response.data);

        }

        catch(error) {

            console.log(error);

            setError(
                error.response?.data ||
                "Failed to load problem"
            );
        }

        finally {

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

            const response =
                await axios.post(
                   `${import.meta.env.VITE_API_URL}/api/submissions`,
                    {
                        userId: Number(
                            localStorage.getItem("userId")
                        ),
                        problemId: Number(id),
                        language: language,
                        code: code
                    },
                    {
                        headers: {
                            Authorization:
                                `Bearer ${localStorage.getItem("token")}`
                        }
                    }
                );

            if(typeof response.data === "string") {

                setResult(
                    response.data
                );
                setActiveConsole("submit");

            }
            else {

                setSubmissionId(
                    response.data.submissionId
                );

                setResult(
                    response.data.verdict
                );
                setActiveConsole("submit");
            }

        }

        catch(error) {

            console.log(
                "Submission Error:",
                error.response?.data
            );

            setResult(
                error.response?.data ||
                error.message ||
                "Submission Failed"
            );
        }

        finally {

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

            const response =
                await axios.post(
                   `${import.meta.env.VITE_API_URL}/api/run`,
                    {
                        problemId: Number(id),
                        code: code,
                        language: language
                    },
                    {
                        headers: {
                            Authorization:
                                `Bearer ${localStorage.getItem("token")}`
                        }
                    }
                );

            setRunResult(response.data);
            setActiveConsole("run");

        }

        catch(error) {

            console.log(
                "Run Error:",
                error.response?.data
            );

            setRunResult(
                error.response?.data ||
                error.message ||
                "Run Failed"
            );
        }

        finally {

            setRunning(false);
        }
    };

    // =========================
    // AI REVIEW
    // =========================

    const handleReview = async () => {

        if(!submissionId) {
            return;
        }

        try {

            setReviewing(true);

            const response =
                await axios.post(
                    `${import.meta.env.VITE_API_URL}/api/review/${submissionId}`,
                    {},
                    {
                        headers: {
                            Authorization:
                                `Bearer ${localStorage.getItem("token")}`
                        }
                    }
                );

            setReview(
                response.data.review
            );

            setReviewUsed(true);

            setActiveConsole("review");

        }

        catch(error) {

            console.log(error);

            setReview(
                error.response?.data ||
                "Failed to generate review."
            );
        }

        finally {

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

            const delta =
                event.clientY - startY;

            const newHeight =
                startHeight - delta;

            setOutputHeight(
                Math.max(
                    120,
                    Math.min(
                        newHeight,
                        window.innerHeight * 0.6
                    )
                )
            );
        };

        const onMouseUp = () => {

            document.removeEventListener(
                "mousemove",
                onMouseMove
            );

            document.removeEventListener(
                "mouseup",
                onMouseUp
            );
        };

        document.addEventListener(
            "mousemove",
            onMouseMove
        );

        document.addEventListener(
            "mouseup",
            onMouseUp
        );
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

    const formattedDescription =
        decodeText(
            problem?.description
        );

    const formattedConstraints =
        decodeText(
            problem?.constraints
        );

    // =========================
    // LOADING
    // =========================

    if(loading) {

        return (

            <div className="min-h-screen bg-black text-white flex items-center justify-center text-3xl">

                Loading Problem...

            </div>
        );
    }

    if(!problem) {

        return (
    
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
    
                Failed To Load Problem
    
            </div>
        );
    }

    // =========================
    // MAIN UI
    // =========================

    return (

        <div className="min-h-screen bg-black text-white">

            {/* TOP BAR */}

            <div className="flex items-center justify-between p-6 border-b border-zinc-800">

                <button
                    onClick={() => navigate("/problems")}
                    className="bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-lg transition"
                >

                    Back

                </button>

                <h1 className="text-3xl font-bold">

                    PolyCode

                </h1>

                <div className="flex gap-4">

                    <button
                        onClick={handleReview}
                        disabled={
                          !canReview ||
                            reviewing ||
                        running ||
                        submitting
                                }
                        className={`
                            px-5 py-2 rounded-lg font-semibold transition
                            ${
                                canReview
                                ? "bg-purple-600 hover:bg-purple-700"
                                : "bg-zinc-800 cursor-not-allowed"
                            }
                        `}
                    >
                        {
                            reviewing
                            ? "Reviewing..."
                            : "AI Review"
                        }
                    </button>

                    {/* Run Button */}
                    <button
                        onClick={handleRunCode}
                        disabled={running || submitting}
                        className={`
                            px-5 py-2 rounded-lg font-semibold transition
                            ${
                                running || submitting
                                ? "bg-green-800 cursor-not-allowed"
                                : "bg-green-600 hover:bg-green-700"
                            }
                        `}
                    >

                        {
                            running
                            ? "Running..."
                            : "Run Code"
                        }

                    </button>

                    {/* Submit Button */}
                    <button
                        onClick={handleSubmit}
                        disabled={submitting || running}
                        className={`
                            px-5 py-2 rounded-lg font-semibold transition
                            ${
                                submitting || running
                                ? "bg-blue-800 cursor-not-allowed"
                                : "bg-blue-600 hover:bg-blue-700"
                            }
                        `}
                    >

                        {
                            submitting
                            ? "Submitting..."
                            : "Submit"
                        }

                    </button>

                </div>

            </div>

            {/* MAIN CONTENT */}

           <div
                className="
                    grid
                    grid-cols-[45%_55%]
                    h-[calc(100vh-80px)]
                    bg-black
                "
            >

                {/* LEFT PANEL */}

                <div className="
                    overflow-y-auto
                    border-r
                    border-zinc-800
                    px-10
                    py-8
                    bg-black
                    h-full
                ">

                    <h1 className="text-4xl font-bold">

                        {problem.title}

                    </h1>

                    {
                        error && (

                            <div className="mt-6 bg-red-900 border border-red-700 text-red-200 p-4 rounded-lg">

                                {error}

                            </div>
                        )
                    }

                    {/* DIFFICULTY */}

                    <div className="mt-4 mb-6">

                        {
                            problem.topic && (

                                <div className="text-gray-500 uppercase tracking-wider text-sm mb-3">

                                    {problem.topic}

                                </div>
                            )
                        }

                        {
                            problem.difficulty && (

                                <span
                                    className={`
                                        inline-flex
                                        items-center
                                        px-4
                                        py-1.5
                                        rounded-full
                                        text-sm
                                        font-bold
                    
                                        ${
                                            problem.difficulty === "EASY"
                                            ? "bg-emerald-600 text-white"
                    
                                            : problem.difficulty === "MEDIUM"
                                            ? "bg-amber-500 text-black"
                    
                                            : "bg-rose-600 text-white"
                                        }
                                    `}
                                >

                                    {problem.difficulty}

                                </span>
                            )
                        }

                    </div>

                    {/* DESCRIPTION */}

                    <div className="mt-10">

                        <h2 className="text-2xl font-bold mb-4">

                            Description

                        </h2>

                        <div className="text-gray-300 leading-8 text-lg whitespace-pre-wrap">

                            {formattedDescription}

                        </div>

                    </div>

                    {/* CONSTRAINTS */}

                    <div className="mt-10">

                        <h2 className="text-2xl font-bold mb-4">

                            Constraints

                        </h2>

                        <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800">

                            <ul className="list-disc pl-6 space-y-2 text-gray-300">
                        
                                {
                                    formattedConstraints
                                        ?.split("\n")
                                        ?.filter(line => line.trim())
                                        ?.map((line, index) => (
                        
                                            <li key={index}>
                        
                                                {line}
                        
                                            </li>
                        
                                        ))
                                }
                        
                            </ul>
                        
                        </div>

                    </div>

                    {/* INPUT FORMAT */}

                    <div className="mt-10">

                        <h2 className="text-2xl font-bold mb-4">

                            Input Format

                        </h2>

                        <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800">

                            <div className="text-gray-300 whitespace-pre-wrap leading-8">

                                {decodeText(problem.inputFormat)}

                            </div>

                        </div>

                    </div>

                    {/* OUTPUT FORMAT */}

                    <div className="mt-10">

                        <h2 className="text-2xl font-bold mb-4">

                            Output Format

                        </h2>

                        <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800">

                            <div className="text-gray-300 whitespace-pre-wrap leading-8">

                                {decodeText(problem.outputFormat)}

                            </div>

                        </div>

                    </div>

                    {/* EXAMPLES */}

                    <div className="mt-10">

                        <h2 className="text-2xl font-bold mb-4">

                            Examples

                        </h2>

                        <div className="space-y-6">

                            {
                                problem?.examples?.map(
                                    (example, index) => (

                                        <div
                                            key={index}
                                            className="
                                                bg-zinc-900
                                                p-6
                                                rounded-xl
                                                border
                                                border-zinc-800
                                                shadow-lg
                                            "
                                        >

                                            <h3 className="text-xl font-bold text-blue-400 mb-4">

                                                Example {index + 1}

                                            </h3>

                                            <div className="mb-5">

                                                <p className="font-semibold text-green-400 mb-2">

                                                    Input

                                                </p>

                                                <pre className="
                                                    bg-black
                                                    p-4
                                                    rounded-lg
                                                    whitespace-pre-wrap
                                                    overflow-x-auto
                                                    text-gray-300
                                                ">

                                                    {example.input}

                                                </pre>

                                            </div>

                                            <div>

                                                <p className="font-semibold text-yellow-400 mb-2">

                                                    Output

                                                </p>

                                                <pre className="
                                                    bg-black
                                                    p-4
                                                    rounded-lg
                                                    whitespace-pre-wrap
                                                    overflow-x-auto
                                                    text-gray-300
                                                ">

                                                    {example.output}

                                                </pre>

                                            </div>

                                        </div>
                                    )
                                )
                            }

                        </div>

                    </div>

                </div>

                {/* RIGHT PANEL */}

                <div
                    className="
                        flex
                        flex-col
                        h-[calc(100vh-80px)]
                        overflow-hidden
                    "
                >

                    {/* EDITOR HEADER */}

                    <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-900">

                        <div className="flex items-center gap-4">

                            <h2 className="text-xl font-semibold">

                                Code Editor

                            </h2>

                        </div>

                        <select
                            value={language}
                            onChange={handleLanguageChange}
                            className="
                                bg-zinc-800
                                text-white
                                px-3
                                py-2
                                rounded-lg
                                border
                                border-zinc-700
                            "
                        >

                            <option value="JAVA">

                                Java

                            </option>

                            <option value="CPP">

                                C++

                            </option>

                        </select>

                    </div>

                    {/* EDITOR */}

                    <div
                        style={{
                            height: `calc(100% - ${outputHeight}px - 8px)`
                        }}
                    >

                        <Editor
                            height="100%"
                            theme="vs-dark"
                            language={
                                language === "JAVA"
                                    ? "java"
                                    : "cpp"
                            }
                            value={code}
                            onChange={(value) =>
                                setCode(value || "")
                            }
                            options={{
                                fontSize: 16,
                                minimap: {
                                    enabled: false
                                },
                                scrollBeyondLastLine: false,
                                automaticLayout: true
                            }}
                        />

                    </div>

                    <div
                        onMouseDown={startResize}
                        className="
                            h-3
                            bg-zinc-700
                            hover:bg-zinc-500
                            cursor-row-resize
                            transition
                            flex
                            items-center
                            justify-center
                        "
                    >
                        <div
                            className="
                                w-12
                                h-1
                                rounded-full
                                bg-zinc-400
                            "
                        />
                    </div>

                    {/* OUTPUT PANEL */}

                    <div
                        style={{
                            height: `${outputHeight}px`
                        }}
                        className="
                            bg-zinc-950
                            border-t
                            border-zinc-800
                            p-5
                            overflow-y-auto
                        "
                    >

                        <div className="flex gap-3 mb-4">

                            <button
                                onClick={() =>
                                    setActiveConsole("run")
                                }
                                className={`
                                    px-4 py-2 rounded-lg
                                    ${
                                        activeConsole === "run"
                                        ? "bg-green-600"
                                        : "bg-zinc-800"
                                    }
                                `}
                            >
                                Run Result
                            </button>

                            <button
                                onClick={() =>
                                    setActiveConsole("submit")
                                }
                                className={`
                                    px-4 py-2 rounded-lg
                                    ${
                                        activeConsole === "submit"
                                        ? "bg-blue-600"
                                        : "bg-zinc-800"
                                    }
                                `}
                            >
                                Submission Result
                            </button>

                            <button
                                onClick={() =>
                                    setActiveConsole("review")
                                }
                                className={`
                                    px-4 py-2 rounded-lg
                                    ${
                                        activeConsole === "review"
                                        ? "bg-purple-600"
                                        : "bg-zinc-800"
                                    }
                                `}
                            >
                                AI Review
                            </button>

                        </div>

                        <div className="space-y-5">

                            <div>

                                <div
                                    className={`
                                        bg-black
                                        p-4
                                        rounded-lg
                                        min-h-[180px]
                                        whitespace-pre-wrap
                                        font-medium
                                        ${
                                            activeConsole === "run"
                                            ? getStatusColor(runResult)

                                            : activeConsole === "submit"
                                            ? getStatusColor(result)

                                            : "text-gray-300"
                                        }
                                    `}
                                >

                                    {
                                        activeConsole === "run"

                                        ? (
                                            runResult ||
                                            "Click Run Code to test your solution"
                                        )

                                        : activeConsole === "submit"

                                        ? (
                                            result ||
                                            "Click Submit to judge your solution"
                                        )

                                        : (
                                            review ||
                                            "Generate an AI review after receiving a Wrong Answer, TLE, Runtime Error, or Compilation Error."
                                        )
                                    }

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