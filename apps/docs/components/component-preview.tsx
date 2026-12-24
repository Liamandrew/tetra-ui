import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@repo/shadcn-ui/components/tabs";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { CodeBlock } from "@/components/code-block";
import {
  exampleDependencies,
  getBlockFiles,
  getPreviewComponentCode,
} from "@/lib/preview-source";
import { blocks, componentTitle } from "../../expo/catalog";

function Preview({
  children,
  files,
  title,
}: {
  children: ReactNode;
  files: { code: string; path: string }[];
  title: string;
}) {
  const dependencies = exampleDependencies(files);
  return (
    <Tabs className="not-prose mb-6 min-w-0 gap-3" defaultValue="preview">
      <div className="flex items-center justify-between gap-2">
        <TabsList aria-label={`${title} example`}>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
        </TabsList>
        <span className="text-fd-muted-foreground text-sm">iOS · Expo</span>
      </div>
      <TabsContent
        className="bg-fd-secondary flex min-w-0 justify-center rounded-2xl px-4 py-6 sm:py-8"
        value="preview"
      >
        {children}
      </TabsContent>
      <TabsContent className="min-w-0 space-y-5" value="code">
        <div className="space-y-2">
          <p className="text-sm">
            After{" "}
            <Link
              className="underline underline-offset-4"
              href="/docs/installation"
            >
              setup
            </Link>
            , add the components used in this example.
          </p>
          {dependencies.includes("toast") && (
            <p className="text-sm">
              Add a{" "}
              <Link
                className="underline underline-offset-4"
                href="/docs/components/toast#setup"
              >
                Toaster
              </Link>{" "}
              to your root layout for feedback.
            </p>
          )}
          {dependencies.includes("popover") && (
            <p className="text-sm">
              Set up the{" "}
              <Link
                className="underline underline-offset-4"
                href="/docs/components/popover"
              >
                popover hosts
              </Link>{" "}
              for overlays.
            </p>
          )}
          {(dependencies.includes("carousel") ||
            dependencies.includes("media-scrubber") ||
            dependencies.includes("swipeable")) && (
            <p className="text-sm">
              Wrap the app in{" "}
              <Link
                className="underline underline-offset-4"
                href="/docs/components/carousel"
              >
                GestureHandlerRootView
              </Link>{" "}
              for swipe gestures.
            </p>
          )}
          <CodeBlock
            className="[&_.line]:wrap-anywhere [&_code]:whitespace-pre-wrap [&_pre]:w-full [&_pre]:whitespace-pre-wrap"
            code={`npx shadcn@latest add ${dependencies.map((name) => `@tetra-ui/${name}`).join(" ")}`}
            lang="bash"
          />
        </div>
        {files.map((file) => (
          <CodeBlock
            className="my-0"
            code={file.code}
            key={file.path}
            lang="tsx"
            title={file.path}
          />
        ))}
      </TabsContent>
    </Tabs>
  );
}

export function ComponentPreview({
  name,
  type,
}: {
  name: string;
  type: "png" | "gif";
}) {
  const title = componentTitle(name);
  return (
    <Preview
      files={[
        { code: getPreviewComponentCode(name), path: `${name}-example.tsx` },
      ]}
      title={title}
    >
      <Image
        alt={`${title} in the Expo app on iOS`}
        className="h-auto w-64 max-w-full rounded-[2rem]"
        height={1748}
        loading="eager"
        src={`/previews/ios-${name}.${type}`}
        unoptimized
        width={804}
      />
    </Preview>
  );
}

export function BlockPreview({ name }: { name: string }) {
  const block = blocks.find((item) => item.name === name);
  if (!block) {
    throw new Error(`Unknown block: ${name}`);
  }
  const files = getBlockFiles(name);
  return (
    <>
      <Preview files={files} title={block.title}>
        <Image
          alt={block.description}
          className="h-auto w-72 max-w-full rounded-[2.5rem]"
          height={1748}
          loading="eager"
          src={`/previews/blocks/${name}.webp`}
          width={804}
        />
      </Preview>
      <h2>Components in this block</h2>
      <div className="not-prose flex flex-wrap gap-2">
        {exampleDependencies(files).map((item) => (
          <Link
            className="bg-fd-muted hover:bg-fd-accent rounded-lg px-3 py-2 text-sm"
            href={`/docs/components/${item}`}
            key={item}
          >
            {componentTitle(item)}
          </Link>
        ))}
      </div>
    </>
  );
}

export function BlocksList() {
  return (
    <div className="not-prose grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
      {blocks.map(({ name, title, description }) => (
        <Link
          className="group space-y-2"
          href={`/docs/blocks/${name}`}
          key={name}
        >
          <div className="bg-fd-secondary mb-4 flex aspect-[5/6] items-start justify-center overflow-hidden rounded-2xl pt-7">
            <Image
              alt=""
              className="h-auto w-[76%] rounded-[13%/6%] motion-safe:transition-transform motion-safe:group-hover:-translate-y-1"
              height={1748}
              src={`/previews/blocks/${name}.webp`}
              width={804}
            />
          </div>
          <span className="block text-lg font-semibold tracking-tight group-hover:underline">
            {title}
          </span>
          <span className="text-fd-muted-foreground block text-sm">
            {description}
          </span>
        </Link>
      ))}
    </div>
  );
}
