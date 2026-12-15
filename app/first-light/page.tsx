import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { FirstLightOracle } from "@/components/first-light-oracle";

export const metadata: Metadata = {
  title: "First Light · LAB",
  robots: { index: false, follow: false },
};

function labEnabled(): boolean {
  if (process.env.NODE_ENV !== "production") return true;
  return process.env.NEXT_PUBLIC_FIRST_LIGHT_LAB === "1";
}

export default function FirstLightPage() {
  if (!labEnabled()) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-black text-zinc-100">
      <div className="border-b border-amber-900/40 bg-amber-950/20 px-4 py-2 text-center text-[11px] uppercase tracking-[0.2em] text-amber-200/90">
        LAB · guest encounter · not production oracle
      </div>
      <header className="px-4 py-8 text-center">
        <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Adinkrarota</p>
        <h1 className="mt-2 font-oswald text-3xl font-light tracking-wide">First Light</h1>
        <p className="mt-3 text-sm text-zinc-500">
          <Link href="/" className="underline-offset-4 hover:underline">
            Return to portal
          </Link>
        </p>
      </header>
      <FirstLightOracle />
    </main>
  );
}