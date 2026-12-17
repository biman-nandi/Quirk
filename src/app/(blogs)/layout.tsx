import Footer from "@/components/Footer"
import Navbar from "@/components/NavBars/Navbar"

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div>
      <Navbar />

      {children}

      <Footer />
    </div>
  )
}