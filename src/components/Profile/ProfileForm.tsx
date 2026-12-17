'use client'

import Image from "next/image";
import { useState } from "react";
import { RiEditBoxFill } from "react-icons/ri";
import { MdVerified } from "react-icons/md";
import axios from "axios";
import Link from "next/link";
import { toast } from "@heroui/react";
import { useRouter } from "next/navigation";


export default function ProfileForm({
  userData
}: {
  userData: any
}) {
  const [user, setUser] = useState({
    ...userData,
    firstName: userData.full_name?.split(" ")[0] ?? "",
    lastName: userData.full_name?.split(" ").slice(1).join(" ") ?? "",
    mobile: userData.mobile ?? "",
    email: userData.email ?? "",
    gender: userData.gender
  })
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async () => {
    setLoading(true)

    try {
      await axios.post('/api/users', {
        fullName: `${user.firstName} ${user.lastName}`,
        mobile: user.mobile,
        email: user.email,
        gender: user.gender
      })


    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.danger(error.response?.data?.error || error.message);
      } else {
        console.error("Something went wrong!");
      }

    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (identifier: string, value: string) => {
    if (loading)
      return

    try {
      await axios.post(`/api/auth/send-otp`, { [identifier]: value })

      router.push(`/verify-otp?${identifier}=${encodeURIComponent(value)}`)
    } catch (error) {
      console.error(error)

      toast.danger(axios.isAxiosError(error) && !error.response ? "Network error. Please check your connection" : "Unable to send OTP. Please try again.")
    }
  }


  return (
    <div>
      <div className="w-full flex sm:block justify-center">
        <div className="w-30 h-30 rounded-full relative">
          <Image
            src={user.avatar}
            alt="Profile picture"
            fill
            priority
            sizes="120px"
            className="object-cover rounded-full"
          />
          <RiEditBoxFill className="absolute right-2 bottom-2.5 text-3xl cursor-pointer z-10 text-white bg-brand rounded-md p-1 ring-2 ring-white shadow-sm" />
        </div>
      </div>

      <div className="flex gap-2.5 sm:gap-0 sm:justify-between mt-5">
        <label htmlFor="firstName" className="w-1/2 sm:w-full">
          <span className="font-bold">First Name</span>
          <input
            type="text"
            name="firstName"
            id="firstName"
            placeholder="John"
            value={user.firstName}
            onChange={(e) => setUser((prev: any) => ({ ...prev, firstName: e.target.value }))}
            className="
                p-2 
                mt-1
                flex
                w-full
                sm:w-[20vw]
                border 
                rounded-2xl
                border-gray-400 
              "
          />
        </label>

        <label htmlFor="lastName" className="w-1/2 sm:w-full">
          <span className="font-bold">Last Name</span>
          <input
            type="text"
            name="lastName"
            id="lastName"
            placeholder="Doe"
            value={user.lastName}
            onChange={(e) => setUser((prev: any) => ({ ...prev, lastName: e.target.value }))}
            className="
                p-2 
                mt-1
                flex
                w-full
                sm:w-[20vw]
                border 
                mb-5
                rounded-2xl
                border-gray-400 
              "
          />
        </label>
      </div>

      <label htmlFor="mobile" className="w-full">
        <span className="font-bold">Phone</span>
        <div className="relative">
          <input
            type="tel"
            name="mobile"
            id="mobile"
            placeholder="Enter your mobile number"
            inputMode="numeric"
            pattern="[0-9]{10}"
            maxLength={10}
            readOnly={user.is_mobile_verified}
            value={user.mobile}
            onChange={(e) => setUser((prev: any) => ({ ...prev, mobile: e.target.value.replace(/\D/g, "") }))}
            className={`
              p-2 
              mt-1
              flex
              w-full
              border 
              mb-5
              rounded-2xl
              border-gray-400 
              ${user.is_mobile_verified && "cursor-not-allowed"}
            `}
          />

          {user.is_mobile_verified ? (
            <MdVerified className="absolute right-3 top-3.5 text-brand" />
          ) : (
            <button
              type="button"
              disabled={!/^\d{10}$/.test(user.mobile)}
              onClick={() => handleVerify("mobile", user.mobile)}
              className="absolute right-3 top-2 text-[#a15c5c] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Verify
            </button>
          )}
        </div>
      </label>

      <label htmlFor="email" className="w-full">
        <span className="font-bold">Email</span>
        <div className="relative">
          <input
            type="email"
            name="email"
            id="email"
            placeholder="Enter your email address"
            readOnly={user.is_email_verified}
            value={user.email}
            onChange={(e) => setUser((prev: any) => ({ ...prev, email: e.target.value }))}
            className={`
              p-2 
              mt-1
              flex
              w-full
              border 
              mb-5
              rounded-2xl
              border-gray-400 
              ${user.is_email_verified && "cursor-not-allowed"}
            `}
          />

          {user.is_email_verified ? (
            <MdVerified className="absolute right-3 top-3.5 text-brand" />
          ) : (
            <button
              type="button"
              disabled={!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)}
              onClick={() => handleVerify("email", user.email)}
              className="absolute right-3 top-2 text-[#a15c5c] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Verify
            </button>
          )}
        </div>
      </label>

      <label htmlFor="gender" className="block">
        <span className="font-bold">Gender</span>

        <div className="relative w-full">
          <select
            id="gender"
            name="gender"
            value={user.gender}
            onChange={(e) => setUser((prev: any) => ({ ...prev, gender: e.target.value }))}
            className="
                p-2 
                mt-1
                w-full
                border 
                mb-5
                outline-none
                rounded-2xl
                border-gray-400
                appearance-none
              "
          >
            <option value="" hidden disabled>Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="others">Others</option>
          </select>

          <div className="pointer-events-none absolute inset-y-0 right-3 top-2.5 flex items-center mb-5">
            <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[6px] border-t-black"></div>
          </div>
        </div>
      </label>

      <div className="flex sm:block justify-center">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className="bg-brand py-2 px-4 text-white rounded-2xl text-lg active:scale-[0.98] cursor-pointer duration-200 transition-all disabled:cursor-not-allowed disabled:opacity-50">
          Update Changes
        </button>
      </div>
    </div>
  );
};