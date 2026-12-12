"use client";

import { useEffect, useRef } from "react";
import {
  emptyRichTextDocument,
  parseRichTextDocument,
  serializeRichTextDocument,
  type RichTextBlock,
  type RichTextDocument,
  type RichTextInline,
} from "@/src/lib/rich-text";

type RichTextEditorProps = {
  value: string;
  onChange: (value: string) => void;
  labelledBy: string;
  id: string;
};

const blockTags = new Set(["P", "DIV", "H1", "H2", "H3", "H4", "H5", "H6"]);

function appendText(content: RichTextInline[], text: string, activeMarks: RichTextInline["marks"] = [], href?: string) {
  if (!text) return;
  const previous = content.at(-1);
  const previousMarks = previous?.marks ?? [];
  if (previous && previousMarks.join("|") === activeMarks.join("|") && previous.href === href) {
    previous.text += text;
  } else {
    content.push({ text, ...(activeMarks.length ? { marks: activeMarks } : {}), ...(href ? { href } : {}) });
  }
}

function readInline(node: Node, content: RichTextInline[], activeMarks: RichTextInline["marks"] = [], activeHref?: string) {
  if (node.nodeType === Node.TEXT_NODE) {
    appendText(content, node.textContent ?? "", activeMarks, activeHref);
    return;
  }

  if (!(node instanceof Element)) return;
  if (node.tagName === "BR") {
    appendText(content, "\n", activeMarks, activeHref);
    return;
  }

  const nextMarks = new Set(activeMarks);
  if (["B", "STRONG"].includes(node.tagName)) nextMarks.add("bold");
  if (["I", "EM"].includes(node.tagName)) nextMarks.add("italic");
  if (node.tagName === "U") nextMarks.add("underline");
  const nextHref = node.tagName === "A" ? node.getAttribute("href") ?? undefined : activeHref;
  node.childNodes.forEach((child) => readInline(child, content, [...nextMarks], nextHref));
}

function readDocument(root: HTMLDivElement): RichTextDocument {
  const blocks: RichTextBlock[] = [];

  const readNodes = (parent: ParentNode) => {
    parent.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const content: RichTextInline[] = [];
        appendText(content, node.textContent ?? "");
        if (content.length) blocks.push({ type: "paragraph", content });
        return;
      }
      if (!(node instanceof Element)) return;

      if (node.tagName === "UL" || node.tagName === "OL") {
        const items = [...node.children]
          .filter((child) => child.tagName === "LI")
          .map((item) => {
            const content: RichTextInline[] = [];
            item.childNodes.forEach((child) => readInline(child, content));
            return content;
          })
          .filter((content) => content.some((part) => part.text.trim()));
        if (items.length) blocks.push({ type: node.tagName === "UL" ? "bulletList" : "orderedList", items });
        return;
      }

      if (node.tagName === "BR") return;

      if (blockTags.has(node.tagName) && [...node.children].some((child) => blockTags.has(child.tagName) || child.tagName === "UL" || child.tagName === "OL")) {
        readNodes(node);
        return;
      }

      const content: RichTextInline[] = [];
      readInline(node, content);
      if (content.some((part) => part.text.trim())) {
        blocks.push({ type: /^H[1-6]$/.test(node.tagName) ? "heading" : "paragraph", content });
      }
    });
  };

  readNodes(root);
  return { blocks };
}

function escapeHtml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function inlineHtml(content: RichTextInline[]) {
  return content.map((part) => {
    let html = escapeHtml(part.text).replaceAll("\n", "<br>");
    for (const mark of part.marks ?? []) {
      if (mark === "bold") html = `<strong>${html}</strong>`;
      if (mark === "italic") html = `<em>${html}</em>`;
      if (mark === "underline") html = `<u>${html}</u>`;
    }
    if (part.href) html = `<a href="${escapeHtml(part.href)}" target="_blank" rel="noreferrer">${html}</a>`;
    return html;
  }).join("");
}

function documentHtml(document: RichTextDocument) {
  if (!document.blocks.length) return "<p><br></p>";
  return document.blocks.map((block) => {
    if (block.type === "paragraph") return `<p>${inlineHtml(block.content) || "<br>"}</p>`;
    if (block.type === "heading") return `<h3>${inlineHtml(block.content)}</h3>`;
    const tag = block.type === "bulletList" ? "ul" : "ol";
    return `<${tag}>${block.items.map((item) => `<li>${inlineHtml(item)}</li>`).join("")}</${tag}>`;
  }).join("");
}

export function RichTextEditor({ value, onChange, labelledBy, id }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || editor === window.document.activeElement) return;

    const document = parseRichTextDocument(value) ?? emptyRichTextDocument;
    const markup = documentHtml(document);
    if (editor.innerHTML !== markup) editor.innerHTML = markup;
  }, [value]);

  const syncValue = () => {
    const editor = editorRef.current;
    if (!editor) return;
    onChange(serializeRichTextDocument(readDocument(editor)));
  };

  const applyCommand = (command: string, argument?: string) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    window.document.execCommand(command, false, argument);
    syncValue();
  };

  const addLink = () => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || selection.isCollapsed || !selection.rangeCount) {
      window.alert("Selecciona el texto que quieres convertir en enlace.");
      return;
    }

    const range = selection.getRangeAt(0).cloneRange();
    const enteredUrl = window.prompt("Pega el enlace (debe comenzar con https:// o http://):", "https://");
    if (!enteredUrl) return;

    let url: URL;
    try {
      url = new URL(enteredUrl.trim());
    } catch {
      window.alert("Ingresa un enlace válido que comience con https:// o http://.");
      return;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      window.alert("Los enlaces deben comenzar con https:// o http://.");
      return;
    }

    editor.focus();
    const restoredSelection = window.getSelection();
    restoredSelection?.removeAllRanges();
    restoredSelection?.addRange(range);
    window.document.execCommand("createLink", false, url.toString());
    syncValue();
  };

  const toolbarButton = (label: string, command: string, argument?: string, className?: string) => (
    <button
      className={className ? `rich-text-editor__tool ${className}` : "rich-text-editor__tool"}
      type="button"
      aria-label={label}
      title={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => applyCommand(command, argument)}
    >
      {label}
    </button>
  );

  return (
    <div className="rich-text-editor">
      <div className="rich-text-editor__toolbar" role="toolbar" aria-label="Formato del texto">
        {toolbarButton("Negrita", "bold", undefined, "rich-text-editor__tool--bold")}
        {toolbarButton("Cursiva", "italic", undefined, "rich-text-editor__tool--italic")}
        {toolbarButton("Subrayado", "underline", undefined, "rich-text-editor__tool--underline")}
        <button
          className="rich-text-editor__tool"
          type="button"
          aria-label="Insertar enlace"
          title="Insertar enlace"
          onMouseDown={(event) => event.preventDefault()}
          onClick={addLink}
        >Enlace</button>
        <span className="rich-text-editor__divider" aria-hidden="true" />
        {toolbarButton("Viñetas", "insertUnorderedList")}
        {toolbarButton("Lista numerada", "insertOrderedList")}
        <span className="rich-text-editor__divider" aria-hidden="true" />
        {toolbarButton("Subtítulo", "formatBlock", "h3")}
        {toolbarButton("Párrafo", "formatBlock", "p")}
      </div>
      <div
        ref={editorRef}
        id={id}
        className="rich-text-editor__surface"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-labelledby={labelledBy}
        onInput={syncValue}
        onBlur={syncValue}
      />
    </div>
  );
}
