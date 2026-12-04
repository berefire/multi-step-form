import { PLANS, ADD_ONS } from "@/data/plans";
import { formatPrice, calculateTotal } from "./pricing";

const [online, storage, profile] = ADD_ONS;

describe("formatPrice", () => {
  it.each([
    [9, "monthly", "$9/mo"],
    [90, "yearly", "$90/yr"],
    [0, "monthly", "$0/mo"],
  ])("formats %i (%s) as %s", (amount, billing, expected) => {
    expect(formatPrice(amount, billing)).toBe(expected);
  });

  it("adds a plus sign when sign is true", () => {
    expect(formatPrice(1, "monthly", { sign: true })).toBe("+$1/mo");
    expect(formatPrice(10, "yearly", { sign: true })).toBe("+$10/yr");
  });

  it("has no plus sign by default", () => {
    expect(formatPrice(9, "monthly", {})).toBe("$9/mo");
  });
});

describe("calculateTotal", () => {
  it.each([
    ["arcade", "monthly", 9],
    ["advanced", "monthly", 12],
    ["pro", "monthly", 15],
    ["arcade", "yearly", 90],
    ["advanced", "yearly", 120],
    ["pro", "yearly", 150],
  ])(
    "returns only the plan price for %s (%s) with no add-ons",
    (plan, billing, expected) => {
      expect(calculateTotal({ plan, billing, addOns: [] })).toBe(expected);
    },
  );

  it("adds the selected add-ons (monthly)", () => {
    expect(
      calculateTotal({
        plan: "arcade",
        billing: "monthly",
        addOns: [online.id, storage.id],
      }),
    ).toBe(12); // 9 + 1 + 2
  });

  it("adds every add-on (yearly)", () => {
    expect(
      calculateTotal({
        plan: "pro",
        billing: "yearly",
        addOns: [online.id, storage.id, profile.id],
      }),
    ).toBe(200); // 150 + 10 + 20 + 20
  });

  it("does not depend on the order of the selected add-ons", () => {
    const a = calculateTotal({
      plan: "pro",
      billing: "monthly",
      addOns: [online.id, profile.id],
    });
    const b = calculateTotal({
      plan: "pro",
      billing: "monthly",
      addOns: [profile.id, online.id],
    });
    expect(a).toBe(b);
    expect(a).toBe(18); // 15 + 1 + 2
  });

  it("ignores unknown add-on ids", () => {
    expect(
      calculateTotal({
        plan: "arcade",
        billing: "monthly",
        addOns: ["unknown"],
      }),
    ).toBe(9);
  });

  it("throws for an unknown plan", () => {
    expect(() =>
      calculateTotal({ plan: "gold", billing: "monthly", addOns: [] }),
    ).toThrow();
  });
});

describe("pricing data", () => {
  it.each([...PLANS, ...ADD_ONS].map((item) => [item.id, item]))(
    "%s: the yearly price equals 10 months (2 months free)",
    (_, item) => {
      expect(item.price.yearly).toBe(item.price.monthly * 10);
    },
  );
});
