import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { PLANS, ADD_ONS } from "@/data/plans";
import Summary from "./Summary";

const [arcade, , pro] = PLANS;
const [online, storage] = ADD_ONS;

function renderSummary(props = {}) {
  const onChangePlan = vi.fn();
  const utils = render(
    <Summary
      plan={arcade.id}
      billing="monthly"
      selectedAddOns={[online.id, storage.id]}
      onChangePlan={onChangePlan}
      {...props}
    />
  );
  return { onChangePlan, ...utils };
}

describe("Summary", () => {
  it("shows the title and description", () => {
    renderSummary();

    expect(screen.getByRole("heading", { name: "Finishing up" })).toBeInTheDocument();
    expect(
      screen.getByText("Double-check everything looks OK before confirming.")
    ).toBeInTheDocument();
  });

  it("shows the plan with its period and price (monthly)", () => {
    renderSummary();

    expect(screen.getByText(`${arcade.name} (Monthly)`)).toBeInTheDocument();
    expect(screen.getByText("$9/mo")).toBeInTheDocument();
  });

  it("lists the selected add-ons with their prices", () => {
    renderSummary();

    expect(screen.getByText(online.name)).toBeInTheDocument();
    expect(screen.getByText("+$1/mo")).toBeInTheDocument();
    expect(screen.getByText(storage.name)).toBeInTheDocument();
    expect(screen.getByText("+$2/mo")).toBeInTheDocument();
  });

  it("shows the monthly total", () => {
    renderSummary();

    expect(screen.getByText("Total (per month)")).toBeInTheDocument();
    expect(screen.getByText("+$12/mo")).toBeInTheDocument(); // 9 + 1 + 2
  });

  it("shows the yearly plan, add-ons, and total", () => {
    renderSummary({ plan: pro.id, billing: "yearly" });

    expect(screen.getByText(`${pro.name} (Yearly)`)).toBeInTheDocument();
    expect(screen.getByText("$150/yr")).toBeInTheDocument();
    expect(screen.getByText("+$10/yr")).toBeInTheDocument();
    expect(screen.getByText("+$20/yr")).toBeInTheDocument();
    expect(screen.getByText("Total (per year)")).toBeInTheDocument();
    expect(screen.getByText("+$180/yr")).toBeInTheDocument(); // 150 + 10 + 20
  });

  it("shows no add-on list and only the plan price when none are selected", () => {
    renderSummary({ selectedAddOns: [] });

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(screen.getByText("+$9/mo")).toBeInTheDocument(); // total = plan only
  });

  it('calls onChangePlan when "Change" is clicked, without submitting the form', async () => {
    const onSubmit = vi.fn((event) => event.preventDefault());
    const onChangePlan = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <Summary
          plan={arcade.id}
          billing="monthly"
          selectedAddOns={[]}
          onChangePlan={onChangePlan}
        />
      </form>
    );

    await userEvent.click(screen.getByRole("button", { name: "Change plan" }));

    expect(onChangePlan).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("Summary accessibility", () => {
  it("is a region labelled by its heading", () => {
    renderSummary();

    expect(screen.getByRole("region", { name: "Finishing up" })).toBeInTheDocument();
  });

  it('gives the "Change" button a descriptive accessible name', () => {
    renderSummary();

    expect(screen.getByRole("button", { name: "Change plan" })).toBeInTheDocument();
  });

  it("exposes the add-ons as a list", () => {
    renderSummary();

    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  });

  it("can reach and activate the Change button with the keyboard", async () => {
    const { onChangePlan } = renderSummary();

    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Change plan" })).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    expect(onChangePlan).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["with add-ons", [online.id, storage.id]],
    ["without add-ons", []],
  ])("has no detectable accessibility violations (%s)", async (_, selectedAddOns) => {
    const { container } = renderSummary({ selectedAddOns });

    expect(await axe(container)).toHaveNoViolations();
  });
});