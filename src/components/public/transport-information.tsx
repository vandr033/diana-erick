import { parseRichTextDocument } from "@/src/lib/rich-text";
import { RichTextContent } from "@/src/components/rich-text/rich-text-content";

const emptyMessage = "Los detalles del transporte para este día estarán disponibles pronto.";

export function TransportInformation({ value, className }: { value: string | null | undefined; className?: string }) {
  const document = parseRichTextDocument(value);
  const classNames = [className, "transport-information"].filter(Boolean).join(" ");

  if (document?.blocks.length) {
    return <RichTextContent value={value} className={classNames} />;
  }

  return <p className={classNames}>{emptyMessage}</p>;
}
