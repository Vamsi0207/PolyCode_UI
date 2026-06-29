import {
    useEffect,
    useState
} from "react";

import axios from "axios";

import {
    useNavigate
} from "react-router-dom";

function Submissions() {

    // =========================
    // STATE
    // =========================

    const [submissions, setSubmissions] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const navigate = useNavigate();

    // =========================
    // FETCH SUBMISSIONS
    // =========================

    useEffect(() => {

        const token =
            localStorage.getItem("token");

        if(!token) {

            navigate("/login");

            return;
        }

        fetchSubmissions();

    }, []);

    const fetchSubmissions = async () => {

        try {

            const response =
                await axios.get(
     `${import.meta.env.VITE_API_URL}/api/submissions/me`,
                    {
                        headers: {
                            Authorization:
                                `Bearer ${localStorage.getItem("token")}`
                        }
                    }
                );

            console.log(response.data);

            setSubmissions(response.data);

        }

        catch(error) {

            console.log(error);
        }

        finally {

            setLoading(false);
        }
    };

    // =========================
    // LOADING
    // =========================

    if(loading) {

        return (

            <div className="min-h-screen bg-black text-white flex items-center justify-center text-3xl">

                Loading Submissions...

            </div>
        );
    }

    // =========================
    // MAIN UI
    // =========================

    return (

        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#050816] via-[#0f172a] to-[#020617] text-white">
            {/* Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:45px_45px]" />

            {/* Glow */}
            <div className="absolute top-[-180px] left-[-150px] h-[420px] w-[420px] rounded-full bg-indigo-500/20 blur-[140px]" />
            <div className="absolute bottom-[-180px] right-[-150px] h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[140px]" />

            <div className="relative z-10">

            {/* NAVBAR */}

            <header className="sticky top-0 z-50 border-b border-white/10 bg-white/5 backdrop-blur-xl">

                <div className="max-w-7xl mx-auto px-8 py-5 flex items-center justify-between">

                    <div>

                        <h1 className="text-3xl font-black tracking-tight">

                            PolyCode

                        </h1>

                        <p className="text-sm text-zinc-400">

                            AI Coding Platform

                        </p>

                    </div>

                    <button
                        onClick={() => navigate("/problems")}
                        className="
                            px-6
                            py-3
                            rounded-xl
                            bg-white/5
                            border
                            border-white/10
                            hover:border-indigo-500/40
                            transition-all
                        "
                    >

                        ← Problems

                    </button>

                </div>

            </header>

            {/* PAGE CONTENT */}

            <div className="max-w-6xl mx-auto px-8 py-10">

                <h2 className="text-5xl font-black tracking-tight">

                    Submission History

                </h2>

                <p className="text-zinc-400 mt-3">

                    Review your latest submissions.

                </p>

                <p className="text-sm text-zinc-500 mt-2 mb-10">

                    {submissions.length} submissions

                </p>

                {
                    submissions.length === 0 ? (

                        <div className="text-center py-24">

                            <div className="text-7xl mb-6">

                                📄

                            </div>

                            <h3 className="text-3xl font-bold">

                                No Submissions Yet

                            </h3>

                            <p className="text-zinc-400 mt-4">

                                Solve a problem to see your submissions here.

                            </p>

                        </div>

                    ) : (

                        <div className="space-y-5">

                            {
                                [...submissions]
                                    .sort(
                                        (a, b) =>
                                            new Date(b.submittedAt) - new Date(a.submittedAt)
                                    )
                                    .map((submission) => (

                                    <div
                                        key={submission.id}
                                        onClick={() => navigate(`/submissions/${submission.id}`)}
                                        className="
                                            group
                                            bg-white/5
                                            backdrop-blur-xl
                                            border
                                            border-white/10
                                            rounded-3xl
                                            px-7
                                            py-6
                                            cursor-pointer
                                            transition-all
                                            duration-300
                                            hover:border-indigo-500/40
                                            hover:shadow-[0_0_30px_rgba(99,102,241,.2)]
                                        "
                                    >
                                        <div className="flex items-center justify-between">

                                            <div>

                                                <h3 className="text-2xl font-bold text-white">

                                                    {
                                                        submission.problem
                                                        ?.title
                                                    }

                                                </h3>

                                                <div className="flex items-center gap-3 mt-3">

                                                    <span className="text-sm text-zinc-400">

                                                        {
                                                            submission.language
                                                        }

                                                    </span>

                                                    <span className="text-zinc-600">

                                                        •

                                                    </span>

                                                    <span className="text-sm text-zinc-500">

                                                        {
                                                            new Date(submission.submittedAt)
                                                                .toLocaleString()
                                                        }

                                                    </span>

                                                </div>

                                            </div>

                                            <span
                                                className={`px-4 py-2 rounded-full text-xs font-bold uppercase border
                                                ${
                                                    submission.verdict === "ACCEPTED"
                                                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                                        : submission.verdict === "TLE"
                                                        ? "bg-yellow-500/15 text-yellow-300 border-yellow-500/30"
                                                        : "bg-red-500/15 text-red-400 border-red-500/30"
                                                }`}
                                            >
                                                {submission.verdict}
                                            </span>
                                        </div>

                                    </div>
                                ))
                            }

                        </div>
                    )
                }

            </div>
            </div>

        </div>
    );
}

export default Submissions;
