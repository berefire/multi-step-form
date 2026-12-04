import { shake } from "./shake";

function mockReducedMotion(reduce) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({ matches: reduce })
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("shake", () => {
  it("animates the element when reduced motion is off", () => {
    mockReducedMotion(false);
    const element = { animate: vi.fn() };

    shake(element);

    expect(element.animate).toHaveBeenCalledTimes(1);
    expect(element.animate).toHaveBeenCalledWith(
      expect.any(Array),
      expect.objectContaining({ duration: 400 })
    );
  });

  it("does not animate when the user prefers reduced motion", () => {
    mockReducedMotion(true);
    const element = { animate: vi.fn() };

    shake(element);

    expect(element.animate).not.toHaveBeenCalled();
  });

  it("does nothing when the element is missing", () => {
    expect(() => shake(undefined)).not.toThrow();
    expect(() => shake(null)).not.toThrow();
  });

  it("does nothing when animate is not supported", () => {
    // No matchMedia mock: jsdom doesn't have it, so this also proves
    // the animate check runs first
    expect(() => shake({})).not.toThrow();
  });
});