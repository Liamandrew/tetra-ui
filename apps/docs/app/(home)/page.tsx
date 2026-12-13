import { Button } from "@repo/shadcn-ui/components/button";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PhoneShowcase } from "@/components/marketing/phone-showcase";
import { homePage } from "@/lib/site-content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description: homePage.description,
};

export default function HomePage() {
  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-6 py-12 md:grid-cols-[1.15fr_1fr] md:gap-6 md:px-10 md:py-14">
      <div className="home-intro">
        <h1 className="text-[clamp(2.5rem,12vw,4rem)] leading-[1.02] font-semibold tracking-[-0.055em] text-balance md:text-[clamp(3.25rem,6.4vw,5.5rem)]">
          {homePage.title}
        </h1>
        <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-pretty md:text-xl">
          {homePage.description}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 font-medium">
          <Button
            asChild
            className="h-12 rounded-full text-base shadow-none"
            size="lg"
          >
            <Link href="/docs/installation">Get started</Link>
          </Button>
          <Button
            asChild
            className="h-12 gap-1.5 text-base has-[>svg]:px-0"
            variant="link"
          >
            <Link href="/docs/components">
              Components <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
      <PhoneShowcase />
    </main>
  );
}
