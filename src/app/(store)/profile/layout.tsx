import ProfileLists from "@/components/Profile/ProfileLists"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="mb-5 sm:my-15 sm:grid min-w-0 grid-cols-3 gap-10 px-3.5 sm:px-[10vw] lg:px-[15vw]">
      <ProfileLists />

      {children}
    </main>
  )
}