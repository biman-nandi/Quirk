import Link from "next/link";
import Image from "next/image";
import { RiEditBoxFill } from "react-icons/ri";

export default function ProfilePage() {
  return (
    <div className="col-span-2">
      <div className="w-full flex sm:block justify-center">
        <div className="w-30 h-30 rounded-full relative">
          <Image
            src="https://randomuser.me/api/portraits/men/32.jpg"
            alt="Profile picture"
            fill
            priority
            sizes="120px"
            className="object-cover rounded-full"
          />
          <RiEditBoxFill className="absolute right-2 bottom-2.5 text-3xl cursor-pointer z-10 text-brand" />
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
        <input
          type="tel"
          name="mobile"
          id="mobile"
          placeholder="Enter your mobile number"
          className="
              p-2 
              mt-1
              flex
              w-full
              border 
              mb-5
              rounded-2xl
              border-gray-400 
            "
        />
      </label>

      <label htmlFor="email" className="w-full">
        <span className="font-bold">Email</span>
        <input
          type="email"
          name="email"
          id="email"
          placeholder="Enter your email address"
          className="
              p-2 
              mt-1
              flex
              w-full
              border 
              mb-5
              rounded-2xl
              border-gray-400 
            "
        />
      </label>

      <label htmlFor="gender" className="block">
        <span className="font-bold">Gender</span>

        <div className="relative w-full">
          <select
            id="gender"
            name="gender"
            defaultValue=""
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
        <button type="button" className="bg-brand py-2 px-4 text-white rounded-2xl text-lg active:scale-[0.98] cursor-pointer duration-200 transition-all">Update Changes</button>
      </div>
    </div>
  );
};