---
version: alpha
name: Raycast-inspired-website-visual-system
description: >-
  A theme-only visual reference inspired by the public Raycast marketing website:
  near-black continuous canvas, crisp Inter typography, restrained red accents,
  subtle hairline borders, luminous product imagery, compact controls, and generous
  whitespace. Includes universal UI conventions to prevent common implementation
  mistakes. This is an independent approximation, not an official Raycast brand guide.

colors:
  canvas: "#07080A"
  surface: "#0D0D0D"
  surface-elevated: "#101111"
  surface-card: "#121212"
  surface-glass: "rgba(255, 255, 255, 0.02)"
  text-primary: "#FFFFFF"
  text-body: "#CDCDCD"
  text-secondary: "#9C9C9D"
  text-muted: "#6A6B6C"
  accent-red: "#FF6363"
  accent-red-soft: "rgba(255, 99, 99, 0.15)"
  action-primary-bg: "#E6E6E6"
  action-primary-text: "#2F3031"
  action-primary-pressed: "#D8D8D8"
  border: "#242728"
  border-soft: "rgba(255, 255, 255, 0.08)"
  border-strong: "rgba(255, 255, 255, 0.16)"
  accent-blue: "#57C1FF"
  accent-blue-soft: "rgba(87, 193, 255, 0.15)"
  accent-green: "#59D499"
  accent-green-soft: "rgba(89, 212, 153, 0.15)"
  accent-yellow: "#FFC533"
  accent-yellow-soft: "rgba(255, 197, 51, 0.15)"
  on-accent: "#111111"

typography:
  family-sans: "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
  family-mono: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
  hero:
    family: sans
    size: 64px
    weight: 600
    lineHeight: 1.1
    letterSpacing: -0.035em
  display:
    family: sans
    size: 56px
    weight: 400
    lineHeight: 1.17
    letterSpacing: -0.03em
  heading-xl:
    family: sans
    size: 40px
    weight: 600
    lineHeight: 1.15
    letterSpacing: -0.025em
  heading-lg:
    family: sans
    size: 32px
    weight: 600
    lineHeight: 1.2
    letterSpacing: -0.02em
  heading-md:
    family: sans
    size: 20px
    weight: 500
    lineHeight: 1.35
    letterSpacing: -0.01em
  lead:
    family: sans
    size: 18px
    weight: 400
    lineHeight: 1.55
    letterSpacing: 0
  body:
    family: sans
    size: 16px
    weight: 400
    lineHeight: 1.6
    letterSpacing: 0
  body-small:
    family: sans
    size: 15px
    weight: 400
    lineHeight: 1.5
    letterSpacing: 0
  nav-and-button:
    family: sans
    size: 14px
    weight: 500
    lineHeight: 1.15
    letterSpacing: 0
  eyebrow:
    family: mono
    size: 12px
    weight: 500
    lineHeight: 1.35
    letterSpacing: 0.08em
  caption:
    family: sans
    size: 13px
    weight: 400
    lineHeight: 1.45
    letterSpacing: 0
  code:
    family: mono
    size: 12px
    weight: 400
    lineHeight: 1.5
    letterSpacing: 0

spacing:
  base: 4px
  1: 4px
  2: 8px
  3: 12px
  4: 16px
  5: 20px
  6: 24px
  8: 32px
  10: 40px
  12: 48px
  16: 64px
  20: 80px
  section: 96px

radius:
  none: 0px
  control: 8px
  compact: 10px
  panel: 16px
  feature-card: 24px
  feature-card-large: 30px
  pill: 9999px
  circle: 50%

layout:
  content-max-width: 1020px
  page-gutter-desktop: 32px
  page-gutter-mobile: 20px
  navbar-outer-inset: 16px
  section-gap: 96px
  card-padding: 24px
  grid-gap: 16px
  control-height: 36px
  minimum-interactive-target: 44px

borders:
  default: "1px solid {colors.border}"
  subtle: "1px solid {colors.border-soft}"
  strong: "1px solid {colors.border-strong}"

shadows:
  none: none
  ambient-glow: "0 0 80px rgba(255, 70, 70, 0.12)"
  floating-surface: "0 16px 56px rgba(0, 0, 0, 0.36)"

motion:
  fast: 120ms
  normal: 180ms
  deliberate: 280ms
  easing-standard: "cubic-bezier(0.2, 0.8, 0.2, 1)"
  easing-enter: "cubic-bezier(0.16, 1, 0.3, 1)"

components:
  primary-button:
    background: "{colors.action-primary-bg}"
    foreground: "{colors.action-primary-text}"
    typography: "{typography.nav-and-button}"
    radius: "{radius.control}"
    min-height: 36px
    padding: "8px 12px"
  secondary-button:
    background: transparent
    foreground: "{colors.text-primary}"
    border: "{borders.default}"
    typography: "{typography.nav-and-button}"
    radius: "{radius.control}"
    min-height: 36px
    padding: "8px 12px"
  quiet-button:
    background: transparent
    foreground: "{colors.text-secondary}"
    typography: "{typography.nav-and-button}"
    radius: "{radius.control}"
    min-height: 36px
    padding: "8px 10px"
  text-link:
    background: transparent
    foreground: "{colors.accent-red}"
    typography: "{typography.body-small}"
  navigation-shell:
    background: "rgba(13, 13, 13, 0.88)"
    foreground: "{colors.text-secondary}"
    border: "{borders.subtle}"
    radius: "{radius.panel}"
    outer-inset: 16px
  text-input:
    background: "{colors.surface-card}"
    foreground: "{colors.text-primary}"
    border: "{borders.default}"
    typography: "{typography.body}"
    radius: "{radius.control}"
    min-height: 40px
    padding: "10px 12px"
  bento-card:
    background: "{colors.surface-glass}"
    foreground: "{colors.text-primary}"
    border: "{borders.subtle}"
    radius: "{radius.feature-card}"
    padding: 24px
  product-showcase:
    background: "{colors.surface}"
    foreground: "{colors.text-primary}"
    radius: "{radius.feature-card-large}"
    padding: 24px
  eyebrow-label:
    foreground: "{colors.accent-red}"
    typography: "{typography.eyebrow}"
  divider:
    color: "{colors.border}"
    thickness: 1px
---

# Raycast-Inspired Website Theme — DESIGN.md

> **Purpose:** Give a design or coding agent a precise visual language to apply to an existing website. This file defines an aesthetic and baseline UI quality conventions only. It does not define a product, feature set, information architecture, business logic, or page content.

> **Reference status:** This is an independent visual analysis of the public Raycast marketing website, not an official Raycast design-system document. Treat the measured values as visual approximations. When an exact value is unavailable, preserve the visual principle instead of pretending the value is official.

## 1. Scope and agent instructions

- Use the visual language described here: near-black surfaces, high-contrast typography, quiet gray text, restrained red highlights, fine borders, compact controls, and generous negative space.
- Apply the theme to the existing project's own pages, navigation, content, components, and workflows. **Do not redesign the project to become Raycast.**
- Do not copy Raycast's logo, wordmark, product name, slogans, illustrations, screenshots, proprietary assets, or exact marketing copy.
- Do not invent pages, content, data, metrics, product features, or user journeys. Use only what the existing project or the user establishes.
- Inspect the existing codebase and preserve its framework, routes, component architecture, and established behavior. This file is not permission to replace them.
- Prefer the project's existing component library when it can reproduce the visual system consistently. Do not add dependencies just to imitate a minor visual detail.
- Treat the YAML tokens above as the single source of truth. Reference tokens instead of scattering new hex values, spacing values, or radii through the code.
- Where a token is marked approximate or a design decision is not represented here, choose the simplest convention that preserves consistency, accessibility, and the existing product behavior.

## 2. Visual identity

The overall effect is a **dark, precise, restrained, product-led interface**. It should feel technical and premium without looking loud, crowded, or overly decorative.

### Core characteristics

- A continuous near-black canvas rather than alternating light and dark sections.
- Crisp white headings with calm gray supporting text.
- A small red accent used intentionally for emphasis, selected details, and atmospheric light.
- Product/interface imagery presented as the visual focus, framed by dark space.
- Fine low-contrast borders that separate surfaces without making every element look boxed in.
- Compact, confident controls with clear states.
- Generous section spacing and controlled content width.
- A restrained visual hierarchy: one dominant message or visual per section.

### Overall impression

Aim for quiet confidence, clarity, speed, and precision. Avoid visual noise, excessive gradients, oversized decoration, unnecessary glass effects, and stacks of cards that all compete for attention.

## 3. Color system

### Canvas and surfaces

- Use `canvas` as the page background. It should read as near-black, not blue-black or charcoal gray.
- Use `surface` and `surface-elevated` to create subtle depth between adjacent regions.
- Use `surface-card` and `surface-glass` for contained interface elements. Keep the difference from the page canvas subtle.
- Do not alternate between light and dark page sections. Keep the overall theme consistently dark unless the existing product explicitly requires a light surface for a specific embedded artifact.
- Use borders to define boundaries. Do not use large, bright outlines around every panel.

### Text colors

- `text-primary` is for headings, important values, and high-priority content.
- `text-body` is for normal paragraph and control content.
- `text-secondary` is for metadata, navigation, labels, and less prominent supporting text.
- `text-muted` is for tertiary or disabled information only. Do not use it for essential instructions, labels, or long body copy.
- Never rely on color alone to communicate status, selection, validation, or meaning.

### Accent colors

- `accent-red` is the signature visual accent. Use it sparingly for small eyebrow labels, selected emphasis, links when appropriate, and controlled atmospheric lighting.
- Red is not a default fill for every button, card, border, or icon.
- Blue, green, and yellow are supporting semantic/illustrative accents. Use them only where the content gives them a clear meaning, or where a contained graphic needs a small color contrast. Do not turn them into additional competing brand colors.
- Keep success, warning, error, and informational states distinct. Do not recolor them to red merely to match the theme.

### Contrast

- Keep normal text readable against the near-black canvas. Target WCAG AA contrast: at least 4.5:1 for normal text and 3:1 for large text and meaningful UI graphics.
- Muted gray is not a license to make text illegible. When a color fails contrast, increase its brightness rather than shrinking the font or adding a glow.

## 4. Typography

### Typeface

- Use Inter for display, headings, body text, navigation, and controls.
- Use JetBrains Mono for code, shortcut-like labels, technical metadata, and small uppercase eyebrow labels.
- Use the system sans-serif and monospace stacks in the YAML as fallbacks. Do not assume a font loaded successfully; verify the rendered font in the browser.
- Do not use multiple decorative typefaces or introduce a serif display face.

### Hierarchy and rhythm

- Use the hero style for the single dominant heading in a top-level view, not for every section title.
- Use the display and heading styles to establish clear levels. Do not skip heading levels for visual reasons.
- Use body text for readable paragraphs. Avoid reducing body text to caption size to force more content into a space.
- Use the eyebrow style sparingly, in uppercase monospace, as a small section marker rather than as a substitute for a real heading.
- Keep headings concise and allow natural wrapping. Do not force every heading into one line with fixed widths or clipped overflow.
- Avoid all-caps body text, excessive letter spacing, and long paragraphs with very wide line lengths.

### Numbers and technical text

- Use tabular numerals for aligned numeric columns, counters, and metrics when supported by the font.
- Use monospace only for content that benefits from a technical or fixed-width reading pattern. Do not set ordinary paragraphs in monospace.
- Keep shortcut labels and code visually distinct but legible.

## 5. Layout and spacing

### Page composition

- Center primary content within the `content-max-width` and use consistent page gutters.
- Maintain a clear alignment axis across headings, copy, actions, and visual assets within the same section.
- Use the spacing scale. Prefer a consistent sequence of gaps rather than one-off margins chosen by eye.
- Separate major sections with generous vertical space. Dense content may use smaller internal gaps, but section boundaries should remain obvious.
- Use CSS Grid and Flexbox for structural layout. Do not use absolute positioning to hold the main page layout together.
- Reserve absolute positioning for decorative effects or carefully contained visual compositions that do not control document flow.

### Navigation

- A floating or inset navigation treatment may be used when it fits the existing site structure. Keep it visually compact, dark, and clearly separated from the page with a subtle border.
- Keep navigation alignment stable. Do not center the logo, links, and actions independently in ways that cause overlap at intermediate widths.
- On narrow screens, collapse navigation predictably into an accessible menu. Do not merely hide links without providing an alternative.
- Ensure sticky navigation does not cover anchor targets or focused controls. Apply appropriate scroll offset when needed.

### Grids and cards

- Use card grids only when the content is genuinely modular. Do not wrap every text block in a card.
- Keep card backgrounds close to the canvas and use hairline borders for separation.
- Use consistent internal padding and gaps across cards in the same group.
- Vary card size only when hierarchy or content requires it. Avoid arbitrary bento layouts that disrupt reading order.
- Keep cards aligned to a shared grid. Do not create uneven gutters or inconsistent card heights without a clear purpose.
- Do not use a large radius on every element. Use the radius scale according to component type.

### Whitespace

- Negative space is part of the visual identity. Do not fill every empty area with a card, icon, badge, decoration, or extra copy.
- Preserve breathing room around primary headings, calls to action, and feature visuals.
- Do not confuse whitespace with missing information. Every section should still have a clear purpose and hierarchy.

## 6. Surface treatment, borders, and depth

- Prefer subtle surface changes and 1px hairlines over strong shadows.
- Use the `floating-surface` shadow only for overlays or genuinely floating elements. Do not apply shadows to every card and button.
- Use the red ambient glow sparingly and mostly behind a hero visual or a focal media element. Keep the glow soft, low-opacity, and contained; it must not reduce text contrast.
- Avoid generic gradient backgrounds on every section. A red glow or gradient is an accent treatment, not a page-wide background default.
- Avoid excessive backdrop blur. If blur is used, maintain a solid fallback and adequate text contrast.
- Avoid layering multiple borders, shadows, and glows on the same component.

## 7. Component conventions

These are generic visual conventions, not instructions to create product features that do not already exist.

### Buttons

- Use the light primary button for the most important action in a local context. Keep its label short, direct, and action-oriented.
- Use an outlined or quiet button for secondary actions. Do not make every action visually primary.
- Use a text link for navigation to another location or resource, not for an in-place state change.
- Keep button height, padding, radius, and label alignment consistent across the interface.
- Buttons must have visible hover, keyboard-focus, pressed, disabled, and loading states where applicable.
- Do not use a pointer cursor on decorative or non-interactive elements.
- Do not use a button for a destination when a semantic anchor link is appropriate.
- Do not use a link with `href="#"` as a fake button.
- Destructive actions must be visually distinguishable and should require confirmation when their effect is irreversible or high impact.

### Links

- Make links visually distinguishable from surrounding text without relying only on hover.
- Use meaningful link text. Avoid labels such as "click here" or "read more" when the destination can be named.
- Use real destinations. Do not create dead links or clickable elements that do nothing.
- External links should behave consistently and clearly indicate a new context when that behavior is used.

### Inputs and forms

- Every input must have a persistent visible label. Placeholder text is supplementary; it is not a replacement for a label.
- Keep labels, helper text, validation messages, and controls consistently aligned.
- Match input height, border, radius, and padding across the same form.
- Use the correct input type and autocomplete behavior. Use `type="email"` for email addresses, appropriate input modes for numeric entry, and native controls where they improve usability.
- Show validation close to the field that needs attention. Explain how to fix the problem; do not communicate errors through color alone.
- Preserve valid user input when validation fails. Do not clear an entire form after a single invalid field.
- Distinguish required and optional fields clearly. Do not mark every field as required by implication.
- Use a real submit button and prevent accidental duplicate submission while a request is processing.
- Provide visible success, error, disabled, and loading states based on the actual application behavior. Do not invent success messages or fake backend responses.

### Selects, menus, and popovers

- Keep menus anchored to their trigger and ensure they are not clipped by parent containers.
- Menus must support keyboard navigation, Escape to close, and logical focus return to the trigger.
- Use a menu for a short list of actions, a select for choosing a value, and tabs for switching between peer content panels. Do not interchange these patterns casually.
- Do not open a menu on hover alone. Click/tap and keyboard activation must work.
- Provide enough space for menu items and clear selected/disabled states.

### Cards and panels

- Use panels to group related information, not as decoration around isolated labels.
- Keep title, description, content, and actions in a consistent order.
- If the entire card is interactive, make its accessible name and focus state clear. Do not nest a button or link inside another clickable card surface.
- Do not make a whole panel clickable if it contains multiple unrelated actions.

### Tables and data grids

- Use semantic table markup for tabular information, with header cells associated with their columns.
- Align numeric values consistently, usually to the right; align text to the left.
- Make sorting state explicit and expose it to assistive technology.
- Keep row actions in a predictable location. Do not make an entire row appear clickable unless the row truly has one primary destination.
- On small screens, use a deliberate responsive table strategy: horizontal scrolling, column prioritization, or a meaningful stacked representation. Never silently clip important data.
- Do not shrink table text to an unreadable size to force every column onto a phone screen.

### Dialogs and confirmation surfaces

- Use dialogs only when the user must make a focused decision or complete a contained task.
- Keep dialog width, title, body, and actions clear. Place the primary action consistently.
- Move focus into the dialog when it opens, keep keyboard focus inside while modal, close on Escape when safe, and restore focus to the trigger when it closes.
- Do not use a modal for simple information that belongs inline or in a tooltip.
- Do not discard unsaved user input without warning when the loss would be meaningful.

### Notifications and status

- Use concise notifications for meaningful feedback. Do not show a toast for every minor interaction.
- Persistent errors should remain visible until resolved or dismissed; transient success messages may disappear after a reasonable interval.
- Use an accessible live region for asynchronous status messages where appropriate.
- Pair status color with text or an icon. Never use red, green, yellow, or blue alone to convey meaning.

### Icons

- Use one consistent icon family and consistent stroke weight, optical size, and alignment.
- Prefer recognizable icons. Add a text label or accessible name when an icon's meaning is not universally clear.
- Do not mix outline and filled icon styles arbitrarily.
- Do not use emoji as interface icons.
- Decorative icons should be hidden from assistive technology; informative icons need an accessible name or adjacent text.

## 8. Classic UI rules that must not be broken

These rules exist to prevent common generated-UI mistakes. They apply regardless of the visual treatment.

1. **Hierarchy before decoration.** Make it obvious what the page is, what matters most, and what the next action is before adding visual effects.
2. **One primary action per context.** Secondary actions must remain visually secondary. Do not make every button bright or equally prominent.
3. **Consistent alignment.** Align labels, headings, fields, card edges, and action groups to a shared grid. Do not approximate alignment with unrelated margins.
4. **Consistent spacing.** Use spacing tokens. Do not mix arbitrary values or use repeated empty elements to create vertical gaps.
5. **No layout by accidental positioning.** Main content must remain in normal document flow. Avoid absolute positioning for text, forms, cards, or responsive page structure.
6. **No clipped content.** Do not cut off labels, buttons, focus rings, menus, tables, or headings. Fix the layout instead of hiding overflow indiscriminately.
7. **No horizontal page overflow.** Test narrow screens. Long strings, code, tables, and navigation must wrap, scroll within their own region, or reflow deliberately.
8. **No placeholder-only forms.** Every field needs a persistent label. Helper text and error text must be associated with the relevant control.
9. **No fake controls.** Every visible button, link, tab, menu item, checkbox, and select must work. If an element is not interactive, do not style it as interactive.
10. **Correct semantics.** Use buttons for actions, anchors for navigation, labels for inputs, headings for hierarchy, and semantic table elements for data.
11. **Keyboard access is mandatory.** All interactive elements must be reachable and operable by keyboard, with a visible focus indicator.
12. **Hover is never the only state.** Every important hover behavior must have an equivalent focus, active, or tap behavior.
13. **Touch targets must be usable.** Aim for at least 44 by 44 CSS pixels for touch interactions. Compact visual controls may have a larger invisible hit area where practical.
14. **State must be explicit.** Interactive components need appropriate default, hover, focus, active, selected, disabled, loading, and error states. Do not invent states that do not apply.
15. **Feedback must be honest.** Do not show a success state before the operation has succeeded. Do not use fake progress, fake numbers, or fabricated data.
16. **Loading must preserve context.** Prefer local loading indicators or skeletons that match the final content geometry. Avoid replacing the entire page with a spinner for a small action.
17. **Empty states must explain the next step.** Do not leave a blank panel when there is genuinely no content. Do not fabricate records to fill it.
18. **Errors must be actionable.** Explain what failed in plain language and, where possible, what the user can do next. Do not expose stack traces or internal exception text in the UI.
19. **Dialogs must manage focus.** Do not create visually modal overlays that lack keyboard focus management, Escape behavior, and focus restoration.
20. **No nested interactive controls.** Never place a button inside a button, a link inside a link, or unrelated clickable targets inside a single clickable parent.
21. **Do not rely on color alone.** Pair color with labels, shape, icon, or another visible cue.
22. **Respect user input.** Do not erase form values, reset filters, or change selections unexpectedly after an error or rerender.
23. **Respect reduced motion.** Disable or reduce non-essential movement when `prefers-reduced-motion: reduce` is active.
24. **Do not hide focus outlines.** Replace browser defaults only when the replacement is at least as visible and works on every surface.
25. **Do not shrink type to solve layout problems.** Fix width, wrapping, grid structure, or responsive behavior first.
26. **Do not use all-caps for long labels.** Reserve uppercase for short eyebrow labels and compact technical tags.
27. **Do not turn every group into a card.** Use headings, spacing, dividers, and alignment where those are sufficient.
28. **Do not overuse pills.** Reserve pill shapes for compact chips or statuses where appropriate. Use the specified compact radius for ordinary buttons and fields.
29. **Do not use shadows as a substitute for hierarchy.** Use spacing, surface contrast, and borders first.
30. **Do not add animation without purpose.** Motion must clarify state, hierarchy, or continuity; it must not delay the user or make reading harder.

## 9. Interaction and motion

- Keep transitions short and restrained. Use the motion tokens for hover, focus, expansion, and entrance transitions.
- Prefer opacity and small transform changes. Avoid large spring bounces, exaggerated zooms, spinning icons, and perpetual decorative movement.
- Animate between meaningful interface states; do not animate every element independently.
- Avoid layout-shifting animations. Reserve space for content before it appears.
- Never make essential content appear only after a long animation.
- Pause or stop auto-moving content when the user interacts with it. Provide controls for carousels or animated media when needed.
- Honor `prefers-reduced-motion`. For reduced motion, remove non-essential parallax, large translations, looping animation, and animated scrolling.
- Ensure motion does not interfere with keyboard focus or screen-reader reading order.

## 10. Responsive behavior

The values in the token block are desktop-oriented visual references, not a complete responsive specification. Adapt the layout to the actual application content.

- Start with fluid layouts and use breakpoints only when the content requires a structural change.
- Reduce outer gutters and section spacing gradually on smaller screens.
- Stack multi-column content when columns become too narrow to read comfortably.
- Keep controls large enough to tap and keep primary actions visible without forcing horizontal scrolling.
- Collapse navigation accessibly. Do not remove navigation options without providing an alternate menu or route.
- Allow long headings to wrap naturally. Do not use fixed heights on text containers.
- Keep images and mockups proportional with `max-width: 100%` and suitable aspect ratios.
- Use horizontal scrolling only for content that is inherently wide, such as a data table or code sample, and contain that scrolling within the component.
- Check layouts at narrow phone, large phone, tablet, laptop, and wide desktop sizes. Do not optimize only for one screenshot width.

## 11. Accessibility and input behavior

- Use semantic landmarks (`header`, `nav`, `main`, `footer`) and a logical heading hierarchy.
- Ensure every form field has a programmatic label and every icon-only control has an accessible name.
- Use `aria-expanded`, `aria-controls`, `aria-current`, `aria-pressed`, and other ARIA attributes only when they accurately describe the component's state.
- Maintain visible focus styles with enough contrast against the dark canvas and elevated surfaces.
- Ensure keyboard navigation follows a predictable order and does not jump unexpectedly after updates.
- Ensure text remains usable at 200% zoom and layouts reflow without loss of content or functionality.
- Do not communicate status, selection, or errors with color alone.
- Provide meaningful alternative text for informative images. Use empty alt text for decorative images.
- Ensure motion, focus, and status announcements do not create barriers for assistive technology.

## 12. Imagery and visual assets

- Use product screenshots, interface mockups, and visual demonstrations only when the existing project provides the relevant content or they can be truthfully created from real product screens.
- Present important visuals with enough scale and contrast to be understood. Do not use blurry, stretched, low-resolution, or unrelated stock images.
- Use red atmospheric lighting as a restrained backdrop treatment, not as a substitute for the actual subject.
- Keep decorative imagery behind content and out of reading and interaction order.
- Do not copy Raycast's proprietary illustrations, exact hero composition, screenshots, logo, or wordmark. Recreate only the general visual principles.
- Provide responsive image sizing and appropriate loading behavior. Load the primary above-the-fold visual eagerly when it is important to the initial view; lazy-load below-the-fold imagery.

## 13. Quality assurance checklist

Before considering the visual implementation complete, verify all of the following:

- [ ] The page uses the near-black theme consistently.
- [ ] Inter and JetBrains Mono (or their declared fallbacks) render correctly.
- [ ] Red is restrained and does not dominate the interface.
- [ ] Text hierarchy is clear and readable.
- [ ] The content aligns to a consistent grid and spacing scale.
- [ ] Surface borders and shadows are subtle and consistent.
- [ ] Buttons, links, inputs, menus, and tabs use the correct semantics.
- [ ] Every visible interactive element actually works.
- [ ] Forms have persistent labels, useful validation, and preserved input.
- [ ] Loading, empty, error, success, selected, and disabled states are handled where relevant.
- [ ] Keyboard navigation and visible focus work throughout.
- [ ] Text and controls meet contrast and touch-target expectations.
- [ ] No content, focus ring, dropdown, tooltip, or dialog is clipped.
- [ ] No horizontal page overflow occurs at mobile widths.
- [ ] Reduced-motion preferences are respected.
- [ ] No product facts, records, metrics, screens, or interactions have been fabricated.
- [ ] The implementation preserves the existing product's identity and behavior.

## 14. Source notes and confidence

The public Raycast homepage is the primary visual reference. Independent captures and design analyses provide approximate color and typography measurements. They are useful for translating the appearance into tokens, but they are not official Raycast specifications. Prefer the live reference if an extracted measurement conflicts with the current website.

- Official reference: <https://www.raycast.com/> — primary source for the current public marketing site's broad visual language and visual hierarchy.
- Independent captured-style analysis: <https://screenrove.com/raycast/design> — reports desktop measurements for the dark canvas, text colors, red accent, Inter typography, compact primary action, floating navigation, and feature-card treatment. This is not official Raycast documentation.
- Independent style reference: <https://github.com/ricocc/ricoui-design-md/blob/main/public/brands/raycast/DESIGN.md> — a community-maintained token extraction. Use only as a secondary cross-check, not as an authoritative brand source.

### Confidence boundaries

- The near-black canvas, bright text, subdued gray text, red accent, Inter typography, compact light primary action, fine borders, and restrained product-led presentation are supported by the live page and independent captures.
- Exact token values, spacing, type scales, radii, and shadow values are approximations derived from third-party captures. They are implementation starting points, not official brand declarations.
- Universal UI conventions in this document are implementation-quality guidance. They are not claims about Raycast's internal design system.
- This file intentionally does not prescribe Raycast's product architecture, pages, navigation labels, features, copy, or workflows.
