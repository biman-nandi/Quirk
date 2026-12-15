'use client'

import axios from "axios";
import { useRouter } from "next/navigation";
import { IoMdClose } from "react-icons/io";

export default function RemoveProduct({
  productId
}: {
  productId: string
}) {
  const router = useRouter()

  const handleProductDelete = async () => {
    try {
      await axios.delete(`/api/products/wishlist`, {
          params: { productId }
        }
      )

      router.refresh()
    } catch (error) {
      console.error(error instanceof Error ? error.message : "Something went wrong while removing product from wishlist")
    }
  }
  return (
    <button
      type="button"
      onClick={handleProductDelete}
      className="absolute right-2 top-2 z-40 border border-gray-300 hover:border-gray-400 rounded-full p-0.5 bg-white/90 cursor-(--custom-pointer)">
      <IoMdClose className="size-5.5" />
    </button>
  );
};