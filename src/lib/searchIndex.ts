import fs from "fs";
import path from "path";
import { getManifest, getAllEntries } from "@/lib/manifest";

export interface SearchEntry {
  name: string;
  path: string;
  parentPath: string;
  contentLower: string;
  originalContent: string;
  headings: { id: string; text: string; index: number }[];
}

export interface SearchResult {
  name: string;
  path: string;
  parentPath: string;
  excerpt: string;
  anchor: string;
}

let cachedSearchEntries: SearchEntry[] | null = null;

export function getSearchIndex(): SearchEntry[] {
  if (cachedSearchEntries) {
    return cachedSearchEntries;
  }

  const manifest = getManifest();
  const entries = getAllEntries(manifest);
  const searchEntries: SearchEntry[] = [];

  for (const entry of entries) {
    if (!entry.path) continue;
    try {
      const fullPath = path.join(process.cwd(), entry.path);
      if (fs.existsSync(fullPath)) {
        const content = fs.readFileSync(fullPath, "utf8");
        const contentWithoutCode = content.replace(/```[\s\S]*?```/g, (m) =>
          " ".repeat(m.length),
        );

        const headingRegex = /^(#{1,6})\s+(.+)$/gm;
        let headingMatch;
        const headings: { id: string; text: string; index: number }[] = [];
        const rendererIdCountMap = new Map<string, number>();

        while (
          (headingMatch = headingRegex.exec(contentWithoutCode)) !== null
        ) {
          const text = headingMatch[2].trim();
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

          headings.push({
            id,
            text,
            index: headingMatch.index,
          });
        }

        searchEntries.push({
          name: entry.name,
          path: entry.path,
          parentPath: entry.parentPath,
          contentLower: content.toLowerCase(),
          originalContent: content,
          headings,
        });
      }
    } catch (error) {
      console.error(`Error building search index for ${entry.path}:`, error);
    }
  }

  cachedSearchEntries = searchEntries;
  return cachedSearchEntries;
}

export function searchNotes(query: string): SearchResult[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  const index = getSearchIndex();
  const results: SearchResult[] = [];

  for (const entry of index) {
    const titleMatch =
      entry.name.toLowerCase().includes(q) ||
      entry.path.toLowerCase().includes(q);

    const contentIndex = entry.contentLower.indexOf(q);
    const isMatch = titleMatch || contentIndex !== -1;

    if (!isMatch) continue;

    let excerpt = "";
    let anchor = "";

    if (contentIndex !== -1) {
      const snippetRadius = 40;
      let start = Math.max(0, contentIndex - snippetRadius);
      let end = Math.min(
        entry.originalContent.length,
        contentIndex + q.length + snippetRadius,
      );

      excerpt = entry.originalContent
        .substring(start, end)
        .replace(/\n/g, " ")
        .replace(/\s+/g, " ");

      if (start > 0) excerpt = "..." + excerpt;
      if (end < entry.originalContent.length) excerpt = excerpt + "...";

      excerpt = excerpt.replace(/[#*_`]/g, "");

      let lastHeadingId = "";
      for (const h of entry.headings) {
        if (h.index <= contentIndex) {
          lastHeadingId = h.id;
        } else {
          break;
        }
      }
      if (lastHeadingId) {
        anchor = "#" + lastHeadingId;
      }
    }

    results.push({
      name: entry.name,
      path: entry.path,
      parentPath: entry.parentPath,
      excerpt,
      anchor,
    });
  }

  return results.slice(0, 15);
}
