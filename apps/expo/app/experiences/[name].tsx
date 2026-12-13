import { Redirect, useLocalSearchParams } from "expo-router";
import { blocks } from "@/catalog";

export default function LegacyExperience() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const block = blocks.find((item) => item.name === name);
  return <Redirect href={block ? `/blocks/${block.name}` : "/"} />;
}
