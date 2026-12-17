import Link from "next/link";
import Image from "next/image";
import { IoIosArrowForward } from "react-icons/io";
import { CgShapeRhombus } from "react-icons/cg";
import { CiSearch } from "react-icons/ci";
import { notFound } from "next/navigation";
import { MdFilterAlt } from "react-icons/md";
import { orderData } from "@/data/orderData";
import SavedAddresses from "@/components/Profile/SavedAddresses";
import axios from "axios";
import { cookies } from "next/headers";

export default async function ProductSlugPage({
  params
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const cookieStore = await cookies()

  if (slug !== 'orders' && slug !== 'manage-address') {
    notFound()
  }

  let result;

  if (slug === 'manage-address') {
    try {
      result = await axios.get(`${process.env.BASE_URL}/api/users/address`, {
        headers: {
          Cookie: cookieStore.toString()
        }
      })
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        console.error(error.message)
      } else {
        throw error;
      }
    }
  }

  return (

    <div className="col-span-2">
      {slug === 'orders' ?
        <div>
          <div className="flex justify-between items-center">
            <h1 className="font-bold text-lg w-[60%]">All orders</h1>

            <div className="flex gap-2 lg:gap-4">
              <div className="flex items-center border border-gray-300 px-4 py-2  lg:w-50 rounded-full">
                <CiSearch className="mr-1 text-lg" />
                <input type="text" placeholder="Search" className="w-full outline-none" />
              </div>

              <button type="button" className="flex items-center gap-1 border border-gray-300 px-4 py-2 rounded-full">
                <MdFilterAlt />
                Filters
              </button>
            </div>
          </div>


          <div className="p-2 h-full mt-2">
            {
              orderData.map((productItem) => (
                <div key={productItem.id} className="bg-[#ffff] p-5 mb-3 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CgShapeRhombus className="text-2xl" />

                    <div>
                      <h6 className="font-bold tracking-wide">{productItem.status}</h6>
                      <p className="text-gray-400 text-sm tracking-wider">{productItem.statusMessage}</p>
                    </div>
                  </div>

                  <div className="border border-gray-300 hover:bg-[#ececec] cursor-pointer rounded-2xl flex justify-between items-center p-5 mt-3">
                    <div className="flex">
                      <div className="w-24 h-24 relative shrink-0">
                        <Image
                          src={productItem.product.image}
                          alt={productItem.product.name}
                          fill
                          sizes="96px"
                          className="object-cover rounded-xl"
                        />
                      </div>

                      <div className="pl-4">
                        <h6 className="font-bold text-sm lg:text-base">{productItem.product.brand}</h6>
                        <p className="text-xs lg:text-sm text-gray-400">{productItem.product.name}</p>
                        <p className="text-xs lg:text-sm text-gray-400">{productItem.product.size}</p>
                      </div>
                    </div>

                    <IoIosArrowForward className="text-xl" />
                  </div>
                </div>
              ))
            }
          </div>
        </div> :

        <SavedAddresses userAddressData={result?.data.data} />
      }
    </div>
  );
};