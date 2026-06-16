import { useState } from "react";

import axios from "axios";

import { Link, useNavigate} from "react-router-dom";

import { FaEye, FaEyeSlash } from "react-icons/fa";

function Login() {

    // =========================
    // STATE VARIABLES
    // =========================

    const navigate = useNavigate();

    const [email, setEmail] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [message, setMessage] =
        useState("");

    const [loading, setLoading] =
        useState(false);

        const [showPassword, setShowPassword] =
    useState(false);

    // =========================
    // LOGIN FUNCTION
    // =========================

    const handleLogin = async (e) => {

        e.preventDefault();

        setLoading(true);

        setMessage("");

        try {

            const response = await axios.post(
   `${import.meta.env.VITE_API_URL}/api/auth/login`,
    {
        email,
        password
    }
);

if(
    response.data ===
    "Please verify your email first"
) {

    localStorage.setItem(
        "verificationEmail",
        email
    );

    navigate("/verify");

    return;
}

if(
    response.data === "User Not Found" ||
    response.data === "Invalid Password"
) {

    setMessage(response.data);

    return;
}

localStorage.setItem(
    "token",
    response.data
);

navigate("/problems");

        }

        catch (error) {

            console.log(error);

            setMessage(
                "Invalid Credentials"
            );
        }

        finally {

            setLoading(false);
        }
    };

    return (

        <div className="min-h-screen bg-black flex items-center justify-center">

            <form
                onSubmit={handleLogin}
                className="bg-zinc-900 p-8 rounded-2xl w-96 space-y-5 shadow-2xl"
            >

                {/* TITLE */}

                <div className="text-center">

                    <h1 className="text-white text-4xl font-bold">

                        PolyCode

                    </h1>

                    <p className="text-gray-400 mt-2">

                        Login to continue

                    </p>

                </div>

                {/* EMAIL INPUT */}

                <div>

                    <label className="text-gray-300 text-sm">

                        Email

                    </label>

                    <input
                        type="email"
                        placeholder="Enter Email"
                        value={email}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                        className="w-full mt-2 p-3 rounded-lg bg-zinc-800 text-white outline-none border border-zinc-700 focus:border-blue-500"
                    />

                </div>

                {/* PASSWORD INPUT */}

               <div className="relative">

    <input
        type={
            showPassword
                ? "text"
                : "password"
        }
        placeholder="Enter Password"
        value={password}
        onChange={(e) =>
            setPassword(e.target.value)
        }
        className="w-full p-3 rounded bg-zinc-800 text-white outline-none pr-12"
    />

    <button
        type="button"
        onClick={() =>
            setShowPassword(
                !showPassword
            )
        }
        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
    >

        {
            showPassword
                ? <FaEyeSlash />
                : <FaEye />
        }

    </button>

</div>

                {/* LOGIN BUTTON */}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg transition font-semibold"
                >

                    {
                        loading
                        ? "Logging In..."
                        : "Login"
                    }

                </button>

                {/* MESSAGE */}

                {
                    message && (

                        <p
                            className={`text-center text-sm ${
                                message === "Login Successful"
                                ? "text-green-500"
                                : "text-red-500"
                            }`}
                        >

                            {message}

                        </p>
                    )
                }

                {/* REGISTER LINK */}

                <p className="text-center text-gray-400">

                    Don't have an account?

                    <Link
                        to="/register"
                        className="text-blue-500 ml-2 hover:underline"
                    >

                        Register

                    </Link>

                </p>

            </form>

        </div>
    );
}

export default Login;

