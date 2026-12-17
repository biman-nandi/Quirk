'use client'

import axios from "axios";
import Link from "next/link";
import { useState } from "react";
import { MdOutlineShoppingBag } from "react-icons/md";

export default function AddToCart({
  productId,
  isAddedToCart,
  buttonStyle,
  type
}: {
  productId: string,
  buttonStyle: string,
  type: string,
  isAddedToCart: boolean
}) {
  const [addToCart, setAddToCart] = useState(!isAddedToCart)

  const handleAddToCart = async () => {
    if (!addToCart)
      return;

    try {
      await axios.post('/api/products/cart', {}, {
        params: {
          id: productId
        }
      })

      setAddToCart(false)
      window.dispatchEvent(new CustomEvent('updateCartCount'))

    } catch (error) {
      console.error(error instanceof Error ? error.message : "Something went wrong")
    }
  }

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      className={buttonStyle}
    >
      {
        type === 'product' &&
        <MdOutlineShoppingBag />
      }
      {addToCart ? "ADD TO CART" : <Link href='/cart'>GO TO CART</Link>}
    </button>
  );
};