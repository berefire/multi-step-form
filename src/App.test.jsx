import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { ADD_ONS } from "@/data/plans";
import App from "./App";

const [online, storage] = ADD_ONS;

async function fillPersonalInfo(user) {
  await user.type(screen.getByLabelText("Name"), "Stephen King");
  await user.type(
    screen.getByLabelText("Email Address"),
    "stephenking@lorem.com",
  );
  await user.type(screen.getByLabelText("Phone Number"), "+1 234 567 890");
}

function clickNext(user) {
  return user.click(screen.getByRole("button", { name: /next step/i }));
}

function currentStepLabel() {
  const items = screen.getAllByRole("listitem");
  return items.find((item) => item.getAttribute("aria-current") === "step");
}

describe("App", () => {
  it("starts on the Personal info step", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Personal info" }),
    ).toBeInTheDocument();
    expect(currentStepLabel()).toHaveTextContent(/your info/i);
    expect(
      screen.queryByRole("button", { name: /go back/i }),
    ).not.toBeInTheDocument();
  });

  it("shows errors and focuses the first invalid field on an empty submit", async () => {
    const user = userEvent.setup();
    render(<App />);

    await clickNext(user);

    expect(screen.getAllByText("This field is required")).toHaveLength(3);
    expect(screen.getByLabelText("Name")).toHaveFocus();
    expect(
      screen.getByRole("heading", { name: "Personal info" }),
    ).toBeInTheDocument();
  });

  it("blocks navigation and explains the error for an invalid email", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("Name"), "Stephen King");
    await user.type(screen.getByLabelText("Email Address"), "not-an-email");
    await user.type(screen.getByLabelText("Phone Number"), "+1 234 567 890");
    await clickNext(user);

    const email = screen.getByLabelText("Email Address");

    // The specific message, connected to the field
    expect(email).toBeInvalid();
    expect(email).toHaveAccessibleDescription("Invalid email format");
    expect(email).toHaveFocus();

    // Only the email has an error
    expect(
      screen.queryByText("This field is required"),
    ).not.toBeInTheDocument();

    // Navigation is blocked
    expect(
      screen.getByRole("heading", { name: "Personal info" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Select your plan" }),
    ).not.toBeInTheDocument();
  });

  it("clears a field's error as soon as the user types in it", async () => {
    const user = userEvent.setup();
    render(<App />);

    await clickNext(user);
    await user.type(screen.getByLabelText("Name"), "S");

    expect(screen.getByLabelText("Name")).not.toBeInvalid();
    expect(screen.getAllByText("This field is required")).toHaveLength(2);
  });

  it("advances with Enter when the data is valid", async () => {
    const user = userEvent.setup();
    render(<App />);

    await fillPersonalInfo(user);
    await user.keyboard("{Enter}");

    expect(
      await screen.findByRole("heading", { name: "Select your plan" }),
    ).toBeInTheDocument();
    expect(currentStepLabel()).toHaveTextContent(/select plan/i);
  });

  it("completes the whole flow with the right total", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Step 1
    await fillPersonalInfo(user);
    await clickNext(user);

    // Step 2: Pro + yearly
    await user.click(screen.getByRole("radio", { name: /pro/i }));
    await user.click(screen.getByRole("switch", { name: /yearly billing/i }));
    await clickNext(user);

    // Step 3: two add-ons
    await user.click(
      screen.getByRole("checkbox", { name: new RegExp(online.name, "i") }),
    );
    await user.click(
      screen.getByRole("checkbox", { name: new RegExp(storage.name, "i") }),
    );
    await clickNext(user);

    // Step 4: summary
    expect(
      screen.getByRole("heading", { name: "Finishing up" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/pro \(yearly\)/i)).toBeInTheDocument();
    expect(screen.getByText("+$180/yr")).toBeInTheDocument(); // 150 + 10 + 20

    // Confirm
    await user.click(screen.getByRole("button", { name: /confirm/i }));

    const thanks = await screen.findByRole("heading", { name: "Thank you!" });
    expect(thanks).toHaveFocus();
    expect(currentStepLabel()).toHaveTextContent(/summary/i);
    expect(
      screen.queryByRole("button", { name: /go back/i }),
    ).not.toBeInTheDocument();
  });

  it("keeps the choices when going back", async () => {
    const user = userEvent.setup();
    render(<App />);

    await fillPersonalInfo(user);
    await clickNext(user);
    await user.click(screen.getByRole("radio", { name: /pro/i }));
    await user.click(screen.getByRole("switch", { name: /yearly billing/i }));
    await clickNext(user);

    await user.click(screen.getByRole("button", { name: /go back/i }));

    expect(screen.getByRole("radio", { name: /pro/i })).toBeChecked();
    expect(
      screen.getByRole("switch", { name: /yearly billing/i }),
    ).toBeChecked();
  });

  it('goes back to the plan step from the summary with "Change"', async () => {
    const user = userEvent.setup();
    render(<App />);

    await fillPersonalInfo(user);
    await clickNext(user);
    await user.click(screen.getByRole("radio", { name: /pro/i }));
    await clickNext(user);
    await user.click(
      screen.getByRole("checkbox", { name: new RegExp(online.name, "i") }),
    );
    await clickNext(user);

    await user.click(screen.getByRole("button", { name: "Change plan" }));

    expect(
      screen.getByRole("heading", { name: "Select your plan" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /pro/i })).toBeChecked();

    // The add-on selection is kept too
    await clickNext(user);
    expect(
      screen.getByRole("checkbox", { name: new RegExp(online.name, "i") }),
    ).toBeChecked();
  });

  it("always has a plan selected, so the plan step can't be submitted empty", async () => {
    const user = userEvent.setup();
    render(<App />);

    await fillPersonalInfo(user);
    await clickNext(user);

    const radios = screen.getAllByRole("radio");
    expect(radios.filter((radio) => radio.checked)).toHaveLength(1);

    // Clicking the selected plan again doesn't unselect it
    const selected = radios.find((radio) => radio.checked);
    await user.click(selected);
    expect(selected).toBeChecked();

    await clickNext(user);
    expect(
      screen.getByRole("heading", { name: "Pick add-ons" }),
    ).toBeInTheDocument();
  });

  it("moves focus to the heading of each new step", async () => {
  const user = userEvent.setup();
  render(<App />);

  // Not on page load
  expect(screen.getByRole("heading", { name: "Personal info" })).not.toHaveFocus();

  await fillPersonalInfo(user);
  await clickNext(user);
  expect(screen.getByRole("heading", { name: "Select your plan" })).toHaveFocus();

  await user.click(screen.getByRole("button", { name: /go back/i }));
  expect(screen.getByRole("heading", { name: "Personal info" })).toHaveFocus();
});
});

describe("App accessibility", () => {
  it("has no detectable accessibility violations on the first step", async () => {
    const { container } = render(<App />);

    expect(await axe(container)).toHaveNoViolations();
  });

  it("has no detectable accessibility violations with errors shown", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await clickNext(user);

    expect(await axe(container)).toHaveNoViolations();
  });
});
