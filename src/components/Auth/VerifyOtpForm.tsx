'use client'

import axios from "axios";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function VerifyOtpForm() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const email = searchParams.get("email")
  const mobile = searchParams.get("mobile")

  const identifier = Boolean(email) === Boolean(mobile)
    ? null
    : email ? "email" : mobile ? "mobile" : null

  const value = identifier === "email"
    ? email : identifier === "mobile" ? mobile : null

  const [verificationCode, setVerificationCode] = useState("")
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState("")

  const handleVerifyOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setErrors("")

    const code = verificationCode.trim();

    if (!/^\d{6}$/.test(code)) {
      setErrors("Enter a valid 6-digit OTP.");
      return;
    }

    if (!identifier || !value) {
      setErrors("Invalid verification session. Please try again.")
      return
    }

    try {
      setLoading(true)

      const response = await axios.post(`/api/auth/login`, {
        [identifier]: value,
        verificationCode: code
      })

      router.replace("/");
      router.refresh();

    } catch (error) {
      console.error(error)

      setErrors(axios.isAxiosError(error) && !error.response ? "Network error. Please check your connection" : "Unable to log in. Please try again.")

    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleVerifyOtp}>
      <input
        type="text"
        id="verificationCode"
        name="verificationCode"
        placeholder="Enter your OTP"
        required
        pattern="^[0-9]{6}$"
        title="Enter a valid OTP"
        value={verificationCode}
        onChange={(e) => setVerificationCode(e.target.value)}
        className="w-full outline-none border border-gray-300 mt-4 p-2 bg-gray-200 rounded"
      />

      {errors &&
        <p className="text-red-600 text-center mt-2">
          {errors}
        </p>
      }

      <button
        type="submit"
        disabled={loading}
        className={`w-full bg-brand text-white py-3 rounded ${errors ? "mt-2" : "mt-5"} cursor-pointer hover:bg-[#066B4D] active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {loading ? "Logging in..." : "Log in"}
      </button>
    </form>
  );
};