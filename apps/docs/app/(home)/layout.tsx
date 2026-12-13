import { HomeLayout } from "fumadocs-ui/layouts/home";
import { baseOptions } from "@/app/layout.config";
import { Footer } from "@/components/footer";

export default function Layout({ children }: React.PropsWithChildren) {
  return (
    <HomeLayout
      {...baseOptions}
      links={[
        { text: "Docs", url: "/docs" },
        { text: "Components", url: "/docs/components" },
        { text: "Blocks", url: "/docs/blocks" },
      ]}
    >
      {children}
      <Footer />
    </HomeLayout>
  );
}
