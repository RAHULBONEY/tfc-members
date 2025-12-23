import React, { useState, useEffect } from "react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import bg from "../assets/muscular.jpg";
import { Dumbbell, Flame, Zap } from "lucide-react";
import { sendOtp, verifyOtp } from "../api/auth";

const KbHome = () => {
  const { theme } = useTheme();
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");

  const [otpSent, setOtpSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);


  const handleSendOtp = async () => {
    const phone = mobile.trim();
    if (!/^[0-9]{10}$/.test(phone)) {
      alert("Enter a valid 10-digit mobile number");
      return;
    }

    setSending(true);
    try {
      const res = await sendOtp(phone);

      if (res.success) {
        setOtpSent(true);
        alert(res.message);
      } else {
        alert(res.message);
      }
    } catch (error) {
      console.error("Send OTP Error", error);
      alert("Server error. Check console.");
    } finally {
      setSending(false);
    }
  };


  const handleVerifyOtp = async () => {
    if (!/^[0-9]{6}$/.test(otp)) {
      alert("Enter a valid 6-digit OTP");
      return;
    }

    setVerifying(true);
    try {
      const res = await verifyOtp(mobile, Number(otp));

      if (res.success) {

        login(res.user, res.token);
        navigate("/dashboard");
      } else {
        alert(res.message);
      }
    } catch (error) {
      console.error("Verify OTP Error", error);
      alert("Verification failed.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row overflow-x-hidden">
      {/* LEFT HERO (Unchanged) */}
      <div className="left relative md:w-1/2 p-8 md:p-12 overflow-visible md:overflow-hidden">
        <div className="absolute top-0 w-full h-full overflow-hidden" style={{ maskImage: "linear-gradient(to bottom, white 10%, transparent 50%)" }}>
          <div className="absolute inset-0 bg-cover bg-center max-w-full" style={{ backgroundImage: `url(${bg})` }} />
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
            <div className="md:mt-24 mt-8 w-md tracking-widest text-amber-500">MEMBER PORTAL</div>
            <div className="text-4xl md:text-6xl font-bold mt-4 md:mt-10">Unleash Your</div>
            <div className="text-4xl md:text-6xl font-bold mt-1 md:mt-4 text-amber-500">Potential</div>
            <div className="text-xl mt-6 text-zinc-500 tracking-wider md:w-2/3">
              Access your exclusive member dashboard, track progress, and book premium classes.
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
              disabled={otpSent}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "");
                setMobile(digits.slice(0, 10));
              }}
              placeholder="Enter 10-digit number"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white mt-2 disabled:opacity-50"
            />

            {!otpSent ? (
              <button
                onClick={handleSendOtp}
                disabled={sending}
                className="bg-amber-500 text-xl text-black p-3 w-full rounded-2xl mt-4 disabled:opacity-60"
              >
                {sending ? "Sending OTP..." : "Send OTP"}
              </button>
            ) : (
              <>
                <input
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white mt-4"
                />
                <button
                  onClick={handleVerifyOtp}
                  disabled={verifying}
                  className="bg-amber-500 text-xl text-black p-3 w-full rounded-2xl mt-4 disabled:opacity-60"
                >
                  {verifying ? "Verifying..." : "Verify OTP"}
                </button>
                <p className="text-xs text-green-400 mt-2">
                  OTP sent to +91{mobile}
                </p>
                <button
                  onClick={() => { setOtpSent(false); setOtp(""); }}
                  className="text-xs text-zinc-500 mt-4 hover:text-white underline"
                >
                  Change Number
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default KbHome;
