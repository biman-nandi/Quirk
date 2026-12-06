'use client'

import { useState } from "react";
import axios from 'axios'
import { identifyInputType } from "@/utils";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter()
  const [contact, setContact] = useState("")
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState("")

  const handleSendOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (loading) return;

    setErrors("")

    const value = contact.trim()
    const identifier = identifyInputType(value)

    if (identifier === "invalid") {
      setErrors("Enter a valid email or phone number.")
      return;
    }

    try {
      setLoading(true)

      await axios.post(`/api/auth/send-otp`, { [identifier]: value })

      router.push(`/verify-otp?${identifier}=${encodeURIComponent(value)}`)

    } catch (error) {
      console.error(error)
      
      setErrors(axios.isAxiosError(error) && !error.response ? "Network error. Please check your connection" : "Unable to send OTP. Please try again.")

    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSendOtp}>
      <label htmlFor="contact">Email or Phone</label>

      <input
        type="text"
        id="contact"
        name="contact"
        placeholder="Enter your email or phone number"
        required
        pattern="^([^\s@]+@[^\s@]+\.[^\s@]+|[6-9][0-9]{9})$"
        title="Enter a valid email address or a 10 digit phone number"
        value={contact}
        onChange={(e) => setContact(e.target.value)}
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
        className={`w-full bg-brand text-white py-3 rounded ${errors ? "mt-2" : "mt-5"} cursor-pointer hover:bg-[#066B4D] active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed`}>
        {loading ? "Sending OTP..." : "Get OTP"}
      </button>
    </form>
  );
};