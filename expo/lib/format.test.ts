import { describe, expect, it } from "bun:test";

import { parsePrice, priceLabel, timeAgo } from "./format";

describe("priceLabel", () => {
  it("shows reais without cents for a whole price", () => {
    expect(priceLabel("venda", 28000)).toBe("R$ 280");
    expect(priceLabel("venda", 125050)).toBe("R$ 1.250,50");
  });
  it("names free and exchange listings instead of a price", () => {
    expect(priceLabel("gratis", 0)).toBe("Grátis");
    expect(priceLabel("troca", null)).toBe("Troca");
    expect(priceLabel("servico", null)).toBe("A combinar");
  });
});

describe("parsePrice", () => {
  it("reads prices the way people type them", () => {
    expect(parsePrice("1.250,50")).toBe(125050);
    expect(parsePrice("R$ 30")).toBe(3000);
    expect(parsePrice("45,9")).toBe(4590);
    expect(parsePrice("1.200")).toBe(120000);
  });
  it("refuses text with no number", () => {
    expect(parsePrice("a combinar")).toBeNull();
  });
});

describe("timeAgo", () => {
  it("speaks in minutes, hours and days", () => {
    const now = new Date("2026-12-22T12:00:00Z");
    expect(timeAgo("2026-12-22T11:30:00Z", now)).toBe("há 30 min");
    expect(timeAgo("2026-12-22T09:00:00Z", now)).toBe("há 3 h");
    expect(timeAgo("2026-12-21T09:00:00Z", now)).toBe("ontem");
    expect(timeAgo("2026-12-10T09:00:00Z", now)).toBe("há 12 dias");
  });
});