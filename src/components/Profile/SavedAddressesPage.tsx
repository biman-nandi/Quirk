'use client'

import { toast } from "@heroui/react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";


export default function SavedAddresses({
  userAddressData
}: {
  userAddressData: any
}) {
  const router = useRouter()
  const [addresses, setAddresses] = useState(userAddressData)
  const [addressOpen, setAddressOpen] = useState<any>(null)

  useEffect(() => {
    setAddresses(userAddressData)
  }, [userAddressData])
  console.log(userAddressData)

  const handleAddNewAddress = () => {
    setAddressOpen({
      label: `${userAddressData?.length === 0 ? "home" : userAddressData?.length === 1 ? "work" : "other"}`,
      name: "",
      address_line1: "",
      address_line2: "",
      city: "",
      pincode: "",
      state: "",
      mobile: "",
    })
  }

  const handleEditAddress = (id: number) => {
    const selectedAddress = addresses.find((address: any) => address.id === id)

    if (selectedAddress) {
      setAddressOpen({ ...selectedAddress })
    }
  }

  const setAsDefault = (id: number) => {
    setAddresses((prev: any) =>
      prev.map((address: any) => ({
        ...address,
        isDefault: address.id === id
      }))
    )
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!addressOpen) return;

    const isExisting = addresses.some(
      (address: any) => address.id === addressOpen.id
    );

    if (isExisting) {
      setAddresses((prev: any) =>
        prev.map((address: any) =>
          address.id === addressOpen.id ? addressOpen : address
        )
      );
    } else {
      setAddresses((prev: any) => [...prev, addressOpen]);
    }

    try {
      await axios.post('/api/users/address', {
        label: addressOpen.label,
        name: addressOpen.name,
        address_line1: addressOpen.address_line1,
        address_line2: addressOpen.address_line2,
        city: addressOpen.city,
        pincode: addressOpen.pincode,
        state: addressOpen.state,
        mobile: addressOpen.mobile
      })
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.danger(error.response?.data?.error || error.message)
      } else {
        console.error(error instanceof Error ? error.message : "Something went wrong")
      }
    }

    setAddressOpen(null);
  };

  const handleRemove = async (id: number) => {
    try {
      await axios.delete('/api/users/address', {
        params: {
          id: id
        }
      })
      router.refresh()

    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.danger(error.response?.data?.error || error.message)
      } else {
        console.error(error instanceof Error ? error.message : "Something went wrong")
      }
    }

  }

  console.log(userAddressData)

  return (
    <div>
      <div className="flex justify-between items-center w-full mb-3">
        <h1 className="font-bold text-lg">Saved Addresses</h1>

        <button
          type="button"
          onClick={() => handleAddNewAddress()}
          className="border border-gray-300 text-brand text-sm rounded p-2 cursor-pointer hover:text-green-900">
          +ADD NEW ADDRESS
        </button>
      </div>


      <div className="mb-5">
        {addresses.map((address: any, idx: number) => (
          <div key={idx} className="mt-8">
            <p className="text-sm font-bold mb-2">
              {address.is_default && `DEFAULT ADDRESS (`}
              <span>{address.label.toUpperCase()}</span>
              {address.is_default && ')'}
            </p>

            <div className="border border-gray-300 hover:shadow-lg text-gray-500 text-sm p-3 rounded-lg">
              <div className="font-bold mb-2 flex justify-between items-center gap-1">
                <p>{address.name}</p>
                <p onClick={() => setAsDefault(address.id)} className="text-right text-discount">{!address.is_default && "+Default"}</p>
              </div>
              <p>{address.address_line1}</p>
              <p>{address.address_line2}</p>
              <p>{address.city} - {address.pincode}</p>
              <p>{address.state}</p>

              <p className="my-3">Mobile: {address.mobile}</p>

              <div className="grid grid-cols-2 text-center border border-gray-300 p-2 text-brand">
                <p
                  onClick={() => handleEditAddress(address.id)}
                  className="border-r border-gray-300 cursor-pointer hover:text-green-900"
                >
                  EDIT
                </p>

                <p
                  onClick={() => handleRemove(address.id)}
                  className="cursor-pointer hover:text-green-900">
                  REMOVE
                </p>
              </div>
            </div>
          </div>
        ))}


        {addressOpen &&
          <div className="fixed top-0 flex justify-center items-center w-full h-full inset-0 backdrop-blur-xs z-50">
            <div className="bg-gray-200 w-[80%] max-w-120">
              <h6 className="py-4 mb-3 px-4 bg-white border-b border-gray-400  font-black">
                {addresses.some((address: any) => address.id === addressOpen.id)
                  ? "EDIT ADDRESS"
                  : "ADD NEW ADDRESS"}
              </h6>

              <form onSubmit={handleSubmit} className="flex flex-col gap-2 text-black">
                <div className="bg-white p-3 space-y-5 ">
                  <label htmlFor="name" className="flex flex-col">Name*
                    <input
                      type="text"
                      name="name"
                      id="name"
                      required
                      placeholder="John Doe"
                      value={addressOpen?.name}
                      onChange={(e) => setAddressOpen((prev: any) => (prev ? { ...prev, name: e.target.value } : null))}
                      className=" text-gray-600 border-b border-gray-300 outline-none text-sm"
                    />
                  </label>

                  <label htmlFor="mobile" className="flex flex-col">Mobile*
                    <input
                      type="tel"
                      name="mobile"
                      id="mobile"
                      value={addressOpen.mobile}
                      onChange={(e) => setAddressOpen((prev: any) => (prev ? { ...prev, mobile: e.target.value } : null))}
                      placeholder="1234567890"
                      required
                      pattern="[0-9]{10}"
                      maxLength={10}
                      className="text-gray-600 border-b border-gray-300 outline-none text-sm"
                    />
                  </label>
                </div>


                <div className="bg-white p-3 space-y-5">
                  <div className="flex justify-between">
                    <label htmlFor="pincode" className="flex flex-col">Pincode*
                      <input
                        type="text"
                        name="pincode"
                        id="pincode"
                        value={addressOpen.pincode}
                        onChange={(e) => setAddressOpen((prev: any) => (prev ? { ...prev, pincode: e.target.value } : null))}
                        placeholder="Enter your pin code"
                        required
                        pattern="[0-9]{6}"
                        maxLength={6}
                        className="text-gray-600 border-b border-gray-300 outline-none text-sm"
                      />
                    </label>

                    <label htmlFor="state" className="flex flex-col">State*
                      <input
                        type="text"
                        name="state"
                        id="state"
                        value={addressOpen.state}
                        required
                        onChange={(e) => setAddressOpen((prev: any) => (prev ? { ...prev, state: e.target.value } : null))}
                        placeholder="Enter your state"
                        className="text-gray-600 border-b border-gray-300 outline-none text-sm"
                      />
                    </label>
                  </div>

                  <label htmlFor="address" className="flex flex-col">Address(House No, Building, Street, Area)*
                    <input
                      type="text"
                      name="address"
                      id="address"
                      value={addressOpen.address_line1}
                      required
                      onChange={(e) => setAddressOpen((prev: any) => (prev ? { ...prev, address_line1: e.target.value } : null))}
                      placeholder="Enter your address here"
                      className="text-gray-600 border-b border-gray-300 outline-none text-sm"
                    />
                  </label>

                  <label htmlFor="localityOrTown" className="flex flex-col">Locality/Town*
                    <input
                      type="text"
                      name="localityOrTown"
                      id="localityOrTown"
                      value={addressOpen.address_line2}
                      required
                      onChange={(e) => setAddressOpen((prev: any) => (prev ? { ...prev, address_line2: e.target.value } : null))}
                      placeholder="Enter your locality or town"
                      className="text-gray-600 border-b border-gray-300 outline-none text-sm"
                    />
                  </label>

                  <label htmlFor="cityOrDistrict" className="flex flex-col">City/District*
                    <input
                      type="text"
                      name="cityOrDistrict"
                      id="cityOrDistrict"
                      value={addressOpen.city}
                      required
                      onChange={(e) => setAddressOpen((prev: any) => (prev ? { ...prev, city: e.target.value } : null))}
                      placeholder="Enter your city or district"
                      className="text-gray-600 border-b border-gray-300 outline-none text-sm"
                    />
                  </label>
                </div>

                <div className="bg-white p-3 space-x-2 space-y-5">
                  <p>Type of Address*</p>
                  <input
                    type="radio"
                    name="addressName"
                    id="home"
                    value='home'
                    checked={addressOpen.label === "home"}
                    onChange={() => setAddressOpen((prev: any) => (prev ? { ...prev, label: 'home' } : null))}
                  />
                  <label htmlFor="home" className="text-sm text-gray-600">Home</label>

                  <input
                    type="radio"
                    name="addressName"
                    id="work"
                    value='work'
                    checked={addressOpen.label === "work"}
                    onChange={() => setAddressOpen((prev: any) => (prev ? { ...prev, label: 'work' } : null))}
                    className="ml-3"
                  />
                  <label htmlFor="work" className="text-sm text-gray-600">Work</label>

                  <input
                    type="radio"
                    name="otherAddress"
                    id="otherAddress"
                    value="other"
                    checked={addressOpen.label === "other"}
                    onChange={() => setAddressOpen((prev: any) => (prev ? { ...prev, label: 'other' } : null))}
                    className="ml-3"
                  />
                  <label htmlFor="otherAddress" className="text-sm text-gray-600">Other</label>
                </div>

                <div className="bg-white grid grid-cols-2 mt-3">
                  <button
                    type="button"
                    onClick={() => setAddressOpen(null)}
                    className="cursor-pointer font-bold"
                  >
                    Cancel
                  </button>
                  <button className="bg-brand py-3 cursor-pointer hover:bg-brand/90 text-white font-bold">Save</button>
                </div>
              </form>
            </div>
          </div>
        }
      </div>
    </div>
  );
};
