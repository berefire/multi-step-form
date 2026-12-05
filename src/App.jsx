import { useEffect, useRef } from "react";
import { useMultiStepForm } from "@/hooks/useMultiStepForm";
import { shake } from "@/utils/shake";
import { FORM_STEPS } from "@/steps/formSteps";

import StepIndicator from "@/components/StepIndicator/StepIndicator";
import FormNavigation from "@/components/FormNavigation/FormNavigation";
import Attribution from "@/components/Attribution/Attribution";
import ThankYou from "@/steps/ThankYou/ThankYou";

const STEP_LABELS = FORM_STEPS.map((step) => step.label);

function App() {
  const form = useMultiStepForm(FORM_STEPS);
  const stepRef = useRef(null);
  const previousStep = useRef(form.step);

  useEffect(() => {
    // Only when the step changes, not on the first page load
    if (previousStep.current === form.step) return;
    previousStep.current = form.step;

    stepRef.current?.querySelector("h2")?.focus();
  }, [form.step]);

  function handleSubmit(event) {
    event.preventDefault();
    const invalidFields = form.next();

    if (invalidFields.length > 0) {
      const { elements } = event.currentTarget;
      invalidFields.forEach((name) => shake(elements[name]));
      elements[invalidFields[0]]?.focus();
    }
  }

  return (
    <main className="flex min-h-dvh flex-col bg-blue-100">
      <h1 className="sr-only">Multi-step subscription form</h1>

      <div
        className={`flex-1 md:grid md:place-items-center md:p-6 ${
          form.isComplete ? "" : "pb-32 md:pb-6"
        }`}
      >
        <div className="md:flex md:gap-24 md:rounded-2xl md:bg-white md:p-3 md:pr-20 md:shadow-xl">
          <StepIndicator
            steps={STEP_LABELS}
            currentStep={Math.min(form.step, STEP_LABELS.length - 1)}
          />

          <form
            noValidate
            onSubmit={handleSubmit}
            className="relative mx-4 -mt-18 flex flex-col rounded-xl bg-white px-6 py-8 shadow-xl md:m-0 md:p-0 md:pt-10 md:pb-4 md:shadow-none"
          >
            <div
              ref={stepRef}
              key={form.step}
              className="flex flex-1 flex-col motion-safe:animate-step-in motion-reduce:animate-fade-only"
              style={{
                "--step-offset":
                  form.direction === "forward" ? "1rem" : "-1rem",
              }}
            >
              {form.isComplete ? <ThankYou /> : form.currentStep.render(form)}
            </div>

            {!form.isComplete && (
              <FormNavigation
                isFirstStep={form.isFirstStep}
                isLastStep={form.isLastStep}
                onBack={form.goBack}
                footer={<Attribution />}
              />
            )}
          </form>
        </div>
      </div>

      <div
        className={`px-2 md:block md:pb-0 ${form.isComplete ? "" : "hidden"}`}
      >
        <Attribution />
      </div>
    </main>
  );
}

export default App;
