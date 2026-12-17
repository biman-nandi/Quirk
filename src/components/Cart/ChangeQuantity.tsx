'use client'

import axios from "axios";
import { useRouter } from "next/navigation";
import { AiOutlineMinus, AiOutlinePlus } from "react-icons/ai";
import { toast } from "@heroui/react";

export default function ChangeQuantity({
  productId,
  preferredAction
}: {
  productId: string,
  preferredAction: string
}) {
  const router = useRouter()

  const UpdateQuantityByOne = async () => {
    try {
      await axios.patch('/api/products/cart', {}, {
        params: {
          id: productId,
          action: preferredAction
        }
      })

      router.refresh()

      window.dispatchEvent(new CustomEvent('updateCartCount'))

    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.danger(error.response?.data?.error || error.message)
      } else {
        console.error(
          error instanceof Error ? error.message : "Something went wrong!"
        )
      }
    }
  }

  return (
    <button
      type="button"
      onClick={UpdateQuantityByOne}
      className="cursor-pointer"
    >
      {preferredAction === 'increase'
        ?
        <AiOutlinePlus />
        :
        <AiOutlineMinus />
      }
    </button>
  );
};