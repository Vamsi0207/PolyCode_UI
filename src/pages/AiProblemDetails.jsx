import { useLocation, useNavigate } from "react-router-dom";

function AIProblemDetails() {

    const navigate = useNavigate();

    const { state } = useLocation();

    const problem = state?.problem;

    if (!problem) {

        return (

            <div className="min-h-screen flex items-center justify-center bg-[#050816] text-white">

                AI Problem not found

            </div>

        );
    }

    return (

        <div className="min-h-screen bg-[#050816] text-white">

            <div className="max-w-6xl mx-auto py-10 px-8">

                <button
                    onClick={() => navigate("/generate-problem")}
                    className="mb-8 text-zinc-400 hover:text-white"
                >
                    ← Back
                </button>

                <h1 className="text-5xl font-black">

                    {problem.title}

                </h1>

                <div className="flex gap-3 mt-5">

                    <span className="px-4 py-2 rounded-full bg-indigo-500/20 text-indigo-300">

                        {problem.topic}

                    </span>

                    <span className="px-4 py-2 rounded-full bg-emerald-500/20 text-emerald-300">

                        {problem.difficulty}

                    </span>

                </div>

                <div className="mt-10 rounded-3xl bg-white/5 border border-white/10 p-8">

                    <h2 className="text-2xl font-bold mb-5">

                        Description

                    </h2>

                    <pre className="whitespace-pre-wrap font-sans text-zinc-300">

                        {problem.description}

                    </pre>

                </div>

                <div className="mt-8 rounded-3xl bg-white/5 border border-white/10 p-8">

                    <h2 className="text-2xl font-bold mb-5">

                        Constraints

                    </h2>

                    <pre className="whitespace-pre-wrap font-sans text-zinc-300">

                        {problem.constraints}

                    </pre>

                </div>

                <div className="mt-8 rounded-3xl bg-white/5 border border-white/10 p-8">

                    <h2 className="text-2xl font-bold mb-5">

                        Examples

                    </h2>

                    <pre className="whitespace-pre-wrap font-sans text-zinc-300">

                        {problem.examples}

                    </pre>

                </div>

                <div className="mt-10">

                    <button
                        onClick={() =>
                            navigate("/problems", {
                                state: {
                                    aiProblem: problem
                                }
                            })
                        }
                        className="px-10 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-400 font-bold"
                    >
                        🚀 Start Solving
                    </button>

                </div>

            </div>

        </div>

    );
};

export default AIProblemDetails;