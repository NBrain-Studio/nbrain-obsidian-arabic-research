/**
 * NBrain Obsidian Mixed-Directionality (Arabic RTL + Academic Citations / LaTeX / Clinical Units) Engine
 * Solves the r/ObsidianMD mixed-BiDi bracket-flipping bug without touching YAML frontmatter or code blocks!
 * Author: Eng. Nadeem Mohamed Badr Eldin (https://nadeembadr.com | https://nbra.in)
 */

const LRI = "\u2066";
const PDI = "\u2069";

function stabilizeMixedArabicMarkdown(markdown) {
  const lines = markdown.split(/\r?\n/);
  let inFrontmatter = false;
  let inCodeFence = false;
  const out = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (i === 0 && line.trim() === "---") {
      inFrontmatter = true;
      out.push(line);
      continue;
    }
    if (inFrontmatter) {
      if (line.trim() === "---" || line.trim() === "...") inFrontmatter = false;
      out.push(line);
      continue;
    }
    if (/^```|^~~~/.test(line.trim())) {
      inCodeFence = !inCodeFence;
      out.push(line);
      continue;
    }
    if (inCodeFence || !/[\u0600-\u06FF]/.test(line)) {
      out.push(line);
      continue;
    }

    // Isolate academic Pandoc/Zotero citations [@key2026], DOIs 10.xxxx/..., inline math $...$, and clinical units
    const stabilized = line.replace(
      /(\[@[A-Za-z0-9_:\-;\s,.]+\]|\b10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+|\$[^$]+\$|\b\d+(?:\.\d+)?\s*(?:mmol\/L|mmHg|mg\/dL|AUROC|kB)\b)/g,
      (match) => `${LRI}${match}${PDI}`
    );
    out.push(stabilized);
  }
  return out.join("\n");
}

function formatDoiToBibtex({ doi, title, author, year, publisher = "Zenodo" }) {
  const cleanKey = (author.split(/\s+/)[0] || "ref").toLowerCase() + String(year);
  return `@article{${cleanKey},\n  author = {${author}},\n  title = {${title}},\n  year = {${year}},\n  publisher = {${publisher}},\n  doi = {${doi}},\n  url = {https://doi.org/${doi}}\n}`;
}

module.exports = { stabilizeMixedArabicMarkdown, formatDoiToBibtex };
