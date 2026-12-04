import { validatePersonalInfo } from "./validation";

const VALID = {
  name: "Stephen King",
  email: "stephenking@lorem.com",
  phone: "+1 234 567 890",
};
const REQUIRED = "This field is required";

describe("validatePersonalInfo", () => {
  it("returns no errors for valid data", () => {
    expect(validatePersonalInfo(VALID)).toEqual({});
  });

  it("requires every field", () => {
    expect(validatePersonalInfo({ name: "", email: "", phone: "" })).toEqual({
      name: REQUIRED,
      email: REQUIRED,
      phone: REQUIRED,
    });
  });

  it("treats whitespace-only values as empty", () => {
    expect(validatePersonalInfo({ name: "   ", email: " ", phone: "  " })).toEqual({
      name: REQUIRED,
      email: REQUIRED,
      phone: REQUIRED,
    });
  });

  it("returns the errors in field order", () => {
    // App focuses the first invalid field, so the order matters
    const errors = validatePersonalInfo({ name: "", email: "", phone: "" });
    expect(Object.keys(errors)).toEqual(["name", "email", "phone"]);
  });

  it("reports only the invalid field", () => {
    expect(validatePersonalInfo({ ...VALID, email: "stephen@" })).toEqual({
      email: "Invalid email format",
    });
  });

  it.each(["a@b.co", "stephen.king@lorem.com", "user+tag@mail.example.org"])(
    "accepts the email %s",
    (email) => {
      expect(validatePersonalInfo({ ...VALID, email }).email).toBeUndefined();
    }
  );

  it.each(["stephen", "stephen@", "@lorem.com", "stephen@lorem", "ste phen@lorem.com"])(
    "rejects the email %s",
    (email) => {
      expect(validatePersonalInfo({ ...VALID, email }).email).toBe("Invalid email format");
    }
  );

  it.each(["+1 234 567 890", "1234567", "(555) 123-4567", "+52 55 1234 5678"])(
    "accepts the phone %s",
    (phone) => {
      expect(validatePersonalInfo({ ...VALID, phone }).phone).toBeUndefined();
    }
  );

  it.each(["123456", "abc1234567", "123+4567", "1".repeat(21)])(
    "rejects the phone %s",
    (phone) => {
      expect(validatePersonalInfo({ ...VALID, phone }).phone).toBe("Invalid phone number");
    }
  );
});