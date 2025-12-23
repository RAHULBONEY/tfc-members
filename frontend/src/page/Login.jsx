import React, { useState, useEffect } from "react";
import { auth, RecaptchaVerifier, signInWithPhoneNumber } from "../context/firebase";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import bg from "../assets/muscular.jpg";
import { Dumbbell, Flame, Zap } from "lucide-react";

const KbHome = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [verifying, setVerifying] = useState(false);

  // same behaviour as old Login
  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const setUpRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
        size: "invisible",
        callback: () => console.log("Recaptcha verified"),
      });
    }
    return window.recaptchaVerifier;
  };

  const sendOtp = async () => {
    try {
      const phone = mobile.trim();

      if (!/^[0-9]{10}$/.test(phone)) {
        alert("Enter a valid 10-digit mobile number");
        return;
      }

      const appVerifier = setUpRecaptcha();
      const result = await signInWithPhoneNumber(auth, "+91" + phone, appVerifier);
      setConfirmationResult(result);
      alert("OTP sent!");
    } catch (error) {
      console.error("sendOtp error:", error);
      alert(error.message || "Failed to send OTP");
    }
  };

  const verifyOtp = async () => {
    console.log("sss")
    try {
      if (!confirmationResult) {
        alert("No OTP request found");
        return;
      }

      if (!/^[0-9]{6}$/.test(otp)) {
        alert("Enter a valid 6-digit OTP");
        return;
      }

      setVerifying(true);
      await confirmationResult.confirm(otp); // after this, onAuthStateChanged fires and useEffect will navigate
    } catch (error) {
      console.error("verifyOtp error:", error);
      alert(error.message || "Invalid OTP");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row overflow-x-hidden">
      {/* LEFT HERO */}
      <div className="left relative md:w-1/2 p-8 md:p-12 overflow-visible md:overflow-hidden">
        <div
          className="absolute top-0 w-full h-full overflow-hidden"
          style={{ maskImage: "linear-gradient(to bottom, white 10%, transparent 50%)" }}
        >
          <div
            className="absolute inset-0 bg-cover bg-center max-w-full"
            style={{ backgroundImage: `url(${bg})` }}
          />
          <div className="absolute inset-0 bg-black/30" />
        </div>

        <div className="relative z-10">
          <div className="logo-section flex">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-black shadow-sm">
              <Dumbbell className="h-6 w-6" />
            </div>
            <div className="flex-col ml-2">
              <div className="text-2xl font-bold">TUNGSTEN</div>
              <div className="text-zinc-500 tracking-widest">FITNESS CLUB</div>
            </div>
          </div>

          <div className="motivation-text">
            <div className="md:mt-24 mt-8 w-md tracking-widest text-amber-500">
              MEMBER PORTAL
            </div>
            <div className="text-4xl md:text-6xl font-bold mt-4 md:mt-10">Unleash Your</div>
            <div className="text-4xl md:text-6xl font-bold mt-1 md:mt-4 text-amber-500">
              Potential
            </div>

            <div className="text-xl mt-6 text-zinc-500 tracking-wider md:w-2/3">
              Access your exclusive member dashboard, track progress, and book premium classes.
            </div>
          </div>

          <div className="stats mt-32 hidden md:flex">
            <div className="flex items-center">
              <Flame className="h-10 w-10 m-2 text-amber-500 bg-amber-950 p-1 rounded-lg" />
              <div className="flex-col ml-2">
                <div className="text-2xl font-bold">50K+</div>
                <div className="text-zinc-500 text-xs tracking-wider">MEMBERS</div>
              </div>
            </div>

            <div className="flex ml-6 items-center">
              <Zap className="h-9 w-9 m-2 text-amber-500 bg-amber-950 p-1 rounded-lg" />
              <div className="flex-col ml-2">
                <div className="text-2xl font-bold">200+</div>
                <div className="text-zinc-500 text-xs tracking-wider">CLASSES</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT LOGIN SIDE */}
      <div className="right relative md:w-1/2 p-8 md:p-12 overflow-hidden max-w-full">
        <div className="login-section md:mt-12 md:m-8 flex-col">
          <div className="message-section">
            <div className="text-amber-500">Secure Login</div>
            <h2 className="font-bold text-3xl mt-4">Welcome Back</h2>
            <p className="text-zinc-500 mt-4 text-lg">
              Enter your phone number to access your member account
            </p>
          </div>

          <div className="number-section mt-6">
            <label htmlFor="phone">Phone Number</label>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={mobile}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "");
                setMobile(digits.slice(0, 10));
              }}
              placeholder="Enter 10-digit number"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white mt-2"
            />

            {!confirmationResult ? (
              <button
                onClick={sendOtp}
                className="bg-amber-500 text-xl text-black p-3 w-full rounded-2xl mt-4"
              >
                Send OTP
              </button>
            ) : (
              <>
                <input
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="Enter 6-digit OTP"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white mt-4"
                />
                <button
                  onClick={verifyOtp}
                  disabled={verifying}
                  className="bg-amber-500 text-xl text-black p-3 w-full rounded-2xl mt-4 disabled:opacity-60"
                >
                  {verifying ? "Verifying..." : "Verify OTP"}
                </button>
              </>
            )}

            <div id="recaptcha-container" />
          </div>

          <div className="auth-section md:mt-12 mt-4">
            <div className="flex items-center gap-3">
              <div className="border-b flex-1 h-1 border-neutral-800" />
              <span className="text-zinc-500 md:text-sm">OR CONTINUE WITH</span>
              <div className="border-b flex-1 h-1 border-neutral-800" />
            </div>

            <div className="flex md:mt-6 mt-4 gap-2 justify-center">
              <button className="text-sm py-3 rounded-2xl bg-zinc-800 w-1/2">
                Google
              </button>
              <button className="py-3 rounded-2xl bg-zinc-800 w-1/2">
                Facebook
              </button>
            </div>
            <div className="text-zinc-500 mt-6 text-sm text-center">
              By continuing, you agree to our{" "}
              <a href="#" className="text-amber-500 hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="text-amber-500 hover:underline">
                Privacy Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KbHome;
