'use client'

import axios from "axios";
import { useRouter } from "next/navigation";

export default function RemoveCart({
  productId
}: {
  productId: string
}) {
  const router = useRouter()

  const handleDeleteFromCart = async () => {
    try {
      await axios.delete('/api/products/cart', {
        params: {
          id: productId
        }
      })

      window.dispatchEvent(new CustomEvent('updateCartCount'))

      router.refresh()
    } catch (error) {
      console.error(error instanceof Error ? error.message : "Something went wrong!")
    }
  }

  return (
    <button
      type="button"
      onClick={handleDeleteFromCart}
      className="text-sm underline cursor-pointer text-black"
    >
      Remove
    </button>
  );
};