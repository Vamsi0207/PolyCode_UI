import { useState } from "react";

import axios from "axios";

import {
    Link,
    useNavigate
} from "react-router-dom";

import { FaEye, FaEyeSlash } from "react-icons/fa";

function Register() {

    const [username, setUsername] =
        useState("");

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

   

    const navigate = useNavigate();
    const handleRegister = async (e) => {

    e.preventDefault();

    if (!username.trim()) {

        setMessage(
            "Username is required"
        );

        return;
    }

    if (!email.trim()) {

        setMessage(
            "Email is required"
        );

        return;
    }

    const emailRegex =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {

        setMessage(
            "Please enter a valid email"
        );

        return;
    }

    if (!password.trim()) {

        setMessage(
            "Password is required"
        );

        return;
    }

    if (password.length < 6) {

        setMessage(
            "Password must be at least 6 characters"
        );

        return;
    }

    setLoading(true);

    try {

        const response =
            await axios.post(
                 `${import.meta.env.VITE_API_URL}/api/auth/register`,
                {
                    username,
                    email,
                    password
                }
            );

        console.log(response.data);

        setMessage(response.data);

        if (
            response.data ===
            "Verification code sent to email"
        ) {

            localStorage.setItem(
                "verificationEmail",
                email
            );

            setTimeout(() => {

                navigate("/verify");

            }, 1500);
        }

    } catch(error) {

        console.log(error);

        if (
            error.response &&
            error.response.data
        ) {

            setMessage(
                error.response.data
            );

        } else {

            setMessage(
                "Registration Failed"
            );
        }

    } finally {

        setLoading(false);
    }
};
    return (

        <div className="min-h-screen bg-black flex items-center justify-center">

            <form
                onSubmit={handleRegister}
                className="bg-zinc-900 p-8 rounded-xl w-96 space-y-4 shadow-lg"
            >

                <h1 className="text-white text-3xl font-bold text-center">

                    Register

                </h1>

                <input
                    type="text"
                    placeholder="Enter Username"
                    value={username}
                    onChange={(e) =>
                        setUsername(e.target.value)
                    }
                    className="w-full p-3 rounded bg-zinc-800 text-white outline-none"
                />

                <input
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) =>
                        setEmail(e.target.value)
                    }
                    className="w-full p-3 rounded bg-zinc-800 text-white outline-none"
                />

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

            

                <button
                   type="submit"
              disabled={loading}
              className="
             w-full
              bg-green-600
                    hover:bg-green-700
              text-white
              p-3
              rounded
              disabled:bg-green-800
             disabled:cursor-not-allowed
                  ">

                 {
                 loading
            ? "Sending Verification Email..."
            : "Register"
             }

            </button>

                <p className="text-center text-white">

                    {message}

                </p>

                <p className="text-center text-gray-400">

                    Already have an account?

                    <Link
                        to="/login"
                        className="text-blue-500 ml-2"
                    >
                        Login
                    </Link>

                </p>

            </form>

        </div>
    );
}

export default Register;