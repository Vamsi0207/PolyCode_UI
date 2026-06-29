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

        <div className="min-h-screen bg-black text-white">

            {/* NAVBAR */}

            <div className="flex items-center justify-between p-6 border-b border-zinc-800">

                <h1 className="text-3xl font-bold">

                    PolyCode

                </h1>

                <button
                    onClick={() => navigate("/problems")}
                    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"
                >

                    Problems

                </button>

            </div>

            {/* PAGE CONTENT */}

            <div className="p-10">

                <h2 className="text-4xl font-bold mb-10">

                    Submission History

                </h2>

                {
                    submissions.length === 0 ? (

                        <div className="text-gray-400 text-xl">

                            No submissions found

                        </div>

                    ) : (

                        <div className="space-y-5">

                            {
                                submissions.map((submission) => (

                                    <div
                                        key={submission.id}
                                        onClick={() => navigate(`/submissions/${submission.id}`)}
                                        className="
                                            bg-zinc-900
                                            border
                                            border-zinc-800
                                            rounded-2xl
                                            p-6
                                            cursor-pointer
                                            transition-all
                                            duration-300
                                            hover:border-indigo-500
                                            hover:shadow-[0_0_25px_rgba(99,102,241,0.25)]
                                        "
                                    >
                                        <div className="flex items-center justify-between">

                                            <div>

                                                <h3 className="text-2xl font-bold">

                                                    {
                                                        submission.problem
                                                        ?.title
                                                    }

                                                </h3>

                                                <p className="text-gray-400 mt-2">

                                                    {
                                                        submission.language
                                                    }

                                                </p>

                                            </div>

                                            <span
                                                className={`px-4 py-2 rounded-xl text-sm font-bold
                                                ${
                                                    submission.verdict === "ACCEPTED"
                                                        ? "bg-green-600"
                                                        : submission.verdict === "TLE"
                                                        ? "bg-yellow-600"
                                                        : "bg-red-600"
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
    );
}

export default Submissions;
