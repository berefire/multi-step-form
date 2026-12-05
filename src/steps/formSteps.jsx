import { validatePersonalInfo } from "@/utils/validation";
import PersonalInfo from "@/steps/PersonalInfo/PersonalInfo";
import SelectPlan from "@/steps/SelectPlan/SelectPlan";
import AddOns from "@/steps/AddOns/AddOns";
import Summary from "@/steps/Summary/Summary";

export const FORM_STEPS = [
  {
    id: "personal-info",
    label: "Your info",
    validate: validatePersonalInfo,
    render: (form) => (
      <PersonalInfo data={form.formData} errors={form.errors} onChange={form.updateField} />
    ),
  },
  {
    id: "select-plan",
    label: "Select plan",
    render: (form) => (
      <SelectPlan
        plan={form.formData.plan}
        billing={form.formData.billing}
        onPlanChange={(id) => form.updateField("plan", id)}
        onBillingChange={(value) => form.updateField("billing", value)}
      />
    ),
  },
  {
    id: "add-ons",
    label: "Add-ons",
    render: (form) => (
      <AddOns
        selectedAddOns={form.formData.addOns}
        billing={form.formData.billing}
        onToggle={form.toggleAddOn}
      />
    ),
  },
  {
    id: "summary",
    label: "Summary",
    render: (form) => (
      <Summary
        plan={form.formData.plan}
        billing={form.formData.billing}
        selectedAddOns={form.formData.addOns}
        onChangePlan={() => form.goToStep("select-plan")}
      />
    ),
  },
];