import { Fragment, type ReactNode } from "react";

const TAG = /<(em|strong)>(.*?)<\/\1>/g;

/**
 * Renders typed editorial text that marks emphasis with `<em>` or `<strong>`
 * (`HistoryProse` in `lib/content/history`). Those two tags, unnested, are all it
 * understands; any other markup shows as typed, so data can't inject HTML.
 */
export function RichText({ text }: { text: string }): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TAG)) {
    const [whole, tag, inner] = match;
    if (match.index > last) parts.push(text.slice(last, match.index));
    const Tag = tag as "em" | "strong";
    parts.push(<Tag key={match.index}>{inner}</Tag>);
    last = match.index + whole.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <Fragment>{parts}</Fragment>;
}
