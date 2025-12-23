import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Dumbbell, Flame, Zap } from "lucide-react";

import PhoneInput from "../components/login/Phone-Input";
import OTPVerification from "@/components/login/OTPVerification";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";

import bg from "../assets/muscular.jpg";

const LoginPage = () => {
    const navigate = useNavigate();
    const { user, login } = useAuth();
    const { theme } = useTheme();

    const [step, setStep] = useState("phone");
    const [phoneNumber, setPhoneNumber] = useState("");


    useEffect(() => {
        if (user) {
            navigate("/dashboard", { replace: true });
        }
    }, [user, navigate]);

    const handlePhoneSubmit = (phone) => {
        setPhoneNumber(phone);
        setStep("otp");
    };

    const handleBack = () => {
        setStep("phone");
    };

    const onLoginSuccess = async (userData, token) => {

        await login();
    };

    return (
        <div className="min-h-screen flex flex-col lg:flex-row bg-black text-white">
            {/* LEFT: Branding + Image */}
            <div className="relative lg:w-1/2 bg-background overflow-hidden">
                {/* Background image */}
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${bg})` }}
                />
                {/* Dark overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40" />

                <div className="relative z-10 flex flex-col justify-between h-full p-8 lg:p-12 min-h-[40vh] lg:min-h-screen">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-amber-500 flex items-center justify-center">
                            <Dumbbell className="w-7 h-7 text-black" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">TUNGSTEN</h1>
                            <p className="text-xs tracking-[0.3em] text-zinc-400 uppercase">
                                FITNESS CLUB
                            </p>
                        </div>
                    </div>

                    {/* Hero Text */}
                    <div className="space-y-6 py-8 lg:py-0">
                        <p className="text-sm tracking-[0.25em] text-amber-500 uppercase font-medium">
                            Member Portal
                        </p>
                        <h2 className="text-4xl lg:text-6xl font-bold leading-tight text-balance">
                            Unleash Your
                            <br />
                            <span className="text-amber-500">Potential</span>
                        </h2>
                        <p className="text-zinc-400 text-lg max-w-md leading-relaxed">
                            Access your exclusive member dashboard, track progress, and book
                            premium classes.
                        </p>
                    </div>

                    {/* Stats */}
                    <div className="hidden lg:flex gap-8">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-zinc-900 flex items-center justify-center">
                                <Flame className="w-5 h-5 text-amber-500" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">50K+</p>
                                <p className="text-xs text-zinc-500 uppercase tracking-wider">
                                    Members
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-zinc-900 flex items-center justify-center">
                                <Zap className="w-5 h-5 text-amber-500" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">200+</p>
                                <p className="text-xs text-zinc-500 uppercase tracking-wider">
                                    Classes
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT: Login Form */}
            <div className="lg:w-1/2 flex items-center justify-center p-8 lg:p-12 bg-zinc-950">
                <div className="w-full max-w-md">
                    {step === "phone" ? (
                        <PhoneInput onSubmit={handlePhoneSubmit} />
                    ) : (
                        <OTPVerification
                            phoneNumber={phoneNumber}
                            onBack={handleBack}
                            onSuccess={onLoginSuccess}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
