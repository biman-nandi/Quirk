import { WanderingEyes } from "@/components/loading-ui/wandering-eyes";
export default function Loading() {
  return (
    <div className="flex justify-center items-center h-screen">
      <WanderingEyes className="h-20 sm:h-40 text-[#16a34a]" />
    </div>
  );
};