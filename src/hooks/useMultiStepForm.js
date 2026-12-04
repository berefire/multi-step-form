import { useState } from "react";
import { PLANS } from "@/data/plans";
import { validatePersonalInfo } from "@/utils/validation";

const INITIAL_DATA = {
  name: "",
  email: "",
  phone: "",
  plan: PLANS[0].id,
  billing: "monthly",
  addOns: [],
};

const LAST_STEP = 3;
const THANK_YOU_STEP = 4;

export function useMultiStepForm() {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState(INITIAL_DATA);
  const [errors, setErrors] = useState({});
  const [direction, setDirection] = useState("forward");

  function updateField(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function toggleAddOn(id) {
    setFormData((prev) => ({
      ...prev,
      addOns: prev.addOns.includes(id)
        ? prev.addOns.filter((addOn) => addOn !== id)
        : [...prev.addOns, id],
    }));
  }

  function goBack() {
    setDirection("back");
    setStep((prev) => Math.max(prev - 1, 0));
  }

  function goTo(target) {
    if (!Number.isInteger(target)) {
      throw new TypeError(
        `goTo expected an integer step, but received: ${target}`,
      );
    }
    const nextStep = Math.min(Math.max(target, 0), THANK_YOU_STEP);
    setDirection(nextStep < step ? "back" : "forward");
    setStep(nextStep);
  }

  function next() {
    if (step === 0) {
      const newErros = validatePersonalInfo(formData);
      setErrors(newErros);
      const invalidFields = Object.keys(newErros);
      if (invalidFields.length > 0) return invalidFields;
    }
    setDirection("forward");
    setStep((prev) => Math.min(prev + 1, THANK_YOU_STEP));
    return [];
  }

  return {
    step,
    formData,
    errors,
    direction,
    isFirstStep: step === 0,
    isLastStep: step === LAST_STEP,
    isComplete: step === THANK_YOU_STEP,
    goBack,
    goTo,
    next,
    updateField,
    toggleAddOn,
  };
}
