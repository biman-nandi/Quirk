import Image from "next/image";
import { createSlug, formatedPrice } from "@/utils";
import { FaArrowDown } from "react-icons/fa";
import Link from "next/link";
import axios from "axios";
import { cookies } from "next/headers";
import RemoveProduct from "@/components/Wishlist/RemoveProduct";
import AddToCart from "@/components/Cart/AddToCart";

export default async function WishlistPage() {
  const cookieStore = await cookies()

  const result = await axios.get(`${process.env.BASE_URL}/api/products/wishlist`,
    {
      headers: {
        Cookie: cookieStore.toString()
      }
    }
  )
  const filteredProduct = result.data.data
  return (
    <div>
      {
        filteredProduct.length > 0 ? (
          <main className="px-3 sm:px-10 my-15">
            <h1 className="font-bold text-lg tracking-wider">
              My WishList <span className="font-normal ml-2">{filteredProduct.length} items</span>
            </h1>

            {
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-8 mt-5">
                {filteredProduct.map((product: any, index: number) => (
                  <div key={product.id} className="shadow-md bg-white rounded">

                    {/* Image */}
                    <div className="bg-white aspect-4/5 relative rounded-t overflow-hidden">
                      <Link href={`/product/${createSlug(product.categories[0])}/${createSlug(product.brand)}/${createSlug(product.title)}/${product.id}`} className="relative block h-full w-full leading-none">
                        <Image
                          src={product.thumbnail}
                          alt={product.title}
                          fill
                          priority={index < 4}
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, (max-width: 1536px) 20vw, 16vw"
                          className="object-cover rounded-t"
                        />
                      </Link>

                      <RemoveProduct productId={product.id} />
                    </div>

                    {/* Title */}
                    <div className="p-2.5 flex flex-col">
                      <p className="truncate text-center">{product.title}</p>

                      <div className="flex justify-center flex-wrap items-center text-xs 300:text-sm lg:text-base lg:tracking-wider gap-1 lg:gap-2 mt-1">
                        <span className="font-semibold">{formatedPrice(product.price)}</span>

                        <span className="text-gray-500 line-through">{formatedPrice(product.original_price)}</span>
                        <span className="text-discount flex items-center tracking-wider"><FaArrowDown className="size-2 lg:size-3" /> {product.discount_percentage}%</span>
                      </div>
                    </div>

                    <AddToCart 
                      productId={product.id}
                      isAddedToCart={product.is_added_to_cart}
                      buttonStyle="w-full border-t border-gray-300 py-3 text-brand text-sm tracking-wider font-bold cursor-pointer" 
                      type="wishlist"
                    />
                  </div>
                ))}
              </div>
            }
          </main>
        ) :
          <main className="py-20 text-center">
            <h2 className="text-xl font-semibold">Your wishlist is empty</h2>
            <p className="mt-2 text-gray-500">
              Save your favorite products here and find them whenever you need them.
            </p>
            <Link
              href="/collections"
              className="inline-block mt-5 bg-brand text-white px-6 py-3 rounded font-semibold"
            >
              EXPLORE PRODUCTS
            </Link>
          </main>
      }
    </div>
  );
};