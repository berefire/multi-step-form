import { useState } from "react";
import { PLANS } from "@/data/plans";

const INITIAL_DATA = {
  name: "",
  email: "",
  phone: "",
  plan: PLANS[0].id,
  billing: "monthly",
  addOns: [],
};

export function useMultiStepForm(steps) {
  const lastStep = steps.length - 1;
  const thankYouStep = steps.length;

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

function goToStep(id) {
  const target = steps.findIndex((item) => item.id === id);
  if (target === -1) {
    throw new Error(`Unknown step: "${id}"`);
  }
  setDirection(target < step ? "back" : "forward");
  setStep(target);
}

  function next() {
    const validate = steps[step]?.validate;
    if (validate) {
      const newErrors = validate(formData);
      setErrors(newErrors);
      const invalidFields = Object.keys(newErrors);
      if (invalidFields.length > 0) return invalidFields;
    }
    setDirection("forward");
    setStep((prev) => Math.min(prev + 1, thankYouStep));
    return [];
  }

  function indexOf(id) {
    return steps.findIndex((item) => item.id === id);
  }

  return {
    step,
    formData,
    errors,
    direction,
    currentStep: steps[step],
    isFirstStep: step === 0,
    isLastStep: step === lastStep,
    isComplete: step === thankYouStep,
    goBack,
    goToStep,
    next,
    indexOf,
    updateField,
    toggleAddOn,
  };
}
