import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function AccordionPreview() {
  return (
    <Accordion collapsible defaultValue="item-1" type="single">
      <AccordionItem value="item-1">
        <AccordionTrigger>Is it native?</AccordionTrigger>
        <AccordionContent>
          Yes. Every component renders real UIKit and Android views on the main
          thread with zero React Native bridge overhead.
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="item-2">
        <AccordionTrigger>How is it styled?</AccordionTrigger>
        <AccordionContent>
          It uses Uniwind and Tailwind CSS v4 tokens, sharing the same light and
          dark theme variables as tetra-ui for React Native.
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="item-3">
        <AccordionTrigger>Can I customize the code?</AccordionTrigger>
        <AccordionContent>
          Yes. Components are copied directly into your codebase via the shadcn
          CLI so you own every line.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
