import TextInput from "@/components/TextInput/TextInput";

function PersonalInfo({ data, errors, onChange }) {
  return (
    <section
      aria-labelledby="personal-info-title"
      className="flex flex-col gap-6 md:gap-8"
    >
      <header className="flex flex-col gap-2">
        <h2
          tabIndex={-1}
          id="personal-info-title"
          className="text-2xl md:text-[2rem] leading-[1.2] font-bold text-blue-950"
        >
          Personal info
        </h2>
        <p className="text-base leading-normal text-grey-500">
          Please provide your name, email address, and phone number.
        </p>
      </header>

      <div className="flex flex-col gap-4 md:gap-6">
        <TextInput
          id="name"
          name="name"
          label="Name"
          placeholder="e.g. Stephen King"
          autoComplete="name"
          required
          value={data.name}
          error={errors.name}
          onChange={(e) => onChange("name", e.target.value)}
        />
        <TextInput
          id="email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="e.g. stephenking@lorem.com"
          autoComplete="email"
          required
          value={data.email}
          error={errors.email}
          onChange={(e) => onChange("email", e.target.value)}
        />
        <TextInput
          id="phone"
          label="Phone Number"
          name="phone"
          type="tel"
          placeholder="e.g. +1 234 567 890"
          autoComplete="tel"
          required
          value={data.phone}
          error={errors.phone}
          onChange={(e) => onChange("phone", e.target.value)}
        />
      </div>
    </section>
  );
}

export default PersonalInfo;
