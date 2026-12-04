import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import ThankYou from "./ThankYou";

describe("ThankYou", () => {
  it("shows the heading and the confirmation message", () => {
    render(<ThankYou />);

    expect(screen.getByRole("heading", { name: "Thank you!" })).toBeInTheDocument();
    expect(screen.getByText(/thanks for confirming your subscription/i)).toBeInTheDocument();
  });

  it("links the support email", () => {
    render(<ThankYou />);

    expect(screen.getByRole("link", { name: "support@loremgaming.com" })).toHaveAttribute(
      "href",
      "mailto:support@loremgaming.com"
    );
  });
});

describe("ThankYou accessibility", () => {
  it("is a region labelled by its heading", () => {
    render(<ThankYou />);

    expect(screen.getByRole("region", { name: "Thank you!" })).toBeInTheDocument();
  });

  it("moves focus to the heading when it appears", () => {
    render(<ThankYou />);

    expect(screen.getByRole("heading", { name: "Thank you!" })).toHaveFocus();
  });

  it("keeps the heading out of the Tab order", async () => {
    render(<ThankYou />);

    const heading = screen.getByRole("heading", { name: "Thank you!" });
    expect(heading).toHaveAttribute("tabindex", "-1");

    // From the heading, Tab goes to the next interactive element
    await userEvent.tab();
    expect(screen.getByRole("link", { name: "support@loremgaming.com" })).toHaveFocus();
  });

  it("hides the decorative icon from assistive technology", () => {
    render(<ThankYou />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<ThankYou />);

    expect(await axe(container)).toHaveNoViolations();
  });
});