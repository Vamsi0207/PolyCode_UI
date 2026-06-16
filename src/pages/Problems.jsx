import {
    useEffect,
    useState,
} from "react";

import axios from "axios";

import {
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";

function Problems() {

    const [problems, setProblems] = useState([]);
    const [loading, setLoading] = useState(true);

    const [difficulty, setDifficulty] = useState("");
    const [topic, setTopic] = useState("");

    const [remainingAttempts, setRemainingAttempts] =
        useState(
            Number(
                localStorage.getItem(
                    "remainingAttempts"
                ) || 3
            )
        );

    const navigate = useNavigate();
    const location = useLocation();

    // =========================
    // FETCH PROBLEMS
    // =========================

    const fetchFilteredProblems =
        async () => {

            try {

                const response =
                    await axios.get(
                        `${import.meta.env.VITE_API_URL}/api/problems/filter`,
                        {
                            params: {
                                difficulty:
                                    difficulty || undefined,
                                topic:
                                    topic || undefined
                            },
                            headers: {
                                Authorization:
                                    `Bearer ${localStorage.getItem("token")}`
                            }
                        }
                    );

                setProblems(response.data);

            } catch (error) {

                console.log(error);

            } finally {

                setLoading(false);
            }
        };

    // =========================
    // FETCH AI ATTEMPTS
    // =========================

    const fetchAttempts =
        async () => {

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

                localStorage.setItem(
                    "remainingAttempts",
                    response.data.remainingAttempts
                );

            } catch (error) {

                console.log(
                    "Failed to fetch attempts"
                );

                console.log(error);
            }
        };

    // =========================
    // EFFECTS
    // =========================

    useEffect(() => {

        const token =
            localStorage.getItem("token");

        if (!token) {

            navigate("/login");
            return;
        }

        fetchFilteredProblems();

    }, []);

    useEffect(() => {

        fetchAttempts();

    }, [location.pathname]);

    useEffect(() => {

        fetchFilteredProblems();

    }, [difficulty, topic]);

    // =========================
    // LOGOUT
    // =========================

    const handleLogout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("userId");

        navigate("/login");
    };

    // =========================
    // LOADING
    // =========================

    if (loading) {

        return (
            <div className="
                min-h-screen
                bg-black
                text-white
                flex
                items-center
                justify-center
                text-3xl
            ">
                Loading Problems...
            </div>
        );
    }

    return (

        <div className="min-h-screen bg-black text-white">

            {/* NAVBAR */}

            <div className="
                flex
                items-center
                justify-between
                p-6
                border-b
                border-zinc-800
            ">

                <h1 className="
                    text-3xl
                    font-bold
                ">
                    PolyCode
                </h1>

                <div className="
                    flex
                    items-center
                    gap-4
                ">

                    <button
                        onClick={() =>
                            navigate("/submissions")
                        }
                        className="
                            bg-blue-600
                            hover:bg-blue-700
                            px-4
                            py-2
                            rounded-lg
                        "
                    >
                        Submissions
                    </button>

                    <button
                        onClick={() =>
                            navigate("/generate-problem")
                        }
                        className="
                            bg-green-600
                            hover:bg-green-700
                            px-4
                            py-2
                            rounded-lg
                        "
                    >
                        AI Generate
                    </button>

                    <button
                        onClick={() =>
                            navigate("/dashboard")
                        }
                        className="
                            bg-purple-600
                            hover:bg-purple-700
                            px-4
                            py-2
                            rounded-lg
                        "
                    >
                        Dashboard
                    </button>

                    <div className="
                        bg-zinc-800
                        px-4
                        py-2
                        rounded-lg
                        text-sm
                        font-medium
                    ">
                        AI Turns Left :
                        {" "}
                        {remainingAttempts}/3
                    </div>

                    <button
                        onClick={handleLogout}
                        className="
                            bg-red-600
                            hover:bg-red-700
                            px-4
                            py-2
                            rounded-lg
                        "
                    >
                        Logout
                    </button>

                </div>

            </div>

            {/* CONTENT */}

            <div className="p-10">

                <h2 className="
                    text-4xl
                    font-bold
                    mb-8
                ">
                    Problems
                </h2>

                {/* FILTERS */}

                <div className="
                    flex
                    gap-4
                    mb-8
                ">

                    <select
                        value={difficulty}
                        onChange={(e) =>
                            setDifficulty(
                                e.target.value
                            )
                        }
                        className="
                            bg-zinc-800
                            text-white
                            p-3
                            rounded
                        "
                    >
                        <option value="">
                            All Difficulties
                        </option>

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

                    <select
                        value={topic}
                        onChange={(e) =>
                            setTopic(
                                e.target.value
                            )
                        }
                        className="
                            bg-zinc-800
                            text-white
                            p-3
                            rounded
                        "
                    >

                        <option value="">
                            All Topics
                        </option>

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

                {/* EMPTY */}

                {
                    problems.length === 0 && (

                        <p className="
                            text-gray-400
                            text-xl
                        ">
                            No Problems Found
                        </p>
                    )
                }

                {/* LIST */}

                <div className="space-y-5">

                    {
                        problems.map(
                            (problem) => (

                                <Link
                                    key={problem.id}
                                    to={`/problems/${problem.id}`}
                                >

                                    <div className="
                                        bg-zinc-900
                                        p-6
                                        rounded-2xl
                                        border
                                        border-zinc-800
                                        hover:border-blue-500
                                        hover:scale-[1.01]
                                        transition
                                        cursor-pointer
                                    ">

                                        <div className="
                                            flex
                                            items-center
                                            justify-between
                                        ">

                                            <div>

                                                <h3 className="
                                                    text-2xl
                                                    font-bold
                                                ">
                                                    {problem.title}
                                                </h3>

                                                <p className="
                                                    text-gray-400
                                                    mt-3
                                                    max-w-4xl
                                                ">
                                                    {
                                                        problem.description
                                                    }
                                                </p>

                                            </div>

                                            <span
                                                className={`
                                                    px-4
                                                    py-2
                                                    rounded-lg
                                                    text-sm
                                                    font-semibold
                                                    text-white
                                                    ${
                                                        problem.difficulty === "EASY"
                                                            ? "bg-green-600"
                                                            : problem.difficulty === "MEDIUM"
                                                            ? "bg-yellow-600"
                                                            : "bg-red-600"
                                                    }
                                                `}
                                            >
                                                {
                                                    problem.difficulty
                                                }
                                            </span>

                                        </div>

                                    </div>

                                </Link>
                            )
                        )
                    }

                </div>

            </div>

        </div>
    );
}

export default Problems;