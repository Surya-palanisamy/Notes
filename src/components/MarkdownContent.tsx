"use client";
import { useState, useEffect, useRef } from "react";
import { useTheme } from "./ThemeProvider";

interface MarkdownContentProps {
  content: string;
}

const COPY_BUTTON_CLASS = "copy-button";
const COPY_BUTTON_CLASSES =
  "absolute top-3 right-3 p-1.5 text-neutral-400 light:text-black bg-white/5 border border-white/10 rounded-md hover:bg-white/10 hover:text-neutral-200 light:hover:text-black transition-colors";
const COPY_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
const CHECK_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

let mermaidCounter = 0;

export function MarkdownContent({ content }: MarkdownContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let isMounted = true;

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const button = target.closest(
        `.${COPY_BUTTON_CLASS}`,
      ) as HTMLButtonElement | null;
      if (!button || !container.contains(button)) return;
      const wrapper = button.closest(".code-block-wrapper");
      const pre = wrapper
        ? wrapper.querySelector("pre")
        : button.closest("pre");
      const code = pre?.querySelector("code");
      const text = code?.textContent ?? "";
      navigator.clipboard
        .writeText(text)
        .then(() => {
          button.innerHTML = CHECK_ICON;
          window.setTimeout(() => {
            button.innerHTML = COPY_ICON;
          }, 1500);
        })
        .catch((error) => {
          console.error("Failed to copy:", error);
        });
    };

    const addButtons = () => {
      const blocks = container.querySelectorAll("pre");
      blocks.forEach((pre) => {
        // Skip pre elements inside mermaid-rendered output
        if (pre.closest(".mermaid")) return;
        if (pre.parentElement?.classList.contains("code-block-wrapper")) return;
        const wrapper = document.createElement("div");
        wrapper.className = "code-block-wrapper relative group my-5";
        pre.parentNode?.insertBefore(wrapper, pre);
        wrapper.appendChild(pre);
        // Remove vertical margins from pre since the wrapper handles them
        pre.style.marginTop = "0";
        pre.style.marginBottom = "0";
        const button = document.createElement("button");
        button.type = "button";
        button.className = `${COPY_BUTTON_CLASS} ${COPY_BUTTON_CLASSES}`;
        button.innerHTML = COPY_ICON;
        wrapper.appendChild(button);
      });
    };

    // Render Mermaid diagrams
    const renderMermaid = async () => {
      const mermaidDivs = container.querySelectorAll<HTMLElement>(".mermaid");
      if (mermaidDivs.length === 0) return;

      try {
        const mermaidModule = await import("mermaid");
        const mermaid = mermaidModule.default;

        mermaid.initialize({
          startOnLoad: false,
          theme: theme === "dark" ? "dark" : "default",
          securityLevel: "loose",
          fontFamily: "Inter, system-ui, -apple-system, sans-serif",
          fontSize: 13,
          flowchart: {
            htmlLabels: true,
            useMaxWidth: true,
            padding: 20,
            nodeSpacing: 40,
            rankSpacing: 40,
          },
          sequence: {
            useMaxWidth: true,
            boxMargin: 10,
          },
          gantt: {
            useMaxWidth: true,
          },
        });

        for (let i = 0; i < mermaidDivs.length; i++) {
          if (!isMounted) return;
          const div = mermaidDivs[i];

          const rawEncoded = div.getAttribute("data-graph");
          let graphDefinition = rawEncoded
            ? decodeURIComponent(rawEncoded)
            : div.textContent || "";

          graphDefinition = graphDefinition.trim();
          if (!graphDefinition) continue;

          // Cache raw graph definition in attribute so future re-renders (theme toggles) never fail
          if (!div.getAttribute("data-graph")) {
            div.setAttribute("data-graph", encodeURIComponent(graphDefinition));
          }

          const id = `mermaid-svg-${++mermaidCounter}-${Date.now()}`;
          try {
            const { svg } = await mermaid.render(id, graphDefinition);
            if (!isMounted) return;
            div.innerHTML = svg;
            div.classList.add("mermaid-rendered");
          } catch (err) {
            console.error("Mermaid render error:", err);
            const tempElem = document.getElementById(id);
            if (tempElem) tempElem.remove();

            div.innerHTML = `<pre style="color: #f87171; padding: 1rem; border: 1px solid rgba(248, 113, 113, 0.3); border-radius: 0.5rem; background: rgba(248, 113, 113, 0.05); font-size: 0.875rem;"><code>${graphDefinition}</code></pre>`;
          }
        }
      } catch (err) {
        console.error("Failed to load mermaid:", err);
      }
    };

    const groupCodeBlocks = () => {
      const wrappers = Array.from(
        container.querySelectorAll(".code-block-wrapper"),
      );
      if (wrappers.length === 0) return;

      let currentGroup: Element[] = [wrappers[0]];
      const groups: Element[][] = [];

      for (let i = 1; i < wrappers.length; i++) {
        const prev = wrappers[i - 1];
        const curr = wrappers[i];

        let node = prev.nextSibling;
        let isAdjacent = true;
        while (node && node !== curr) {
          if (
            node.nodeType !== Node.TEXT_NODE ||
            (node.textContent && node.textContent.trim() !== "")
          ) {
            isAdjacent = false;
            break;
          }
          node = node.nextSibling;
        }

        if (isAdjacent) {
          currentGroup.push(curr);
        } else {
          groups.push(currentGroup);
          currentGroup = [curr];
        }
      }
      groups.push(currentGroup);

      groups.forEach((group) => {
        if (group.length <= 1) return;

        const tabsWrapper = document.createElement("div");
        tabsWrapper.className = "code-tabs-wrapper my-5";

        const header = document.createElement("div");
        header.className = "code-tab-header";
        tabsWrapper.appendChild(header);

        const contentArea = document.createElement("div");
        contentArea.className = "code-tab-content relative";
        tabsWrapper.appendChild(contentArea);

        group[0].parentNode?.insertBefore(tabsWrapper, group[0]);

        group.forEach((wrapper, index) => {
          const w = wrapper as HTMLElement;
          w.classList.remove("my-5");
          w.classList.add("m-0");

          const pre = w.querySelector("pre");
          pre?.classList.add("has-tabs");

          let lang = "Code";
          const codeElement = w.querySelector("code");
          if (codeElement && codeElement.className) {
            const match = codeElement.className.match(/language-(\w+)/);
            if (match) {
              lang = match[1];
              if (lang === "java") lang = "Java";
              else if (lang === "python") lang = "Python";
              else if (lang === "cpp") lang = "C++";
              else if (lang === "c") lang = "C";
              else if (lang === "js" || lang === "javascript")
                lang = "JavaScript";
              else lang = lang.charAt(0).toUpperCase() + lang.slice(1);
            }
          }

          const btn = document.createElement("button");
          btn.textContent = lang;
          btn.className = "code-tab-btn";
          btn.setAttribute("data-active", index === 0 ? "true" : "false");
          header.appendChild(btn);

          contentArea.appendChild(w);

          if (index !== 0) {
            w.style.display = "none";
          }

          btn.addEventListener("click", () => {
            group.forEach((wr) => ((wr as HTMLElement).style.display = "none"));
            Array.from(header.children).forEach((b) =>
              b.setAttribute("data-active", "false"),
            );

            w.style.display = "block";
            btn.setAttribute("data-active", "true");
          });
        });
      });
    };

    // Render mermaid diagrams first, then add copy buttons and group code blocks
    renderMermaid().then(() => {
      addButtons();
      groupCodeBlocks();
    });

    container.addEventListener("click", handleClick);
    return () => {
      isMounted = false;
      container.removeEventListener("click", handleClick);
    };
  }, [content, theme]);

  return (
    <div
      ref={containerRef}
      className="prose prose-sm sm:prose md:prose-base max-w-none"
      dangerouslySetInnerHTML={{ __html: content }}
      suppressHydrationWarning
    />
  );
}
