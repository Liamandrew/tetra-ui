import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/lib/config";

export function Footer() {
  return (
    <footer className="text-muted-foreground mx-auto flex w-full max-w-6xl flex-wrap justify-between gap-4 px-6 py-7 text-sm md:px-10">
      <span>
        Built by{" "}
        <a
          className="text-foreground font-medium hover:underline"
          href={siteConfig.links.twitter}
        >
          Liam Andrew
        </a>
      </span>
      <div className="flex gap-5">
        <Link className="hover:underline" href="/docs/blocks">
          All blocks
        </Link>
        <a
          className="inline-flex items-center gap-1 hover:underline"
          href={`${siteConfig.links.github}/tree/main/apps/expo`}
        >
          Expo source
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </a>
      </div>
    </footer>
  );
}
