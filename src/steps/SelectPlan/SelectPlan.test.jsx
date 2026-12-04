import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { PLANS } from "@/data/plans";
import SelectPlan from "./SelectPlan";

function renderStep(props = {}) {
  const onPlanChange = vi.fn();
  const onBillingChange = vi.fn();
  const utils = render(
    <SelectPlan
      plan={PLANS[0].id}
      billing="monthly"
      onPlanChange={onPlanChange}
      onBillingChange={onBillingChange}
      {...props}
    />
  );
  return { onPlanChange, onBillingChange, ...utils };
}

describe("SelectPlan", () => {
  it("shows the title and description", () => {
    renderStep();

    expect(screen.getByRole("heading", { name: "Select your plan" })).toBeInTheDocument();
    expect(
      screen.getByText("You have the option of monthly or yearly billing.")
    ).toBeInTheDocument();
  });

  it("renders one radio per plan", () => {
    renderStep();

    expect(screen.getAllByRole("radio")).toHaveLength(PLANS.length);
  });

  it("checks only the selected plan", () => {
    renderStep({ plan: PLANS[2].id });

    const radios = screen.getAllByRole("radio");
    expect(radios[0]).not.toBeChecked();
    expect(radios[1]).not.toBeChecked();
    expect(radios[2]).toBeChecked();
  });

  it("passes billing to the cards and the toggle", () => {
    renderStep({ billing: "yearly" });

    expect(screen.getByText("+$90/yr")).toBeInTheDocument();
    expect(screen.queryByText("+$9/mo")).not.toBeInTheDocument();
    expect(screen.getByRole("switch", { name: /yearly billing/i })).toBeChecked();
  });

  it("calls onPlanChange with the plan id when a card is clicked", async () => {
    const { onPlanChange } = renderStep();

    await userEvent.click(screen.getByRole("radio", { name: /pro/i }));

    expect(onPlanChange).toHaveBeenCalledWith(PLANS[2].id);
  });

  it("calls onBillingChange when the toggle is clicked", async () => {
    const { onBillingChange } = renderStep();

    await userEvent.click(screen.getByRole("switch", { name: /yearly billing/i }));

    expect(onBillingChange).toHaveBeenCalledWith("yearly");
  });
});

describe("SelectPlan accessibility", () => {
  it("is a region labelled by its heading", () => {
    renderStep();

    expect(screen.getByRole("region", { name: "Select your plan" })).toBeInTheDocument();
  });

  it("groups the plans under a labelled fieldset", () => {
    renderStep();

    const group = screen.getByRole("group", { name: "Select a plan" });
    expect(within(group).getAllByRole("radio")).toHaveLength(PLANS.length);
  });

  it("treats the plans as one Tab stop, then moves to the toggle", async () => {
    renderStep();

    await userEvent.tab();
    expect(screen.getByRole("radio", { name: /arcade/i })).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole("switch", { name: /yearly billing/i })).toHaveFocus();
  });

  it("selects the next plan with the arrow keys", async () => {
    const { onPlanChange } = renderStep();

    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");

    expect(onPlanChange).toHaveBeenCalledWith(PLANS[1].id);
  });

  it.each(["monthly", "yearly"])(
    "has no detectable accessibility violations (billing: %s)",
    async (billing) => {
      const { container } = renderStep({ billing });

      expect(await axe(container)).toHaveNoViolations();
    }
  );
});