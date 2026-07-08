import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">
        List your shop. Get found nearby.
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Register your business with a verified address, and let customers
        search for shops near them.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/auth/sign-up" className={buttonVariants({ size: "lg" })}>
          Get started
        </Link>
        <Link href="/shops" className={buttonVariants({ variant: "secondary", size: "lg" })}>
          Find shops
        </Link>
      </div>
    </div>
  );
}
