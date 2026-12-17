import Link from "next/link";
import Image from "next/image";
import { RiEditBoxFill } from "react-icons/ri";
import axios from "axios";
import { cookies } from "next/headers";
import ProfileForm from "@/components/Profile/ProfileForm";

export default async function ProfilePage() {
  const cookieStore = await cookies()

  const result = await axios.get(`${process.env.BASE_URL}/api/users`, {
    headers: {
      Cookie: cookieStore.toString()
    }
  })

  const userData = result.data.data

  return (
    <div className="col-span-2">
      <ProfileForm userData={userData} />
    </div>
  );
};