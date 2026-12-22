import { describe, expect, it } from "vitest";

import { normalizeWhatsapp, priceForKind, searchTerm } from "@/lib/api-schemas/marketplace";

describe("normalizeWhatsapp", () => {
  it("adds Brazil's code to a local mobile number", () => {
    expect(normalizeWhatsapp("(84) 99999-0000")).toBe("5584999990000");
  });
  it("keeps a number that already has the country code", () => {
    expect(normalizeWhatsapp("+55 84 99999-0000")).toBe("5584999990000");
  });
  it("refuses something that is not a phone", () => {
    expect(normalizeWhatsapp("12345")).toBeNull();
    expect(normalizeWhatsapp("")).toBeNull();
  });
});

describe("priceForKind", () => {
  it("makes a free listing cost zero", () => {
    expect(priceForKind("gratis", 5000)).toBe(0);
  });
  it("gives an exchange listing no price", () => {
    expect(priceForKind("troca", 5000)).toBeNull();
  });
  it("keeps the price of a sale", () => {
    expect(priceForKind("venda", 28000)).toBe(28000);
  });
});

describe("searchTerm", () => {
  it("removes filter characters", () => {
    expect(searchTerm("bici,(cleta)%")).toBe("bici cleta");
  });
  it("ignores a one-letter search", () => {
    expect(searchTerm("a")).toBeNull();
  });
});