import { renderHook, act } from "@testing-library/react";
import { PLANS, ADD_ONS } from "@/data/plans";
import { useMultiStepForm } from "./useMultiStepForm";

const VALID = {
  name: "Stephen King",
  email: "stephenking@lorem.com",
  phone: "+1 234 567 890",
};

function setup() {
  return renderHook(() => useMultiStepForm()).result;
}

function fillValidData(result) {
  act(() => {
    Object.entries(VALID).forEach(([field, value]) => {
      result.current.updateField(field, value);
    });
  });
}

describe("useMultiStepForm", () => {
  describe("initial state", () => {
    it("starts on step 0 with empty fields and no add-ons", () => {
      const result = setup();

      expect(result.current.step).toBe(0);
      expect(result.current.errors).toEqual({});
      expect(result.current.formData).toEqual({
        name: "",
        email: "",
        phone: "",
        plan: PLANS[0].id,
        billing: "monthly",
        addOns: [],
      });
    });

    it("reports being on the first step", () => {
      const result = setup();

      expect(result.current.isFirstStep).toBe(true);
      expect(result.current.isLastStep).toBe(false);
      expect(result.current.isComplete).toBe(false);
    });
  });

  describe("updateField", () => {
    it("updates the field", () => {
      const result = setup();

      act(() => result.current.updateField("billing", "yearly"));

      expect(result.current.formData.billing).toBe("yearly");
    });

    it("clears only that field's error", () => {
      const result = setup();
      act(() => {
        result.current.next(); // creates three errors
      });

      act(() => result.current.updateField("name", "S"));

      expect(result.current.errors.name).toBeUndefined();
      expect(result.current.errors.email).toBe("This field is required");
      expect(result.current.errors.phone).toBe("This field is required");
    });
  });

  describe("toggleAddOn", () => {
    it("adds an add-on, then removes it", () => {
      const result = setup();
      const id = ADD_ONS[0].id;

      act(() => result.current.toggleAddOn(id));
      expect(result.current.formData.addOns).toEqual([id]);

      act(() => result.current.toggleAddOn(id));
      expect(result.current.formData.addOns).toEqual([]);
    });

    it("keeps the other selected add-ons", () => {
      const result = setup();
      const [first, second] = ADD_ONS;

      act(() => {
        result.current.toggleAddOn(first.id);
        result.current.toggleAddOn(second.id);
      });
      act(() => result.current.toggleAddOn(first.id));

      expect(result.current.formData.addOns).toEqual([second.id]);
    });
  });

  describe("next", () => {
    it("does not advance from step 0 with invalid data", () => {
      const result = setup();
      let invalidFields;

      act(() => {
        invalidFields = result.current.next();
      });

      expect(invalidFields).toEqual(["name", "email", "phone"]);
      expect(result.current.step).toBe(0);
      expect(Object.keys(result.current.errors)).toHaveLength(3);
    });

    it("advances from step 0 with valid data", () => {
      const result = setup();
      fillValidData(result);
      let invalidFields;

      act(() => {
        invalidFields = result.current.next();
      });

      expect(invalidFields).toEqual([]);
      expect(result.current.step).toBe(1);
      expect(result.current.direction).toBe("forward");
    });

    it("does not validate on the other steps", () => {
      const result = setup();
      act(() => result.current.goTo(1)); // personal info is still empty

      act(() => {
        result.current.next();
      });

      expect(result.current.step).toBe(2);
      expect(result.current.errors).toEqual({});
    });

    it("never goes past the thank-you step", () => {
      const result = setup();
      act(() => result.current.goTo(4));

      act(() => {
        result.current.next();
      });

      expect(result.current.step).toBe(4);
      expect(result.current.isComplete).toBe(true);
    });
  });

  describe("goBack", () => {
    it("goes to the previous step with a backward direction", () => {
      const result = setup();
      act(() => result.current.goTo(2));

      act(() => result.current.goBack());

      expect(result.current.step).toBe(1);
      expect(result.current.direction).toBe("back");
    });

    it("never goes below step 0", () => {
      const result = setup();

      act(() => result.current.goBack());

      expect(result.current.step).toBe(0);
    });
  });

  describe("goTo", () => {
    it("sets the direction depending on the target step", () => {
      const result = setup();

      act(() => result.current.goTo(3));
      expect(result.current.direction).toBe("forward");
      expect(result.current.isLastStep).toBe(true);

      act(() => result.current.goTo(1));
      expect(result.current.direction).toBe("back");
    });

    it("keeps the form data when moving between steps", () => {
      const result = setup();
      act(() => {
        result.current.updateField("plan", PLANS[2].id);
        result.current.toggleAddOn(ADD_ONS[0].id);
      });

      act(() => result.current.goTo(3));
      act(() => result.current.goTo(1));

      expect(result.current.formData.plan).toBe(PLANS[2].id);
      expect(result.current.formData.addOns).toEqual([ADD_ONS[0].id]);
    });
  });

  describe("goTo limits", () => {
    it.each([
      [-1, 0],
      [7, 4],
    ])("clamps %i to step %i", (target, expected) => {
      const result = setup();

      act(() => result.current.goTo(target));

      expect(result.current.step).toBe(expected);
    });

    it.each([undefined, NaN, "2", 1.5])("throws for %s", (target) => {
      const result = setup();

      expect(() => act(() => result.current.goTo(target))).toThrow(TypeError);
    });
  });
});
