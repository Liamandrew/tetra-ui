"use client";

import Link from "next/link";
import { useState } from "react";
import {
  componentGroups,
  componentTitle,
  filterComponents,
} from "../../expo/catalog";

const groups = {
  ...componentGroups,
  Foundations: ["icons", "input", "portal", "slot", "stack", "text"],
};

export function ComponentsList() {
  const [query, setQuery] = useState("");
  const results = filterComponents(groups, query);
  return (
    <div className="not-prose space-y-8">
      <input
        aria-label="Filter components"
        className="bg-fd-secondary placeholder:text-fd-muted-foreground w-full rounded-xl px-4 py-3 text-base"
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Filter components…"
        type="search"
        value={query}
      />
      {results.map(({ group, names }) => (
        <section className="space-y-2" key={group}>
          <h2 className="text-fd-muted-foreground text-sm font-medium">
            {group}
          </h2>
          <div className="-mx-2 grid grid-cols-2 gap-x-3 sm:grid-cols-3">
            {names.map((name) => (
              <Link
                className="hover:bg-fd-muted focus-visible:bg-fd-muted rounded-lg px-2 py-2.5 font-medium"
                href={`/docs/components/${name}`}
                key={name}
              >
                {componentTitle(name)}
              </Link>
            ))}
          </div>
        </section>
      ))}
      {!results.length && (
        <p role="status">
          No matching components.{" "}
          <button
            className="cursor-pointer underline"
            onClick={() => setQuery("")}
            type="button"
          >
            Clear filter
          </button>
        </p>
      )}
    </div>
  );
}
