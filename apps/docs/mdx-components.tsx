import { Button } from "@repo/shadcn-ui/components/button";
import * as TabsComponents from "@repo/shadcn-ui/components/tabs";
import { cn } from "@repo/shadcn-ui/lib/utils";
import { TypeTable } from "fumadocs-ui/components/type-table";
import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import { CodeBlock } from "@/components/code-block";
import { CodeCollapsibleWrapper } from "@/components/code-collapsible-wrapper";
import { CodeTabs } from "@/components/code-tabs";
import {
  BlockPreview,
  BlocksList,
  ComponentPreview,
} from "@/components/component-preview";
import { ComponentSource } from "@/components/component-source";
import { ComponentsList } from "@/components/components-list";
import { DocsIntroActions } from "@/components/docs-intro-actions";

// use this function to get MDX components, you will need it for rendering MDX
export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    ...components,
    ...TabsComponents,
    BlockPreview,
    BlocksList,
    Button,
    CodeBlock,
    CodeCollapsibleWrapper,
    CodeTabs,
    ComponentPreview,
    ComponentSource,
    ComponentsList,
    DocsIntroActions,
    Step: ({ className, ...props }: React.ComponentProps<"h3">) => (
      <h3
        className={cn(
          "font-heading mt-8 scroll-m-32 text-xl font-medium tracking-tight",
          className
        )}
        {...props}
      />
    ),
    Steps: ({ ...props }) => (
      <div
        className="[&>h3]:step steps mb-12 [counter-reset:step] *:[h3]:first:mt-0!"
        {...props}
      />
    ),
    TypeTable,
  };
}
