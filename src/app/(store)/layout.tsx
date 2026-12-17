import Footer from "@/components/NavBars/Footer"
import Navbar from "@/components/NavBars/Navbar"

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Navbar />

      <main>{children}</main>

      <Footer />
    </>
  )
}