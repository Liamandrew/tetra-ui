import { useState } from "react";
import {
  InlineList,
  InlineListItem,
  InlineListItemDescription,
  InlineListItemTitle,
} from "@/components/ui/inline-list";
import { SearchInput } from "@/components/ui/search-input";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const places = [
  { city: "Melbourne", country: "Australia" },
  { city: "Osaka", country: "Japan" },
  { city: "Sydney", country: "Australia" },
  { city: "Tokyo", country: "Japan" },
];

export function SearchInputPreview({
  disabled = false,
}: {
  disabled?: boolean;
}) {
  const [query, setQuery] = useState("");
  const results = places.filter(({ city, country }) =>
    `${city} ${country}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <Stack className="w-full" gap="lg">
      <SearchInput
        accessibilityLabel="City or country"
        autoCorrect={false}
        clearButtonMode="while-editing"
        disabled={disabled}
        onChangeText={setQuery}
        placeholder="Search cities or countries"
        value={query}
      />
      {results.length ? (
        <InlineList title={query.trim() ? "Results" : "Popular destinations"}>
          {results.map(({ city, country }) => (
            <InlineListItem
              disabled={disabled}
              key={city}
              onPress={() => setQuery(city)}
            >
              <InlineListItemTitle>{city}</InlineListItemTitle>
              <InlineListItemDescription>{country}</InlineListItemDescription>
            </InlineListItem>
          ))}
        </InlineList>
      ) : (
        <Text className="text-muted-foreground text-center">
          No destinations found
        </Text>
      )}
    </Stack>
  );
}
