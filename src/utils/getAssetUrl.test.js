import { getAssetUrl } from "./getAssetUrl";

const BASE = import.meta.env.BASE_URL;

describe("getAssetUrl", () => {
  it.each([
    ["a path starting with ./", "./assets/icons/icon-arcade.svg"],
    ["a path starting with /", "/assets/icons/icon-arcade.svg"],
    ["a path with no prefix", "assets/icons/icon-arcade.svg"],
  ])("resolves %s with the base URL", (_, path) => {
    expect(getAssetUrl(path)).toBe(`${BASE}assets/icons/icon-arcade.svg`);
  });

  it("only removes the prefix at the start of the path", () => {
    expect(getAssetUrl("assets/./icons/a.svg")).toBe(`${BASE}assets/./icons/a.svg`);
  });

  it("does not change a path that starts with ../", () => {
    expect(getAssetUrl("../images/a.svg")).toBe(`${BASE}../images/a.svg`);
  });

  it("returns the base URL for an empty string", () => {
    expect(getAssetUrl("")).toBe(BASE);
  });

  it("never produces a double slash after the base", () => {
    expect(getAssetUrl("/assets/a.svg")).not.toContain("//assets");
  });

  it.each([undefined, null, 42, {}, ["a.svg"]])(
    "throws a TypeError when the path is %j",
    (value) => {
      expect(() => getAssetUrl(value)).toThrow(TypeError);
    }
  );

  it("includes the received value in the error message", () => {
    expect(() => getAssetUrl(42)).toThrow("getAssetUrl expected a string, but received: 42");
  });
});