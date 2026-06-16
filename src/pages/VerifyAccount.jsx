import {
    useEffect,
    useState
} from "react";

import axios from "axios";

import {
    useNavigate
} from "react-router-dom";

function VerifyAccount() {

    const navigate = useNavigate();

    const [email] =
        useState(
            localStorage.getItem(
                "verificationEmail"
            ) || ""
        );

    const [code, setCode] =
        useState("");

    const [message, setMessage] =
        useState("");

    const [secondsLeft, setSecondsLeft] =
        useState(59);

    const [remainingResends, setRemainingResends] =
        useState(3);

    const [hasResent, setHasResent] =
    useState(false);

    // =========================
    // TIMER
    // =========================

    useEffect(() => {

        if(secondsLeft <= 0) {
            return;
        }

        const timer =
            setInterval(() => {

                setSecondsLeft(
                    prev => prev - 1
                );

            }, 1000);

        return () => clearInterval(timer);

    }, [secondsLeft]);

    // =========================
    // VERIFY ACCOUNT
    // =========================

    const handleVerify = async () => {

        try {

            const response =
                await axios.post(
                    `${import.meta.env.VITE_API_URL}/api/auth/verify`,
                    {
                        email,
                        code
                    }
                );

            setMessage(
                response.data
            );

            if(
                response.data ===
                "Account verified successfully"
            ) {

                localStorage.removeItem(
                    "verificationEmail"
                );

                setTimeout(() => {

                    navigate("/login");

                }, 1500);
            }

        }

        catch(error) {

            console.log(error);

            setMessage(
                "Verification Failed"
            );
        }
    };

    // =========================
    // RESEND CODE
    // =========================

    const handleResend = async () => {

        if(
            remainingResends <= 0
        ) {

            setMessage(
                "Maximum resend attempts reached."
            );

            return;
        }

        try {

            const response =
                await axios.post(
                    `${import.meta.env.VITE_API_URL}/api/auth/resend-code`,
                    {
                        email
                    }
                );

            setMessage(
                response.data
            );

            if(
                response.data.includes(
                    "Verification code sent"
                )
                
            ) {

                setHasResent(true);

                setRemainingResends(
                    prev => prev - 1
                );

                setSecondsLeft(59);
            }

        }

        catch(error) {

            console.log(error);

            setMessage(
                "Failed to resend code"
            );
        }
    };

    return (

        <div className="min-h-screen bg-black flex items-center justify-center">

            <div className="bg-zinc-900 p-8 rounded-xl w-96 space-y-5 shadow-lg">

                <h1 className="text-white text-3xl font-bold text-center">

                    Verify Account

                </h1>

                <p className="text-gray-400 text-center text-sm">

                    Verification code sent to

                    <br />

                    {email}

                </p>

                <input
                    type="text"
                    placeholder="Enter Verification Code"
                    value={code}
                    onChange={(e) =>
                        setCode(
                            e.target.value
                        )
                    }
                    className="w-full p-3 rounded bg-zinc-800 text-white outline-none"
                />

                <button
                    onClick={handleVerify}
                    className="w-full bg-green-600 hover:bg-green-700 text-white p-3 rounded"
                >

                    Verify

                </button>

                <div className="text-center">

                    {
                        secondsLeft > 0 ? (

                            <p className="text-gray-400">

                                Resend available in {" "}
                                {secondsLeft}s

                            </p>

                        ) : (

                            <button
                                onClick={handleResend}
                                disabled={
                                    remainingResends <= 0
                                }
                                className="
                                    text-blue-500
                                    hover:text-blue-400
                                    disabled:text-gray-600
                                "
                            >

                                Resend Code

                            </button>

                        )
                    }

                </div>

               {
    hasResent && (

        <p className="text-center text-yellow-400">

            Remaining Resends:
            {" "}
            {remainingResends}

        </p>

    )
}

                <p className="text-center text-white">

                    {message}

                </p>

            </div>

        </div>
    );
}

export default VerifyAccount;