import StepIndicator from './StepIndicator';

export default {
  title: "Components/StepIndicator",
  component: StepIndicator,
  args: { steps: ["Your info", "Select plan", "Add-ons", "Summary"] },
};

export const Step1 = { args: { currentStep: 0 } };
export const Step2 = { args: { currentStep: 1 } };
export const Step3 = { args: { currentStep: 2 } };
export const Step4 = { args: { currentStep: 3 } };