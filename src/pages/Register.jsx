import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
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

            if (response.data === "Registration successful") {
                setIsSuccess(true);
                setMessage("Registration successful! Redirecting...");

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
            {/* Glow Effects */}
            <div className="absolute top-[-180px] left-[-150px] h-[420px] w-[420px] rounded-full bg-indigo-500/30 blur-[140px]" />
            <div className="absolute bottom-[-180px] right-[-150px] h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[150px]" />
            <div className="absolute top-1/2 left-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/15 blur-[120px]" />

            <motion.div
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl p-10 shadow-[0_0_60px_rgba(99,102,241,0.25)]"
            >
                <form onSubmit={handleRegister} className="space-y-4">
                    {/* Logo */}
                    <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/30">
                        <span className="text-3xl font-bold text-white">P</span>
                    </div>

                    {/* Heading */}
                    <div className="text-center mb-8">
                        <h1 className="text-4xl font-extrabold text-white">
                            Create Account
                        </h1>
                        <p className="mt-2 text-zinc-400">
                            Join PolyCode and level up your coding journey.
                        </p>
                    </div>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="h-px bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
                    </div>

                    {/* Inputs */}
                    <input
                        type="text"
                        placeholder="Enter Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full rounded-xl border border-zinc-700 bg-zinc-900/70 px-4 py-3.5 text-white placeholder:text-zinc-500 transition-all duration-300 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-400"
                    />

                    <input
                        type="email"
                        placeholder="Enter Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-zinc-700 bg-zinc-900/70 px-4 py-3.5 text-white placeholder:text-zinc-500 transition-all duration-300 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-400"
                    />

                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-xl border border-zinc-700 bg-zinc-900/70 px-4 py-3.5 text-white placeholder:text-zinc-500 transition-all duration-300 outline-none pr-12 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-400"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-indigo-400 transition"
                        >
                            {showPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>

                    {/* Register Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="group w-full rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 py-3.5 font-semibold text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)] active:scale-95 disabled:opacity-50"
                    >
                        {loading ? (
                            <div className="flex items-center justify-center gap-3">
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                Creating Account...
                            </div>
                        ) : (
                            "Create Account"
                        )}
                    </button>

                    {/* Success / Error Message */}
                    {message && (
                        <div
                            className={`rounded-xl border p-3 text-center font-medium transition-all ${
                                isSuccess
                                    ? "border-green-500/30 bg-green-500/10 text-green-400"
                                    : "border-red-500/30 bg-red-500/10 text-red-400"
                            }`}
                        >
                            {message}
                        </div>
                    )}

                    {/* Login Link */}
                    <p className="text-center text-zinc-400">
                        Already have an account?
                        <Link
                            to="/login"
                            className="ml-2 font-semibold text-indigo-400 hover:text-indigo-300 transition"
                        >
                            Sign In
                        </Link>
                    </p>

                    {/* Footer */}
                    <p className="mt-6 text-center text-xs text-zinc-500">
                        Secure authentication powered by PolyCode
                    </p>
                </form>
            </motion.div>
        </div>
    );
}

export default Register;