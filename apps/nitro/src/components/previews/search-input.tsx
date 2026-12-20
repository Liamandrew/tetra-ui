import { useState } from "react";
import { SearchInput } from "@/components/ui/search-input";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

export function SearchInputPreview() {
  const [query, setQuery] = useState("");

  return (
    <Stack gap="sm">
      <SearchInput
        onChangeText={setQuery}
        placeholder="Search components..."
        value={query}
      />
      <Text className="text-muted-foreground text-sm">
        {query ? `Searching for "${query}"` : "Type to filter results"}
      </Text>
    </Stack>
  );
}
