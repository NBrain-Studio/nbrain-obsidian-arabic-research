const test = require("node:test");
const assert = require("node:assert/strict");
const { stabilizeMixedArabicMarkdown, formatDoiToBibtex } = require("../src/bidi_citations.js");

test("Preserves YAML frontmatter and code fences while isolating inline citations and DOIs in Arabic paragraphs", () => {
  const input = [
    "---",
    "title: بحث نبض مصر",
    "citation: [@untouched_in_yaml]",
    "---",
    "حققت منظومة نبض مصر دقة 94.99 AUROC في تشخيص أشعة الصدر [@badr2026cxr] بمعرف 10.5281/zenodo.24861741 ومعادلة $y = mx + b$.",
    "```python",
    "# [@untouched_in_code]",
    "```",
  ].join("\n");

  const out = stabilizeMixedArabicMarkdown(input);
  assert.ok(out.includes("citation: [@untouched_in_yaml]"));
  assert.ok(out.includes("# [@untouched_in_code]"));
  assert.ok(out.includes("\u2066[@badr2026cxr]\u2069"));
  assert.ok(out.includes("\u206610.5281/zenodo.24861741\u2069"));
  assert.ok(out.includes("\u2066$y = mx + b$\u2069"));

  const bib = formatDoiToBibtex({
    doi: "10.5281/zenodo.24876434",
    title: "Deterministic ZATCA MCP",
    author: "Badr Eldin, Nadeem Mohamed",
    year: 2026,
  });
  assert.ok(bib.includes("10.5281/zenodo.24876434"));
});
