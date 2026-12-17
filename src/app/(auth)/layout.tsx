import Footer from "@/components/Footer"
import Navbar from "@/components/NavBars/Navbar"

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div>
      {children}
    </div>
  )
}