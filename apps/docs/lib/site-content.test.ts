import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { homePage, markdownFromPage, notFoundPage } from "./site-content";

describe("homepage content", () => {
  it("includes the homepage title and CLI workflow", () => {
    const markdown = markdownFromPage(homePage);
    assert.ok(markdown.startsWith("# React Native components"));
    assert.ok(homePage.description.includes("React Native"));
    assert.ok(homePage.description.includes("shadcn CLI"));
  });
});

describe("not found markdown", () => {
  it("points agents at the sitemap, llms.txt, and docs", () => {
    const markdown = markdownFromPage(notFoundPage);
    assert.ok(markdown.startsWith("# This screen does not exist"));
    assert.ok(markdown.includes("sitemap.xml"));
    assert.ok(markdown.includes("llms.txt"));
    assert.ok(markdown.includes("/docs"));
  });
});
