import fs from "fs";
import path from "path";
import { marked } from "marked";
import type { Renderer } from "marked";
import hljs from "highlight.js/lib/core";
import javascript from "highlight.js/lib/languages/javascript";
import typescript from "highlight.js/lib/languages/typescript";
import python from "highlight.js/lib/languages/python";
import java from "highlight.js/lib/languages/java";
import cpp from "highlight.js/lib/languages/cpp";
import c from "highlight.js/lib/languages/c";
import sql from "highlight.js/lib/languages/sql";
import bash from "highlight.js/lib/languages/bash";
import xml from "highlight.js/lib/languages/xml";
import css from "highlight.js/lib/languages/css";
import json from "highlight.js/lib/languages/json";
import yaml from "highlight.js/lib/languages/yaml";
import markdown from "highlight.js/lib/languages/markdown";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import nginx from "highlight.js/lib/languages/nginx";
import { cache } from "react";
import markedKatex from "marked-katex-extension";

// Selective hljs registration for minimal bundle size
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("js", javascript);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("ts", typescript);
hljs.registerLanguage("python", python);
hljs.registerLanguage("py", python);
hljs.registerLanguage("java", java);
hljs.registerLanguage("cpp", cpp);
hljs.registerLanguage("c++", cpp);
hljs.registerLanguage("c", c);
hljs.registerLanguage("sql", sql);
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("sh", bash);
hljs.registerLanguage("zsh", bash);
hljs.registerLanguage("html", xml);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("css", css);
hljs.registerLanguage("json", json);
hljs.registerLanguage("yaml", yaml);
hljs.registerLanguage("markdown", markdown);
hljs.registerLanguage("md", markdown);
hljs.registerLanguage("dockerfile", dockerfile);
hljs.registerLanguage("nginx", nginx);

// Configure marked with options
marked.setOptions({
  gfm: true,
  breaks: true,
});

const normalizeImageSrc = (href: string | null) => {
  if (!href) return "";
  const trimmed = href.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  let normalized = trimmed;
  while (normalized.startsWith("../")) {
    normalized = normalized.slice(3);
  }
  if (normalized.startsWith("./")) {
    normalized = normalized.slice(2);
  }
  if (normalized.startsWith("images/")) {
    return `/${normalized}`;
  }
  return normalized;
};

// In-memory cache for parsed markdown contents
const contentCache = new Map<string, { content: string; title: string; headings: { id: string; text: string; level: number }[] }>();

export const getMarkdownContent = cache(async function getMarkdownContent(filePath: string): Promise<{
  content: string;
  title: string;
  headings: { id: string; text: string; level: number }[];
}> {
  if (contentCache.has(filePath)) {
    return contentCache.get(filePath)!;
  }

  const fullPath = path.join(process.cwd(), filePath);
  try {
    const fileContent = await fs.promises.readFile(fullPath, "utf-8");

    // Parse headings for TOC (excluding code blocks)
    const headings: { id: string; text: string; level: number }[] = [];
    const idCountMap = new Map<string, number>();
    const contentWithoutCodeBlocks = fileContent.replace(/```[\s\S]*?```/g, "");
    const headingRegex = /^(#{1,2})\s+(.+)$/gm;
    let match;
    while ((match = headingRegex.exec(contentWithoutCodeBlocks)) !== null) {
      const level = match[1].length;
      const text = match[2].trim();
      let id = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-");
      if (idCountMap.has(id)) {
        const count = idCountMap.get(id)! + 1;
        idCountMap.set(id, count);
        id = `${id}-${count}`;
      } else {
        idCountMap.set(id, 0);
      }
      headings.push({ id, text, level });
    }

    const titleMatch = fileContent.match(/^#\s+(.+)$/m);
    const title = titleMatch
      ? titleMatch[1].trim()
      : filePath.split("/").pop()?.replace(".md", "") || "Untitled";

    const customRenderer = new marked.Renderer();
    const rendererIdCountMap = new Map<string, number>();
    
    customRenderer.heading = function (text: string, level: number) {
      let id = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-");
      if (rendererIdCountMap.has(id)) {
        const count = rendererIdCountMap.get(id)! + 1;
        rendererIdCountMap.set(id, count);
        id = `${id}-${count}`;
      } else {
        rendererIdCountMap.set(id, 0);
      }
      return `<h${level} id="${id}">${text}</h${level}>`;
    };

    customRenderer.code = function (code: string, language: string | undefined) {
      const lang = language || "";

      // Mermaid diagrams: output raw markup for client-side rendering
      if (lang === "mermaid") {
        const encoded = encodeURIComponent(code);
        return `<div class="mermaid not-prose" data-graph="${encoded}">${code}</div>`;
      }

      let highlighted: string;
      if (lang && hljs.getLanguage(lang)) {
        try {
          highlighted = hljs.highlight(code, { language: lang }).value;
        } catch {
          highlighted = code;
        }
      } else {
        try {
          highlighted = hljs.highlightAuto(code).value;
        } catch {
          highlighted = code;
        }
      }
      return `<pre><code class="hljs language-${lang}">${highlighted}</code></pre>`;
    };

    (
      customRenderer as Renderer & {
        image: (
          href: string | null,
          title: string | null,
          text: string,
        ) => string;
      }
    ).image = (href, title, text) => {
      const src = normalizeImageSrc(href);
      const titleAttr = title ? ` title="${title}"` : "";
      return `<img src="${src}" alt="${text}"${titleAttr} />`;
    };

    marked.use(markedKatex({ nonStandard: true, throwOnError: false }));
    marked.use({ renderer: customRenderer });

    const content = marked.parse(fileContent) as string;
    const result = { content, title, headings };
    contentCache.set(filePath, result);
    return result;
  } catch (error) {
    console.error(`Error reading file: ${filePath}`, error);
    return {
      content: "<p>Could not load this note.</p>",
      title: "Error",
      headings: [],
    };
  }
});

export const getAllMarkdownPaths = cache(function getAllMarkdownPaths(): string[] {
  const paths: string[] = [];
  function scanDir(dir: string, basePath = "") {
    const items = fs.readdirSync(dir);
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const relativePath = basePath ? `${basePath}/${item}` : item;
      const stat = fs.statSync(fullPath);
      if (
        stat.isDirectory() &&
        !item.startsWith(".") &&
        !["node_modules", "src", "assets", ".next", "images"].includes(item)
      ) {
        scanDir(fullPath, relativePath);
      } else if (item.endsWith(".md")) {
        paths.push(relativePath.replace(".md", ""));
      }
    }
  }
  scanDir(process.cwd());
  return paths;
});
