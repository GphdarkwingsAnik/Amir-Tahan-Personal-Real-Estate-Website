import { cn } from "@/utils/cn";

export function Logo({ className }: { className?: string }) {
  return (
    <img
      src="/images/amir-tahan-logo.png"
      alt="لوگوی امیر طهان"
      width={512}
      height={512}
      className={cn("h-10 w-auto max-w-[180px] object-contain", className)}
    />
  );
}
