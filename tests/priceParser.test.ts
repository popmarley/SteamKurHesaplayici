import { describe, expect, it } from "vitest";
import { normalizePriceText, parsePrice } from "../src/utils/priceParser";

describe("parsePrice", () => {
  it.each([
    ["$1.25", 1.25],
    ["$1,234.56", 1234.56],
    ["USD 0.03", 0.03],
    ["1.25 USD", 1.25],
    ["1.25", 1.25],
    ["125", 1.25]
  ])("parses %s", (input, expected) => {
    expect(parsePrice(input)).toBe(expected);
  });

  it("returns null for invalid text", () => {
    expect(parsePrice("abc")).toBeNull();
  });

  it("normalizes pasted price lines", () => {
    expect(normalizePriceText("3\n125\nUSD 12.99\nabc")).toBe("0.03\n1.25\n12.99\nabc");
  });
});
