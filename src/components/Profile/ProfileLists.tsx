'use client'

import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "../Auth/LogoutButton";

export default function ProfileLists() {
  const pathname = usePathname().split('/')
  const slug = pathname[pathname.length - 1]

  return (
    <ul className="sm:sticky sm:top-10 self-start flex items-center gap-2.5 overflow-x-scroll sm:overflow-x-auto sm:block col-span-1 mb-2.5 sm:mb-0">
      <li className="shrink-0">
        <Link href='/profile' className={`block px-3 py-2 my-3 hover:bg-[#121212] hover:text-white text-lg rounded-2xl cursor-pointer border ${slug === 'profile' ? 'border-black' : 'border-gray-300'}`}>
          Personal Information
        </Link>
      </li>

      <li className="shrink-0">
        <Link href='/profile/orders' className={`block px-3 py-2 my-3 hover:bg-[#121212] hover:text-white text-lg rounded-2xl cursor-pointer border ${slug === 'orders' ? "border-black" : 'border-gray-300'}`} >
          My Orders
        </Link>
      </li>

      <li className="shrink-0">
        <Link href='/profile/manage-address' className={`block px-3 py-2 my-3 hover:bg-[#121212] hover:text-white text-lg rounded-2xl cursor-pointer border ${slug === 'manage-address' ? 'border-black' : 'border-gray-300'}`}>
          Manage Address
        </Link>
      </li>

      <li className="shrink-0">
        <LogoutButton styles="w-full text-left px-3 py-2 hover:bg-[#121212] hover:text-white text-lg rounded-2xl cursor-pointer border border-gray-300" />
      </li>
    </ul>
  );
};