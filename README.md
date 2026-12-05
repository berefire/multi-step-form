# Frontend Mentor - Multi-step form solution

![GitHub last commit](https://img.shields.io/github/last-commit/berefire/multi-step-form)
![Repo size](https://img.shields.io/github/repo-size/berefire/multi-step-form)

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Storybook](https://img.shields.io/badge/Storybook-FF4785?style=for-the-badge&logo=storybook&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![Testing Library](https://img.shields.io/badge/Testing_Library-E33332?style=for-the-badge&logo=testinglibrary&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
[![Frontend Mentor](https://img.shields.io/badge/Frontend%20Mentor-3e54a3?style=for-the-badge&logo=frontendmentor&logoColor=white)](https://www.frontendmentor.io/)
![Build Tool - Vite](https://img.shields.io/badge/Build%20Tool-Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Accessibility](https://img.shields.io/badge/Accessibility-WCAG%20AA-0052cc?style=for-the-badge)

This is a solution to the [Multi-step form challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/multistep-form-YVAnSdqQBJ). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [What I learned](#what-i-learned)
  - [Continued development](#continued-development)
  - [Useful resources](#useful-resources)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)
- [Acknowledgments](#acknowledgments)

## 📖Overview

### The challenge

Users should be able to:

- Complete each step of the sequence
- Go back to a previous step to update their selections
- See a summary of their selections on the final step and confirm their order
- View the optimal layout for the interface depending on their device's screen size
- See hover and focus states for all interactive elements on the page
- Receive form validation messages if:
  - A field has been missed
  - The email address is not formatted correctly
  - A step is submitted, but no selection has been made

> A plan is always selected by default (Arcade), and add-ons are optional, so the "no selection" case can't happen in this solution.

### 📸Screenshot

#### Mobile

| _Personal info_ | _Select plan_ | _Choose Add Ons_ | _Summary_ | _Thank you_ |
| ------ | ------ | -------- | --------- | --------- |
| ![Mobile personal info](./docs/screenshots/mobile-personal-info.png) | ![Mobile select plan](./docs/screenshots/mobile-select-plan.png) | ![Mobile add ons](./docs/screenshots/mobile-add-ons.png) | ![Mobile summary](./docs/screenshots/mobile-summary.png) | ![Mobile Thank you](./docs/screenshots/mobile-thankyou.png) |

#### Tablet

| _Personal info_ | _Select plan_ | _Choose Add Ons_ | _Summary_ | _Thank you_ |
| ------ | ------ | -------- | --------- | --------- |
| ![Tablet personal info](./docs/screenshots/tablet-personal-info.png) | ![Tablet select plan](./docs/screenshots/tablet-select-plan.png) | ![Tablet add ons](./docs/screenshots/tablet-add-ons.png) | ![Tablet summary](./docs/screenshots/tablet-summary.png) | ![Tablet Thank you](./docs/screenshots/tablet-thankyou.png) |

#### Desktop

| _Personal info_ | _Select plan_ | _Choose Add Ons_ | _Summary_ | _Thank you_ |
| ------ | ------ | -------- | --------- | --------- |
| ![Desktop personal info](./docs/screenshots/desktop-personal-info.png) | ![Desktop select plan](./docs/screenshots/desktop-select-plan.png) | ![Desktop add ons](./docs/screenshots/desktop-add-ons.png) | ![Desktop summary](./docs/screenshots/desktop-summary.png) | ![Desktop Thank you](./docs/screenshots/desktop-thankyou.png) |

---

### 🔗Links

- Solution URL: [https://www.frontendmentor.io/solutions/accessible-multi-step-form-with-react-tailwind-vitest-and-playwright-hQD3bczS05](https://www.frontendmentor.io/solutions/accessible-multi-step-form-with-react-tailwind-vitest-and-playwright-hQD3bczS05)
- Live Site URL: [https://berefire.github.io/multi-step-form/](https://berefire.github.io/multi-step-form/)

---

## 🧩My process

### Built with

- [React](https://react.dev/) - JS library, with every step as a controlled component and all form state in one place
- [Vite](https://vitejs.dev/) - build tool and dev server, with `base: '/multi-step-form/'` for GitHub Pages
- [Tailwind CSS v4](https://tailwindcss.com/) - utility-first styling, with `@theme` color tokens, custom `focus-ring` / `focus-ring-within` utilities, and custom keyframes for step transitions
- A custom `useMultiStepForm` hook - holds the step, form data, errors, and navigation logic, so `App` only renders the layout
- [Storybook](https://storybook.js.org/) - for developing components in isolation, with CSF3 stories, `useArgs` for interactive controlled components, and `play` functions for keyboard interaction tests
- [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) - unit, hook, component, and integration tests, plus [vitest-axe](https://github.com/chaance/vitest-axe) for automated accessibility checks
- [Playwright](https://playwright.dev/) + [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm) - end-to-end tests on desktop and mobile viewports, including color contrast checks
- The Web Animations API - for a validation "shake" that replays on every failed submit
- Conventional Commits for commit message structure

---

### 💡What I learned

**Keeping state inside a step component loses it when the step unmounts.** My first version of `SelectPlan` stored the plan and billing period with its own `useState`. Moving to step 3 removed the component, and its state disappeared with it, so going back reset everything, and the summary couldn't see the choices at all. Lifting all form data into a single `useMultiStepForm` hook and making every step a controlled component (values in, callbacks out) fixed both problems at once.

**A hidden native input can drive the styles of its whole card.** The plan cards and add-ons use a real `<input type="radio">` / `checkbox` hidden with `sr-only` inside a `<label>`, which gives keyboard support and screen reader announcements for free. Tailwind's `has-checked:` variant styles the card from the input's state, and a custom utility shows the focus ring on the card when the hidden input has keyboard focus:

```css
@utility focus-ring-within {
  &:has(:focus-visible) {
    outline: 0.125em solid var(--focus-ring-color, currentColor);
    outline-offset: 0.125em;
  }
}
```

**A `transform` on an ancestor changes what `position: fixed` is relative to.** During the step animation, the mobile navigation bar jumped up over the form and then snapped back to the bottom of the screen. The bar was inside the animated wrapper, and while that wrapper had a `transform`, it became the bar's containing block instead of the viewport. Moving `FormNavigation` outside the animated element fixed it.

**`place-items-center` and `place-content-center` center different things.** On the thank-you screen, the icon and the text were pushed to the top and bottom of the card. `place-items-center` only centers each item inside its own grid row, and the rows were stretching to fill the height. `place-content-center` packs the rows together in the middle instead.

**A `key` change is an easy way to replay a CSS animation.** Giving the step wrapper `key={form.step}` (and each price `key={billing}`) makes React create a new element on each change, so the entry animation runs again without any extra state. Every movement animation uses `motion-safe:`, and users who prefer reduced motion get a simple fade instead:

```jsx
className="motion-safe:animate-step-in motion-reduce:animate-fade-only"
```

**A `<button>` inside a `<form>` submits it unless told otherwise.** The "Change" link in the summary and the "Go Back" button would both submit the form and move **forward** without `type="button"`. My tests now render these components inside a real `<form>` to make sure that never comes back.

**Tests with mocks can pass while the real app is broken.** The `AddOns` component tests passed, because they only checked that the `onToggle` mock was called. The integration test for `App` failed: the hook's initial data had two add-ons left over from testing, so clicking them **unselected** them. A hook test that checks the initial state now catches that kind of mistake directly.

**jsdom can't check color contrast, but a real browser can.** Running axe through Playwright showed that two colors from the original design don't meet WCAG AA for small text: the cool gray (2.82:1) and the strawberry red (4.03:1). I kept their hue and saturation and only lowered the lightness in HSL, so they stay recognizably the same colors:

```css
@theme {
  --color-grey-500: hsl(231 11% 46%); /* design: hsl(231 11% 63%) */
  --color-red-500: hsl(354 84% 47%);  /* design: hsl(354 84% 57%) */
}
```

---

### 🚀Continued development

- **Exit animations** - steps animate in, but they disappear instantly. Animating the exit would need a library like Motion, because React removes the old step right away.
- **Stronger phone validation** - the current regex accepts strings like `-------`, because it doesn't require digits. Counting the digits separately would close that gap.
- **Clickable billing labels** - only the small switch toggles the billing period; making the words "Monthly" and "Yearly" clickable would match what many users expect.
- **Fail loudly on bad input** - `formatPrice` treats any value that isn't `"monthly"` as yearly, which hid a bug earlier in the project. Throwing on unknown billing periods would surface that kind of mistake immediately.
- **URLs per step** - adding React Router (with `HashRouter` for GitHub Pages) would let the browser's back button move between steps.

---

### 📚Useful resources

- [MDN - :has()](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) - Explained how a parent can react to the state of a hidden child input, the base of the card focus and checked styles.
- [MDN - Containing block](https://developer.mozilla.org/en-US/docs/Web/CSS/Containing_block) - Explained why a `transform` on an ancestor broke the fixed navigation bar during animations.
- [MDN - prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) - Reference for respecting the user's motion settings.
- [WAI-ARIA APG - Switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) - Reference for the billing toggle's `role="switch"` and `aria-checked`.
- [Testing Library - Query priority](https://testing-library.com/docs/queries/about/#priority) - Why my tests find elements by role and accessible name, the same way assistive technology does.
- [Playwright - Accessibility testing](https://playwright.dev/docs/accessibility-testing) - Setup for running axe checks in a real browser.
- [WebAIM - Contrast Checker](https://webaim.org/resources/contrastchecker/) - Used to verify the adjusted colors.

---

### 🤖AI Collaboration

I used Claude throughout this project as a pair-programming partner: I wrote and applied the code myself, and Claude explained concepts, reviewed my components for accessibility and correctness, and proposed tests for me to review and adapt.

- **What worked well:** sharing screenshots next to my code made layout bugs much faster to solve, like the fixed navigation bar covering the form and the thank-you content not being centered. Pasting full test output was just as useful: the failure messages (an accessible name of `"Changeplan"`, or an add-on array that came back with the wrong item) pointed straight to the real causes.
- **What didn't work as well at first:** some suggestions assumed things that weren't in my project, like theme color names I hadn't defined, and one Playwright locator was too broad and matched two prices at once. Running the code and the tests is what exposed those mistakes, so I learned to treat every suggestion as something to verify.

---

## 👤Author

- Frontend Mentor - [@berefire](https://www.frontendmentor.io/profile/berefire)
- GitHub - [@berefire](https://github.com/berefire)

---

## 🙏Acknowledgments

Thanks to Frontend Mentor for the challenge brief, and to Claude for the pair-programming support and code reviews.

---
