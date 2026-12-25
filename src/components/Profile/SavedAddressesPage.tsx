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
  const [localities, setLocalities] = useState<string[]>([])

  useEffect(() => {
    setAddresses(userAddressData)
  }, [userAddressData])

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

  const setAsDefault = async (id: number) => {
    try {
      await axios.patch('/api/users/address', {}, {
        params: { id }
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!addressOpen) return;

    const { id, label, name, address_line1, address_line2, city, pincode, state, mobile } = addressOpen

    const payload = { label, name, address_line1, address_line2, city, pincode, state, mobile }

    try {
      if (id) {
        await axios.put('/api/users/address', { id, ...payload })
      } else {
        await axios.post('/api/users/address', payload)
      }

      setAddressOpen(null)
      router.refresh()

    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.danger(error.response?.data?.error || error.message)
      } else {
        console.error(error instanceof Error ? error.message : "Something went wrong")
      }
    }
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

  const handlePinChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const pin = e.target.value.trim()

    setAddressOpen((prev: any) => (prev ? { ...prev, pincode: pin } : null))
    setLocalities([])

    if (pin.length !== 6)
      return;

    try {
      const { data } = await axios.get(`https://api.postalpincode.in/pincode/${pin}`)
      const offices = data[0].PostOffice

      if (!offices?.length) {
        toast.danger("No area found for this PIN code")
        return;
      }

      setAddressOpen((prev: any) => (prev?.pincode === pin ? { ...prev, city: offices[0].District, state: offices[0].State } : prev))

      setLocalities(offices.map((ele: any) => ele.Name))

    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.danger(error.response?.data?.error || error.message)
      } else {
        console.error(error instanceof Error ? error.message : "Something went wrong")
      }
    }
  }


  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-bold">Saved Addresses</h1>
        <button
          type="button"
          onClick={handleAddNewAddress}
          className="cursor-pointer rounded-md border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand/10"
        >
          + ADD NEW ADDRESS
        </button>
      </div>


      <div className="mb-5">
        {addresses.length === 0 && (
          <p className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
            No saved addresses yet.
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {addresses.map((address: any, idx: number) => (
            <div
              key={address.id ?? idx}
              className={`flex flex-col rounded-lg border bg-white text-sm text-gray-600 transition-shadow hover:shadow-md ${address.is_default ? "border-brand" : "border-gray-200"
                }`}
            >
              <div className="flex-1 p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold uppercase">
                    {address.label}
                  </span>

                  {address.is_default ? (
                    <span className="text-xs font-bold text-brand">DEFAULT</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAsDefault(address.id)}
                      className="cursor-pointer text-xs font-semibold text-discount hover:underline"
                    >
                      Set as default
                    </button>
                  )}
                </div>

                <p className="mb-1 font-bold text-gray-900">{address.name}</p>
                <p>{address.address_line1}</p>
                <p>{address.address_line2}</p>
                <p>{address.city} - {address.pincode}</p>
                <p>{address.state}</p>
                <p className="mt-3">Mobile: <span className="text-gray-900">{address.mobile}</span></p>
              </div>

              <div className="grid grid-cols-2 divide-x divide-gray-200 border-t border-gray-200 font-semibold text-brand">
                <button type="button" onClick={() => handleEditAddress(address.id)} className="cursor-pointer py-2.5 hover:bg-gray-50">
                  EDIT
                </button>
                <button type="button" onClick={() => handleRemove(address.id)} className="cursor-pointer py-2.5 hover:bg-gray-50">
                  REMOVE
                </button>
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
                          onChange={(e) => handlePinChange(e)}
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
                        list="locality-options"
                        required
                        onChange={(e) => setAddressOpen((prev: any) => (prev ? { ...prev, address_line2: e.target.value } : null))}
                        placeholder="Enter your locality or town"
                        className="text-gray-600 border-b border-gray-300 outline-none text-sm"
                      />

                      <datalist id="locality-options">
                        {localities.map((locality, idx) =>
                          <option key={`${locality}-${idx}`} value={locality} />
                        )}
                      </datalist>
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
    </div>
  );
};