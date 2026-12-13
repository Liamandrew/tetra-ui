"use client";

import { Button } from "@repo/shadcn-ui/components/button";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { blocks } from "../../../expo/catalog";

export function PhoneShowcase() {
  const [index, setIndex] = useState(0);
  const current = blocks[index];
  const href = `/docs/blocks/${current.name}`;

  return (
    <section
      aria-label="Explore Expo blocks"
      className="showcase flex flex-col items-center gap-5"
    >
      <Link
        aria-label={`Open the ${current.title} block`}
        className="block w-[min(75%,18rem)] overflow-hidden rounded-[15%/7%] bg-neutral-950 p-1.5 outline-offset-4"
        href={href}
      >
        <div className="relative aspect-[402/874] overflow-hidden rounded-[14%/6.5%]">
          {current.name === "discover" && (
            <video
              aria-label="Browsing the featured films carousel"
              autoPlay
              className="absolute inset-0 z-10 size-full object-cover motion-reduce:hidden"
              muted
              playsInline
              poster="/previews/blocks/discover.webp"
            >
              <source
                media="(prefers-reduced-motion: no-preference)"
                src="/previews/blocks/discover.mp4"
                type="video/mp4"
              />
            </video>
          )}
          {blocks.map(({ name, description }, i) => (
            <Image
              alt={description}
              aria-hidden={i !== index}
              className={i === index ? "screen-current" : "invisible"}
              fetchPriority={i === 0 ? "high" : "low"}
              fill
              key={name}
              loading={i === 0 ? "eager" : "lazy"}
              sizes="18rem"
              src={`/previews/blocks/${name}.webp`}
            />
          ))}
        </div>
      </Link>
      <div className="flex w-full max-w-72 items-center justify-between">
        <Button
          aria-label="Previous block"
          className="size-11 cursor-pointer rounded-full shadow-none"
          onClick={() => setIndex((index + blocks.length - 1) % blocks.length)}
          size="icon"
          type="button"
          variant="secondary"
        >
          <ChevronLeft aria-hidden="true" className="size-5" />
        </Button>
        <Button asChild className="h-11 gap-1 text-base" variant="link">
          <Link aria-live="polite" href={href}>
            {current.title}
            <ArrowUpRight
              aria-hidden="true"
              className="text-muted-foreground"
            />
          </Link>
        </Button>
        <Button
          aria-label="Next block"
          className="size-11 cursor-pointer rounded-full shadow-none"
          onClick={() => setIndex((index + 1) % blocks.length)}
          size="icon"
          type="button"
          variant="secondary"
        >
          <ChevronRight aria-hidden="true" className="size-5" />
        </Button>
      </div>
    </section>
  );
}
