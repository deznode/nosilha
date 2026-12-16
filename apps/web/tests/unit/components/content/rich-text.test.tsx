import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RichText } from "@/components/content/rich-text";

const html = (text: string) =>
  render(
    <p>
      <RichText text={text} />
    </p>
  ).container.innerHTML;

describe("RichText", () => {
  it("renders em and strong and keeps the surrounding text", () => {
    expect(html("the title <em>Ilha das Flores</em> (Island)")).toBe(
      "<p>the title <em>Ilha das Flores</em> (Island)</p>"
    );
    expect(html("<strong>Nellie May:</strong> crossed")).toBe(
      "<p><strong>Nellie May:</strong> crossed</p>"
    );
  });

  it("leaves plain text alone", () => {
    expect(html("Brava's story")).toBe("<p>Brava's story</p>");
  });

  it("shows any other markup as typed", () => {
    expect(html('<a href="x">link</a> <em>ok</em>')).toBe(
      '<p>&lt;a href="x"&gt;link&lt;/a&gt; <em>ok</em></p>'
    );
  });
});
