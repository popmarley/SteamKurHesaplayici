import { describe, expect, it } from "vitest";
import { formatApproxTry, formatTry } from "../src/utils/formatCurrency";

describe("formatCurrency", () => {
  it("formats TRY with Turkish separators", () => {
    expect(formatTry(1234.56)).toBe("₺1.234,56");
  });

  it("formats approximate TRY values", () => {
    expect(formatApproxTry(56.9875)).toBe("≈ ₺56,99");
  });
});
