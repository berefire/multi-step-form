import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import PersonalInfo from "./PersonalInfo";

const EMPTY = { name: "", email: "", phone: "" };
const REQUIRED = "This field is required";

function renderStep(props = {}) {
  const onChange = vi.fn();
  const utils = render(
    <PersonalInfo data={EMPTY} errors={{}} onChange={onChange} {...props} />,
  );
  return { onChange, ...utils };
}

describe("PersonalInfo", () => {
  it("shows the title and description", () => {
    renderStep();

    expect(
      screen.getByRole("heading", { name: "Personal info" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Please provide your name, email address, and phone number.",
      ),
    ).toBeInTheDocument();
  });

  it("shows the values it receives", () => {
    renderStep({
      data: {
        name: "Stephen King",
        email: "stephenking@lorem.com",
        phone: "+1 234 567 890",
      },
    });

    expect(screen.getByLabelText("Name")).toHaveValue("Stephen King");
    expect(screen.getByLabelText("Email Address")).toHaveValue(
      "stephenking@lorem.com",
    );
    expect(screen.getByLabelText("Phone Number")).toHaveValue("+1 234 567 890");
  });

  it.each([
    ["Name", "name"],
    ["Email Address", "email"],
    ["Phone Number", "phone"],
  ])(
    'reports changes in "%s" with the field name "%s"',
    async (label, field) => {
      const { onChange } = renderStep();

      await userEvent.type(screen.getByLabelText(label), "a");

      expect(onChange).toHaveBeenCalledWith(field, "a");
    },
  );

  it("shows only the errors it receives", () => {
    renderStep({ errors: { email: "Invalid email format" } });

    expect(screen.getByText("Invalid email format")).toBeInTheDocument();
    expect(screen.queryByText(REQUIRED)).not.toBeInTheDocument();
  });

  it("marks every field as required", () => {
    renderStep();

    ["Name", "Email Address", "Phone Number"].forEach((label) => {
      expect(screen.getByLabelText(label)).toBeRequired();
    });
  });
});

describe("PersonalInfo accessibility", () => {
  it("is a region labelled by its heading", () => {
    renderStep();

    expect(
      screen.getByRole("region", { name: "Personal info" }),
    ).toBeInTheDocument();
  });

  it("uses input types and autocomplete that help users fill in the form", () => {
    renderStep();

    expect(screen.getByLabelText("Name")).toHaveAttribute(
      "autocomplete",
      "name",
    );
    expect(screen.getByLabelText("Email Address")).toHaveAttribute(
      "type",
      "email",
    );
    expect(screen.getByLabelText("Email Address")).toHaveAttribute(
      "autocomplete",
      "email",
    );
    expect(screen.getByLabelText("Phone Number")).toHaveAttribute(
      "type",
      "tel",
    );
    expect(screen.getByLabelText("Phone Number")).toHaveAttribute(
      "autocomplete",
      "tel",
    );
  });

  it("marks each field with an error as invalid and describes the error", () => {
    renderStep({
      errors: { name: REQUIRED, email: REQUIRED, phone: REQUIRED },
    });

    ["Name", "Email Address", "Phone Number"].forEach((label) => {
      const input = screen.getByLabelText(label);
      expect(input).toBeInvalid();
      expect(input).toHaveAccessibleDescription(REQUIRED);
    });
  });

  it("follows a logical Tab order", async () => {
    renderStep();

    await userEvent.tab();
    expect(screen.getByLabelText("Name")).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByLabelText("Email Address")).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByLabelText("Phone Number")).toHaveFocus();
  });

  it.each([
    ["without errors", {}],
    ["with errors", { name: REQUIRED, email: REQUIRED, phone: REQUIRED }],
  ])("has no detectable accessibility violations (%s)", async (_, errors) => {
    const { container } = renderStep({ errors });

    expect(await axe(container)).toHaveNoViolations();
  });
});
