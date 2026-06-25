import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
    FaEye,
    FaEyeSlash,
    FaEnvelope,
    FaLock,
} from "react-icons/fa";
import { motion } from "framer-motion";

function Login() {
    // =========================
    // STATE VARIABLES
    // =========================
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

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
                    password,
                }
            );

            if (response.data === "Please verify your email first") {
                localStorage.setItem("verificationEmail", email);
                navigate("/verify");
                return;
            }

            if (
                response.data === "User Not Found" ||
                response.data === "Invalid Password"
            ) {
                setMessage(response.data);
                return;
            }

            localStorage.setItem("token", response.data);
            navigate("/problems");
        } catch (error) {
            console.log(error);
            setMessage("Invalid Credentials");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#050816] via-[#0f172a] to-[#020617] flex items-center justify-center px-4">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:45px_45px]" />
            <div className="absolute top-[-180px] left-[-150px] h-[420px] w-[420px] rounded-full bg-indigo-500/30 blur-[140px]" />
            <div className="absolute bottom-[-180px] right-[-150px] h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[150px]" />
            <div className="absolute top-1/2 left-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/15 blur-[120px]" />

            {/* Glass Card */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                whileHover={{ scale: 1.01 }}
                className="relative z-10 w-full max-w-lg rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-2xl p-12 shadow-[0_20px_80px_rgba(79,70,229,0.35)]"
            >
                <form onSubmit={handleLogin} className="space-y-6">
                    
                    {/* Logo */}
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/30">
                        <span className="text-3xl font-extrabold text-white">
                            {"</>"}
                        </span>
                    </div>

                    {/* Heading */}
                    <div className="text-center">
                        <h1 className="text-5xl font-black text-white tracking-tight">
                            Welcome Back
                        </h1>
                        <p className="mt-3 text-zinc-400 text-lg">
                            Sign in to continue solving problems.
                        </p>
                    </div>

                    {/* Email Input */}
                    <div className="relative">
                        <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                        <input
                            type="email"
                            autoComplete="email"
                            disabled={loading}
                            placeholder="Email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setMessage("");
                            }}
                            className="w-full rounded-xl border border-zinc-700 bg-zinc-900/70 pl-12 pr-4 py-4 text-white placeholder:text-zinc-500 transition-all duration-300 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-400 focus:shadow-[0_0_20px_rgba(99,102,241,0.25)]"
                        />
                    </div>

                    {/* Password Input */}
                    <div>
                        <div className="relative">
                            <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                            <input
                                type={showPassword ? "text" : "password"}
                                disabled={loading}
                                placeholder="Password"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setMessage("");
                                }}
                                className="w-full rounded-xl border border-zinc-700 bg-zinc-900/70 pl-12 pr-12 py-4 text-white placeholder:text-zinc-500 transition-all duration-300 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-400 focus:shadow-[0_0_20px_rgba(99,102,241,0.25)]"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-indigo-400 transition"
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                        
                        {/* Forgot Password */}
                        <div className="text-right mt-2">
                            <Link
                                to="/forgot-password"
                                className="text-sm text-indigo-400 hover:text-cyan-400 transition"
                            >
                                Forgot Password?
                            </Link>
                        </div>
                    </div>

                    {/* Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 py-4 font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-[0_0_35px_rgba(99,102,241,0.6)] active:scale-95 disabled:opacity-50"
                    >
                        {loading ? (
                            <div className="flex items-center justify-center gap-3">
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                Signing In...
                            </div>
                        ) : (
                            "Sign In →"
                        )}
                    </button>

                    {/* Message */}
                    {message && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                            className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-center font-semibold text-red-400"
                        >
                            ⚠️ {message}
                        </motion.div>
                    )}

                    {/* Register Link */}
                    <p className="text-center text-zinc-400">
                        Don't have an account?
                        <Link
                            to="/register"
                            className="ml-2 font-bold text-indigo-400 hover:text-cyan-400 transition"
                        >
                            Create One →
                        </Link>
                    </p>

                    {/* Footer */}
                    <div className="mt-8 text-center">
                        <p className="text-sm text-zinc-500">
                            Build • Learn • Compete
                        </p>
                        <p className="mt-1 text-xs text-zinc-600">
                            Powered by AI
                        </p>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}

export default Login;