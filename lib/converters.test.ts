import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getFunctionName } from "convex/server";
import { StarterKit } from "@tiptap/starter-kit";
import { Image } from "@tiptap/extension-image";
import { resolveExtensions } from "@tiptap/core";
import { htmlToMarkdown, markdownToHtml } from "./converters";
import { api } from "../convex/_generated/api";

describe("htmlToMarkdown", () => {
  it("returns empty or plain text unchanged", () => {
    assert.equal(htmlToMarkdown(""), "");
    assert.equal(htmlToMarkdown("plain text only"), "plain text only");
  });

  it("converts headings, paragraphs, emphasis, pre, lists, blockquotes, and strips wrappers", () => {
    assert.equal(htmlToMarkdown("<h1>Title</h1>"), "#Title");
    assert.equal(htmlToMarkdown("<h3>Sub</h3>"), "###Sub");
    assert.equal(htmlToMarkdown("<p>  Hello world  </p>"), "Hello world");
    assert.equal(htmlToMarkdown("<pre>const x = 1;</pre>"), "`const x = 1;`");
    assert.equal(htmlToMarkdown("<b>Bold</b> and <strong>Strong</strong>"), "** Bold ** and ** Strong **");
    assert.equal(htmlToMarkdown("<i>Ital</i> and <em>Em</em>"), "* Ital * and * Em *");
    assert.equal(htmlToMarkdown("<blockquote>Quote</blockquote>"), "> Quote");
    assert.equal(htmlToMarkdown("<div><span><p>Wrapped</p></span></div>"), "Wrapped");
    assert.equal(
      htmlToMarkdown("<ul><li>One</li><li>Two</li></ul>"),
      "* One* Two"
    );
    assert.equal(
      htmlToMarkdown("<ol><li>First</li><li>Second</li></ol>"),
      "1. First2. Second"
    );
  });

  it("converts 1,000 paragraphs linearly without quadratic blowup", () => {
    const html = Array.from(
      { length: 1000 },
      (_, i) => `<p>Paragraph ${i} with <strong>bold</strong> and <em>italic</em>.</p>`
    ).join("\n");
    const t0 = performance.now();
    const md = htmlToMarkdown(html);
    const elapsedMs = performance.now() - t0;
    assert.ok(md.includes("Paragraph 0"));
    assert.ok(md.includes("Paragraph 999"));
    assert.ok(elapsedMs < 200, `expected linear conversion <200ms, got ${elapsedMs.toFixed(1)}ms`);
  });
});

describe("markdownToHtml", () => {
  it("renders markdown headings and paragraphs", () => {
    const html = markdownToHtml("# Welcome to Milkup\n\nStart editing.");
    assert.ok(html.includes("<h1>Welcome to Milkup</h1>"));
    assert.ok(html.includes("<p>Start editing.</p>"));
  });
});

describe("convex api stub", () => {
  it("exposes valid FunctionReference objects for media queries", () => {
    assert.equal(getFunctionName(api.media.listMedia), "media:listMedia");
    assert.equal(getFunctionName(api.media.listMediaByType), "media:listMediaByType");
  });
});

describe("tiptap extension config", () => {
  it("resolves StarterKit + Image without duplicate extension names", () => {
    const resolved = resolveExtensions([
      StarterKit.configure({
        codeBlock: { languageClassPrefix: "language-" },
        link: { autolink: true, openOnClick: false },
      }),
      Image.configure({ allowBase64: true }),
    ]);
    const names = resolved.map((ext) => ext.name);
    const unique = new Set(names);
    assert.equal(names.length, unique.size, `duplicate extensions found: ${names.join(", ")}`);
    assert.equal(names.filter((n) => n === "link").length, 1);
    assert.equal(names.filter((n) => n === "image").length, 1);
  });
});
