import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
    FaEye,
    FaEyeSlash,
    FaUser,
    FaEnvelope,
    FaLock,
    FaCheckCircle,
    FaExclamationCircle,
} from "react-icons/fa";
import { motion } from "framer-motion";

function Register() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!username.trim()) {
            setIsSuccess(false);
            setMessage("Username is required");
            return;
        }

        if (!email.trim()) {
            setIsSuccess(false);
            setMessage("Email is required");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setIsSuccess(false);
            setMessage("Please enter a valid email");
            return;
        }

        if (!password.trim()) {
            setIsSuccess(false);
            setMessage("Password is required");
            return;
        }

        if (password.length < 6) {
            setIsSuccess(false);
            setMessage("Password must be at least 6 characters");
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/auth/register`,
                {
                    username,
                    email,
                    password,
                }
            );

            console.log(response.data);

            if (response.data.toLowerCase().includes("successful")) {
                setIsSuccess(true);
                setMessage("Registration Successful! Redirecting to Login...");

                setTimeout(() => {
                    navigate("/login");
                }, 1500);
            } else {
                setIsSuccess(false);
                setMessage(response.data);
            }
        } catch (error) {
            console.log(error);
            setIsSuccess(false);

            if (error.response && error.response.data) {
                setMessage(error.response.data);
            } else {
                setMessage("Registration Failed");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#050816] via-[#0f172a] to-[#020617] flex items-center justify-center px-4">
            {/* Grid Background */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:45px_45px]" />

            {/* Glow Effects */}
            <div className="absolute top-[-180px] left-[-150px] h-[420px] w-[420px] rounded-full bg-indigo-500/30 blur-[140px]" />
            <div className="absolute bottom-[-180px] right-[-150px] h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[150px]" />
            <div className="absolute top-1/2 left-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/15 blur-[120px]" />
            <div className="absolute top-1/4 right-1/4 h-80 w-80 rounded-full bg-pink-500/10 blur-[120px]" />

            <motion.div
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                whileHover={{ scale: 1.01, y: -2 }}
                className="relative z-10 w-full max-w-[470px] rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl p-9 shadow-[0_25px_90px_rgba(79,70,229,0.28)]"
            >
                <form onSubmit={handleRegister} className="space-y-6">
                    {/* Logo */}
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/30">
                        <span className="text-2xl font-extrabold text-white tracking-wider">
                            {"</>"}
                        </span>
                    </div>

                    {/* Heading */}
                    <div className="text-center mb-6">
                        <h1 className="text-4xl font-black text-white tracking-tight">
                            Create Account
                        </h1>
                        <p className="mt-2 text-zinc-400 text-base">
                            Join{" "}
                            <span className="text-indigo-400 font-semibold">
                                PolyCode
                            </span>{" "}
                            and start your competitive programming journey.
                        </p>
                    </div>

                    {/* Divider */}
                    <div className="relative my-4">
                        <div className="h-px bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
                    </div>

                    {/* Inputs */}
                    <div className="relative">
                        <FaUser className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500" />
                        <input
                            type="text"
                            placeholder="Username"
                            autoComplete="username"
                            value={username}
                            disabled={loading}
                            onChange={(e) => {
                                setUsername(e.target.value);
                                setMessage("");
                            }}
                            className="w-full rounded-xl border border-zinc-700 bg-zinc-900/70 pl-12 pr-4 py-3.5 text-white placeholder:text-zinc-500 transition-all duration-300 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-400 focus:shadow-[0_0_20px_rgba(99,102,241,0.25)]"
                        />
                    </div>

                    <div className="relative">
                        <FaEnvelope className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500" />
                        <input
                            type="email"
                            placeholder="Email"
                            autoComplete="email"
                            value={email}
                            disabled={loading}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setMessage("");
                            }}
                            className="w-full rounded-xl border border-zinc-700 bg-zinc-900/70 pl-12 pr-4 py-3.5 text-white placeholder:text-zinc-500 transition-all duration-300 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-400 focus:shadow-[0_0_20px_rgba(99,102,241,0.25)]"
                        />
                    </div>

                    <div className="relative">
                        <FaLock className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500" />
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            autoComplete="new-password"
                            value={password}
                            disabled={loading}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setMessage("");
                            }}
                            className="w-full rounded-xl border border-zinc-700 bg-zinc-900/70 pl-12 pr-12 py-3.5 text-white placeholder:text-zinc-500 transition-all duration-300 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-400 focus:shadow-[0_0_20px_rgba(99,102,241,0.25)]"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-indigo-400 transition"
                        >
                            {showPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>

                    {/* Register Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 py-3.5 font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:scale-[1.015] hover:shadow-[0_0_35px_rgba(99,102,241,0.6)] active:scale-95 disabled:opacity-50"
                    >
                        {loading ? (
                            <div className="flex items-center justify-center gap-3">
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                Creating your account...
                            </div>
                        ) : (
                            "Create Your Account →"
                        )}
                    </button>

                    {/* Success / Error Message */}
                    {message && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                            className={`rounded-xl border px-4 py-3 font-semibold ${
                                isSuccess
                                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                                    : "border-red-500/40 bg-red-500/10 text-red-400"
                            }`}
                        >
                            <div className="flex items-center justify-center gap-2">
                                {isSuccess ? (
                                    <FaCheckCircle className="text-emerald-400" />
                                ) : (
                                    <FaExclamationCircle className="text-red-400" />
                                )}
                                <span>{message}</span>
                            </div>
                        </motion.div>
                    )}

                    {/* Login Link */}
                    <p className="text-center text-zinc-400">
                        Already have an account?
                        <Link
                            to="/login"
                            className="ml-2 font-bold text-indigo-400 hover:text-cyan-400 transition duration-300"
                        >
                            Sign In →
                        </Link>
                    </p>

                    {/* Footer */}
                    <div className="mt-8 text-center">
                        <p className="text-sm text-zinc-500">
                            Build • Learn • Compete
                        </p>
                        <p className="mt-1 text-xs text-zinc-600">
                            AI-Powered Competitive Programming Platform
                        </p>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}

export default Register;