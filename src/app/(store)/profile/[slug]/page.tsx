import { notFound } from "next/navigation";
import SavedAddresses from "@/components/Profile/SavedAddressesPage";
import axios from "axios";
import { cookies } from "next/headers";
import MyOrders from "@/components/Profile/MyOrdersPage";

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
        <MyOrders /> :

        <SavedAddresses userAddressData={result?.data.data} />
      }
    </div>
  );
};