'use client'

import { toast } from "@heroui/react"
import axios from "axios"
import { useRouter } from "next/navigation"

export default function LogoutButton({
  styles
}: {
  styles: string
}) {
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await axios.post(`/api/auth/logout`)

      router.replace('/')
      router.refresh()

    } catch (error) {
      console.error(error)

      toast.danger(
        axios.isAxiosError(error) && !error.response
          ? "Network error. Please check your connection"
          : "Unable to log out. Please try again."
      )
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className={styles}
    >
      Log out
    </button>
  );
};