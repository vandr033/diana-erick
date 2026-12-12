import { Fragment, type ReactNode } from "react";
import { parseRichTextDocument, type RichTextInline } from "@/src/lib/rich-text";

function renderInline(content: RichTextInline[], keyPrefix: string) {
  return content.map((part, index) => {
    const lines = part.text.split("\n");
    let rendered: ReactNode = lines.map((line, lineIndex) => (
      <Fragment key={`${keyPrefix}-${index}-line-${lineIndex}`}>
        {lineIndex > 0 && <br />}
        {line}
      </Fragment>
    ));

    for (const mark of part.marks ?? []) {
      if (mark === "bold") rendered = <strong key={`${keyPrefix}-${index}-bold`}>{rendered}</strong>;
      if (mark === "italic") rendered = <em key={`${keyPrefix}-${index}-italic`}>{rendered}</em>;
      if (mark === "underline") rendered = <u key={`${keyPrefix}-${index}-underline`}>{rendered}</u>;
    }
    if (part.href) rendered = <a key={`${keyPrefix}-${index}-link`} href={part.href} target="_blank" rel="noreferrer">{rendered}</a>;

    return <span key={`${keyPrefix}-${index}`}>{rendered}</span>;
  });
}

export function RichTextContent({ value, className }: { value: string | null | undefined; className?: string }) {
  const document = parseRichTextDocument(value);
  if (!document?.blocks.length) return null;

  return (
    <div className={className}>
      {document.blocks.map((block, index) => {
        if (block.type === "paragraph") return <p key={index}>{renderInline(block.content, `p-${index}`)}</p>;
        if (block.type === "heading") return <h3 key={index}>{renderInline(block.content, `h-${index}`)}</h3>;

        const List = block.type === "bulletList" ? "ul" : "ol";
        return (
          <List key={index}>
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>{renderInline(item, `l-${index}-${itemIndex}`)}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
