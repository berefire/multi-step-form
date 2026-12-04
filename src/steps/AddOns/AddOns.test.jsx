import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { ADD_ONS } from "@/data/plans";
import AddOns from "./AddOns";

function renderAddOns(props = {}) {
  const onToggle = vi.fn();
  const utils = render(
    <AddOns
      selectedAddOns={[]}
      billing="monthly"
      onToggle={onToggle}
      {...props}
    />,
  );
  return { onToggle, ...utils };
}

describe("AddOns", () => {
  it("shows the title and description", () => {
    renderAddOns();

    expect(
      screen.getByRole("heading", { name: "Pick add-ons" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Add-ons help enhance your gaming experience."),
    ).toBeInTheDocument();
  });

  it("renders one checkbox per add-on", () => {
    renderAddOns();

    expect(screen.getAllByRole("checkbox")).toHaveLength(ADD_ONS.length);
  });

  it("checks only the selected add-ons", () => {
    renderAddOns({ selectedAddOns: [ADD_ONS[0].id, ADD_ONS[2].id] });

    const [first, second, third] = screen.getAllByRole("checkbox");
    expect(first).toBeChecked();
    expect(second).not.toBeChecked();
    expect(third).toBeChecked();
  });

  it("passes billing to the cards", () => {
    renderAddOns({ billing: "yearly" });

    expect(screen.getByText("+$10/yr")).toBeInTheDocument();
    expect(screen.queryByText("+$1/mo")).not.toBeInTheDocument();
  });

  it("calls onToggle with the add-on id when a card is clicked", async () => {
    const { onToggle } = renderAddOns();

    await userEvent.click(screen.getAllByRole("checkbox")[1]);

    expect(onToggle).toHaveBeenCalledWith(ADD_ONS[1].id);
  });
});

describe("AddOns accessibility", () => {
  it("is a region labelled by its heading", () => {
    renderAddOns();

    expect(
      screen.getByRole("region", { name: "Pick add-ons" }),
    ).toBeInTheDocument();
  });

  it("groups the checkboxes under a labelled fieldset", () => {
    renderAddOns();

    const group = screen.getByRole("group", { name: "Pick add-ons" });
    expect(within(group).getAllByRole("checkbox")).toHaveLength(ADD_ONS.length);
  });

  it("moves between add-ons with Tab and toggles with Space", async () => {
    const { onToggle } = renderAddOns();
    const checkboxes = screen.getAllByRole("checkbox");

    await userEvent.tab();
    expect(checkboxes[0]).toHaveFocus();

    await userEvent.tab();
    expect(checkboxes[1]).toHaveFocus();

    await userEvent.keyboard(" ");
    expect(onToggle).toHaveBeenCalledWith(ADD_ONS[1].id);
  });

  it.each([
    ["nothing selected", []],
    ["all selected", ADD_ONS.map((addOn) => addOn.id)],
  ])(
    "has no detectable accessibility violations (%s)",
    async (_, selectedAddOns) => {
      const { container } = renderAddOns({ selectedAddOns });

      expect(await axe(container)).toHaveNoViolations();
    },
  );
});
