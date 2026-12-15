'use client'

import axios from "axios";
import { useState } from "react";
import { MdFavorite, MdFavoriteBorder } from "react-icons/md";

export default function AddProduct({
  productId,
  from,
  buttonStyles,
  iconStyles,
  isWishlisted
}: {
  productId: string,
  from: string,
  buttonStyles: string,
  iconStyles: string,
  isWishlisted: boolean
}) {
  const [wishListed, setWishlisted] = useState(isWishlisted)

  const handleAddProducts = async () => {
    try {
      await axios.post('/api/products/wishlist', {}, {
        params: { productId }
      })

      setWishlisted(prev => !prev)

    } catch (error) {
      console.error(error instanceof Error ? error.message : "Something went wrong while adding product to wishlist")
    }
  }

  return (
    <button
      type="button"
      aria-label="Add to wishlist"
      onClick={handleAddProducts}
      className={`${buttonStyles} cursor-(--custom-pointer)`}>
      {wishListed
        ? <MdFavorite className={`${iconStyles} text-red-500`} />
        : <MdFavoriteBorder className={iconStyles} />
      }
      {from === "productPage" && `WISHLIST`}
    </button>
  );
};