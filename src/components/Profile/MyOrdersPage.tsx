'use client'

import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { formatedPrice } from "@/utils";
import { statusColors } from "@/utils/statusColors";
import { orderStatusMessages } from "@/utils/orderStatusMessages";
import { useEffect, useState } from "react";
import { toast } from "@heroui/react";

export default function Myorders() {
  const [orderHistory, setOrderHistory] = useState([])
  const [activeFilter, setActiveFilter] = useState("All")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function fetchOrderHistory() {
      try {
        setLoading(true)

        const result = await axios.get(`/api/users/orders`, {
          params: {
            filter: activeFilter
          }
        })

        setOrderHistory(result.data.data)
      } catch (error) {
        if (axios.isAxiosError(error)) {
          toast.danger(error.response?.data?.error || error.message)
        }

        console.error(error instanceof Error ? error.message : "Something went wrong")

      } finally {
        setLoading(false)
      }
    }

    fetchOrderHistory()
  }, [activeFilter])


  return (
    <div className="bg-[#ffff] p-5">
      <div>
        <h1 className="text-lg sm:text-2xl pb-3 font-semibold tracking-wider">My Orders</h1>

        {loading ? (
          <p className="text-center text-gray-500">
            Loading orders...
          </p>
        ) : (
          <ul className="flex pt-3 text-gray-500 overflow-x-scroll sm:overflow-auto text-sm sm:text-base pb-3 md:pb-0">
            {
              [
                "All",
                "Active",
                "Delivered",
                "Cancelled",
                "Returned"
              ].map((item, idx) =>
                <li
                  key={idx}
                  className={`${idx != 4 && "border-r"} border-gray-400 ${idx != 0 ? "px-3" : "pl-0 pr-3"}`}
                >
                  <button
                    type="button"
                    className={`cursor-pointer ${activeFilter === item && "text-blue-600"}`}
                    onClick={() => setActiveFilter(item)}
                  >
                    {item}
                  </button>
                </li>
              )
            }
          </ul>
        )
        }
      </div>

      <div className="h-full mt-5">
        {
          !loading && orderHistory.length === 0 ? (
            <p className="text-center py-8 text-gray-500">
              No orders found
            </p>
          ) : (
            <div>
              {
                orderHistory.map((productItem: any) => (
                  <div key={productItem.order_item_id} className="p-4 mb-3 border rounded">
                    <div className={`${statusColors[productItem.status]} inline py-1 px-1.5 rounded-xs text-white text-sm`}>
                      {productItem.status}
                    </div>

                    <div className="text-gray-400 text-sm mt-3 pb-3 border-b flex justify-between items-center">
                      <div>
                        {orderStatusMessages[productItem.status]}
                      </div>

                      <div className="hidden sm:block">
                        Total: <span className="font-bold text-base">{formatedPrice(productItem.total_price)}</span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
                        <div className="relative h-28 w-16 sm:w-24 shrink-0 overflow-hidden rounded-md bg-gray-50">
                          <Image
                            src={productItem.thumbnail}
                            alt={productItem.title}
                            fill
                            sizes="96px"
                            className="object-contain p-1"
                          />
                        </div>

                        <div className="min-w-0 space-y-1">
                          <h6 className="text-sm lg:text-base font-bold text-gray-900">{productItem.brand}</h6>
                          <p className="text-xs lg:text-sm text-gray-500 line-clamp-2">{productItem.title}</p>
                          {/* <p className="text-xs lg:text-sm text-gray-500">Size: {productItem.product.size}</p> */}
                          <p className="text-sm font-bold text-gray-900 sm:hidden">{formatedPrice(productItem.total_price)}</p>
                        </div>
                      </div>

                      <Link
                        href={`/orders/${productItem.order_id}/items/${productItem.order_item_id}`}
                        className="shrink-0 rounded-md border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-700 transition-colors hover:border-gray-900 hover:text-gray-900"
                      >
                        Order Details
                      </Link>
                    </div>
                  </div>
                ))
              }
            </div>
          )
        }
      </div>
    </div>
  );
};