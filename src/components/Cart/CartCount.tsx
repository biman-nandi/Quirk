'use client'

import axios from "axios";
import { useEffect, useState } from "react";

export default function CartCount() {
  const [cart, setCart] = useState(0)

  useEffect(() => {
    async function refreshCart() {
      try {
        const result = await axios.get('/api/products/cart/cart-items')

        setCart(result.data.data.cart_items)
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          setCart(0)
          return
        }
        console.error(error instanceof Error ? error.message : "Something went wrong!")
      }
    }

    refreshCart()

    window.addEventListener('updateCartCount', refreshCart)

    return () => {
      window.removeEventListener('updateCartCount', refreshCart)
    }
  }, [])

  return (
    <div className="w-full px-1 rounded-full h-full bg-red-500 text-white shrink-0">{cart}</div>
  );
};