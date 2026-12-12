import { z } from "zod";

const marks = ["bold", "italic", "underline"] as const;
const inlineSchema = z.strictObject({
  text: z.string().max(5000),
  marks: z.array(z.enum(marks)).max(marks.length).optional(),
  href: z.string().max(2048).url().refine((value) => /^https?:\/\//i.test(value), "Los enlaces deben comenzar con http o https.").optional(),
});
const inlineContentSchema = z.array(inlineSchema).max(200);
const blockSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("paragraph"), content: inlineContentSchema }),
  z.strictObject({ type: z.literal("heading"), content: inlineContentSchema }),
  z.strictObject({ type: z.literal("bulletList"), items: z.array(inlineContentSchema).max(100) }),
  z.strictObject({ type: z.literal("orderedList"), items: z.array(inlineContentSchema).max(100) }),
]);

export const richTextDocumentSchema = z.strictObject({
  blocks: z.array(blockSchema).max(100),
});

export type RichTextInline = z.infer<typeof inlineSchema>;
export type RichTextBlock = z.infer<typeof blockSchema>;
export type RichTextDocument = z.infer<typeof richTextDocumentSchema>;

export const emptyRichTextDocument: RichTextDocument = { blocks: [] };

export function parseRichTextDocument(value: string | null | undefined): RichTextDocument | null {
  if (!value?.trim()) return emptyRichTextDocument;

  try {
    const result = richTextDocumentSchema.safeParse(JSON.parse(value));
    if (!result.success) return null;

    const textLength = result.data.blocks.reduce((total, block) => {
      const items = block.type === "bulletList" || block.type === "orderedList"
        ? block.items
        : [block.content];
      return total + items.reduce((itemTotal, item) => itemTotal + item.reduce((lineTotal, part) => lineTotal + part.text.length, 0), 0);
    }, 0);

    return textLength <= 20000 ? result.data : null;
  } catch {
    return null;
  }
}

export function serializeRichTextDocument(document: RichTextDocument) {
  return document.blocks.length ? JSON.stringify(document) : "";
}
