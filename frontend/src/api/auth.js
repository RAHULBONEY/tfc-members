const BASE_URL = import.meta.env.VITE_BASE_URL;
console.log(BASE_URL)
export async function sendOtp(phone) {
  const res = await fetch(`${BASE_URL}/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone }),
  });
  return await res.json();
}

export async function verifyOtp(phone, otp) {
  const res = await fetch(`${BASE_URL}/auth/verify-otp`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, otp }),
  });
  return await res.json();
}
