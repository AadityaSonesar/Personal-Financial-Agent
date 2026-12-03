---
version: 1.0
name: General Website Animation Guide
description: A framework-agnostic guide to choosing, designing, implementing, and validating purposeful web animations.
---

# General Website Animation Guide

## 1. Purpose and Scope

This document is a general animation reference for designing and implementing motion on websites. It describes common animation techniques, how they work, when they may be useful, and the practical issues an implementation should address.

It is not a mandatory animation checklist and it does not prescribe a particular visual identity, page structure, product, framework, or technology stack.

### The most important rule: animations are optional

**Do not implement every animation described in this document.** The techniques below are a catalogue of possibilities, not a list of requirements.

For each website:

1. Understand the content, purpose, audience, interaction model, and existing implementation.
2. Identify moments where motion would improve comprehension, feedback, navigation, storytelling, or visual continuity.
3. Select only the techniques that serve those moments.
4. Prefer the simplest technique that achieves the intended result.
5. Leave elements static when animation adds no meaningful value.
6. Do not add motion merely to make a website look more elaborate or to imitate a reference site feature-for-feature.

A successful website may use only a few subtle transitions. Another may justify a carefully designed 3D scene or scroll-based story. Both are valid. The amount of animation must be justified by the experience, not by this guide.

## 2. Core Motion Principles

### 2.1 Purpose before decoration

Every animation should have a clear reason to exist. Common valid purposes include:

- **Feedback:** Confirm that an action was received, such as a button press or form submission.
- **Orientation:** Help users understand where content came from, where it went, or what changed.
- **Hierarchy:** Direct attention to the most important content without competing with it.
- **Continuity:** Connect two states or sections so a change feels understandable rather than abrupt.
- **Explanation:** Show relationships, processes, transformations, or spatial structure that are difficult to explain with static content.
- **Atmosphere:** Establish a deliberate emotional tone when it supports the subject and does not reduce usability.

If an animation has no identifiable purpose, omit it.

### 2.2 Motion should preserve usability

- Content must remain readable and controls usable while animations run.
- Never make users wait for a decorative animation before they can access essential content or controls.
- Do not hide important information permanently if an animation fails, is unsupported, or is disabled.
- Keep navigation and scrolling under the user's control.
- Avoid motion that changes the meaning, order, or location of content unexpectedly.

### 2.3 Establish a coherent motion language

Use a small, consistent set of motion behaviors rather than unrelated effects on every component. Similar actions should feel similar across the site.

Consistency can come from shared:

- Duration ranges for similar interaction types.
- Easing curves for similar movement.
- Distance and scale ranges.
- Reveal directions and sequencing rules.
- Rules for when animations start, pause, reverse, or finish.

Do not force all animations to use one duration or easing curve. A tiny hover response and a large scene transition have different jobs and should not feel identical.

### 2.4 Motion should be legible

Users should be able to understand what moved and why. Avoid combining many simultaneous changes—position, scale, rotation, blur, opacity, color, and camera movement—unless the combined effect is necessary and remains easy to follow.

### 2.5 Prefer reversible, interruptible interaction

Where appropriate, an animation should respond naturally when the user reverses an action, changes direction, closes a panel, or scrolls back. Do not force an interaction to finish a long sequence after the user has moved on.

## 3. Understand the Different Animation Triggers

These categories describe what controls an animation. They are not mutually exclusive.

### 3.1 Time-based animation

A time-based animation progresses according to elapsed time. It begins when triggered and runs for a defined duration.

**How it works:** A CSS transition, CSS keyframe animation, Web Animations API animation, or animation library interpolates values from a start state to an end state over time.

**Useful for:** Hover feedback, button presses, opening a small panel, a short entrance reveal, or a looping ambient effect.

**Avoid when:** The user needs direct control over the animation's progress. Use a scroll-linked or input-linked timeline instead.

### 3.2 Event-triggered animation

An event starts an animation. The event might be a page load, a button click, a form result, a route change, or an element entering the viewport.

**How it works:** Code or a browser API detects an event and changes the element's state or starts an animation. The animation then plays according to its own duration.

**Useful for:** Revealing content as it enters view, opening menus, showing success feedback, or transitioning between application states.

**Important distinction:** The event starts the animation; it does not continuously control its progress.

### 3.3 Scroll-driven animation

Scroll position directly controls the animation's progress.

**How it works:** The scroll position is mapped to an animation progress value. At one scroll position the animation is at its beginning; further scrolling moves it through intermediate states; reaching the end of the defined range completes it. Scrolling backwards reverses the progress naturally.

**Useful for:** Parallax, product transformations, progress indicators, image reveals, camera movement, and visual explanations tied to page sections.

**Avoid when:** The animation is unrelated to the content being scrolled, would make reading difficult, or would require taking control away from native scrolling.

### 3.4 State-driven animation

An application or component state determines its visual state.

**How it works:** When a component changes from one state to another—closed to open, inactive to active, loading to complete—the visual properties transition between those states.

**Useful for:** Menus, accordions, tabs, dialogs, toggles, validation, loading states, and interactive visualizations.

### 3.5 Continuous input-driven animation

Motion responds continuously to pointer position, touch position, device input, audio, or another live signal.

**How it works:** An input value is sampled and mapped to properties such as position, rotation, intensity, color, or particle movement. Smoothing or interpolation can reduce abrupt changes.

**Useful for:** A 3D object that responds to pointer movement, a draggable object, an audio visualizer, or a data visualization that reacts to live data.

**Avoid when:** The response is distracting, difficult to control, inaccessible to touch or keyboard users, or unnecessarily resource-intensive.

## 4. Animation Technique Catalogue

The following techniques explain common options. Choose only the techniques that fit the website and the specific interaction.

### 4.1 Fade In / Fade Out

**How it works:** The opacity of an element changes between transparent and visible. It can be used alone or combined with a small transform.

**Useful for:** Subtle content reveals, tooltips, overlays, captions, and transitions between visual states.

**Implementation guidance:** Keep the fully visible final state available if scripts fail. Avoid fading essential text from zero opacity for long periods. Use fade-only motion when movement would be unnecessary.

**Common mistake:** Fading every element on every page load, making the site feel slow and repetitive.

### 4.2 Slide / Translate

**How it works:** An element moves from one position to another, usually with a CSS transform such as `translateX()` or `translateY()`. The element may also fade in as it moves.

**Useful for:** Drawers, menus, notification panels, small content reveals, and transitions that communicate direction.

**Implementation guidance:** Use short travel distances for interface elements. The direction should reflect the relationship between the old and new states. Ensure moving content does not cover important content unexpectedly.

**Common mistake:** Moving large blocks long distances without a reason, or using motion that makes text difficult to track.

### 4.3 Scale / Zoom

**How it works:** An element grows or shrinks around a transform origin. Scale can suggest emphasis, depth, opening, closing, or a change in focus.

**Useful for:** Button press feedback, image focus, small popovers, modal transitions, and a deliberate zoom into a visual subject.

**Implementation guidance:** Use restrained scale changes for interface controls. For large zooms, preserve context and provide a clear final composition.

**Common mistake:** Scaling text or interface elements so much that they look unstable, jumpy, or distorted.

### 4.4 Rotation / Tilt

**How it works:** An element rotates in 2D or 3D space. A 3D tilt can respond to pointer position or animate between defined orientations.

**Useful for:** Small directional cues, cards with meaningful depth, product models, or interactive objects.

**Implementation guidance:** Keep rotations modest for ordinary UI. Use perspective only when it contributes to the sense of space. Provide a non-pointer interaction path for touch and keyboard users.

**Common mistake:** Applying tilt to every card or adding rotation that makes reading and clicking harder.

### 4.5 Staggered Animation

**How it works:** A group of elements receives the same or related animation, but each begins after a small delay. The sequence creates a controlled visual rhythm.

**Useful for:** A short list, a group of navigation items, feature cards, a grid, or a sequence of related labels.

**Implementation guidance:** Keep the group short or cap the total sequence duration. Stagger by a consistent order that matches the content hierarchy. Do not delay important content unnecessarily.

**Common mistake:** Animating every word, card, or table row with a long delay so users must wait for the page to become useful.

### 4.6 Text Reveal

**How it works:** Text appears through opacity, vertical translation, clipping, line masks, word-level sequencing, or character-level sequencing. A mask can reveal a line as though it is moving through a window.

**Useful for:** A hero headline, a short section title, a brief statement, or a carefully chosen narrative moment.

**Implementation guidance:** Prefer line-level or word-level animation for readable content. Preserve the correct text in the DOM for assistive technology and search engines. Avoid splitting text into spans unless there is a clear implementation need. Ensure layout does not shift while text is being revealed.

**Common mistake:** Animating every character on the page, causing slow reading, broken selection, awkward wrapping, or accessibility problems.

### 4.7 Image Reveal / Mask Reveal

**How it works:** An image is progressively uncovered using a clipping path, an overflow-hidden wrapper, a moving mask, or a change in clip geometry. The image itself may stay still while the mask moves.

**Useful for:** Portfolio imagery, product photography, editorial sections, and transitions between visual scenes.

**Implementation guidance:** Keep the image's dimensions reserved before reveal to avoid layout shift. Make sure the full image is available when motion is disabled. Use masks that degrade gracefully if a browser does not support a particular effect.

**Common mistake:** Using complex masks on many large images at once, creating performance problems or distracting from the image.

### 4.8 Scroll-Triggered Reveal

**How it works:** When an element crosses a visibility threshold, an animation starts. The animation typically runs independently of the user's scrolling speed. An `IntersectionObserver` or a supported CSS scroll-trigger mechanism can detect the relevant visibility range.

**Useful for:** Revealing a section heading, bringing a visual into view, or introducing a small group of content as the user reaches it.

**Implementation guidance:** Trigger early enough for the result to be visible when the user reaches the content. Decide whether the animation should run once or replay when the user returns. Avoid hiding all page content until JavaScript observers initialize.

**Common mistake:** Confusing scroll-triggered with scroll-driven animation. A triggered reveal starts on entry; it does not need to track every pixel of scrolling.

### 4.9 Scroll-Driven Reveal / Progress

**How it works:** Element properties are tied to the progress of a scroll or view timeline. The animation advances and reverses as the user scrolls through a defined range.

**Useful for:** Reading progress, image masks, a sequence of visual states, a section indicator, or a visual transformation that should stay synchronized with scrolling.

**Implementation guidance:** Define a clear start and end range. Keep the mapping predictable. Use native CSS scroll-driven features when they are supported and suitable; provide a graceful fallback where needed. Test reverse scrolling.

**Common mistake:** Building a scroll-linked animation that continues after its related section has passed or behaves differently depending on scroll speed in an unintended way.

### 4.10 Parallax

**How it works:** Two or more visual layers move at different rates relative to the page scroll or camera movement. The difference in movement creates an illusion of depth.

**Useful for:** Atmospheric backgrounds, layered illustrations, a small number of hero or storytelling scenes, and visual depth behind a primary subject.

**Implementation guidance:** Use only a few layers. Keep foreground content stable and readable. Use small offsets and avoid large continuous movement. Disable or greatly reduce parallax for users who request reduced motion and on devices where the effect is costly.

**Common mistake:** Applying parallax to every section or making the background move so much that it competes with reading.

### 4.11 Pinned / Sticky Scroll Storytelling

**How it works:** A visual region remains fixed or sticky while the page continues through a sequence of content. Scroll progress changes the visual state—such as a diagram, product view, image, or scene—while adjacent text explains each step.

**Useful for:** Explaining a process, showing stages of a product, connecting a timeline to a visual, or creating a focused editorial sequence.

**Implementation guidance:** Preserve normal document scrolling. Use a bounded section with a clear beginning and end. Ensure users can reach all content with keyboard navigation and touch. Provide a simpler stacked layout on small screens when pinning becomes awkward.

**Common mistake:** Pinning a section for an excessive distance, trapping the user, hiding content, or making the page feel as though scrolling has stopped working.

### 4.12 Parallax / Camera Movement in 3D

**How it works:** A virtual camera moves through a 3D scene. The camera may dolly forward or backward, pan, orbit, or change its target. As the camera changes position, objects shift in perspective and appear to have spatial depth.

**Useful for:** Product exploration, architectural or spatial storytelling, immersive hero scenes, and visual explanations that genuinely benefit from depth.

**Implementation guidance:** Use a deliberate camera path with a clear focal point. Keep camera movement slow enough to understand. Avoid clipping through objects or placing key content outside the camera view. Tie camera movement to scroll only when it supports the narrative. Provide a static or simplified visual alternative.

**Common mistake:** Moving the camera continuously without a destination or using strong camera movement that causes discomfort.

### 4.13 3D Object Animation

**How it works:** A 3D model's position, rotation, scale, bones, morph targets, or material properties change over time or in response to input. Animation can be authored in a 3D tool and played on the web, or generated procedurally.

**Useful for:** Product demonstrations, characters, spatial diagrams, object assembly, and visual storytelling that cannot be communicated as effectively with a flat image.

**Implementation guidance:** Use optimized assets and only the detail visible at the intended size. Prefer pre-authored animation clips for complex character or product motion. Blend between clips where appropriate. Pause or reduce rendering when the scene is not visible.

**Common mistake:** Adding a 3D model simply because a 3D library is available, even when a static image or CSS transform would be clearer and faster.

### 4.14 WebGL / Real-Time 3D Scene

**How it works:** WebGL renders a scene using the GPU. A scene usually contains geometry, materials, lights, and a camera. Each rendered frame updates scene state and draws the result to a canvas. Libraries such as Three.js provide abstractions for scene creation, rendering, materials, cameras, and animation.

**Useful for:** Rich 3D product visualization, immersive backgrounds, procedural environments, interactive installations, and experiences where real-time depth or interaction is central.

**Implementation guidance:** Treat WebGL as an optional advanced technique, not a default requirement. Load it only when needed. Optimize geometry, textures, shaders, draw calls, and pixel ratio. Avoid multiple full-screen render loops. Pause rendering when the scene is off-screen or the page is hidden. Provide a static fallback if WebGL is unavailable or the device cannot handle the scene.

**Common mistake:** Rendering a large, complex 3D scene behind every page without considering load time, device capability, battery use, accessibility, or the value it adds.

### 4.15 Particle Systems

**How it works:** Many small visual elements—points, sprites, or meshes—are updated using shared rules. Each particle may have a position, velocity, lifespan, color, size, and behavior. The system can be procedural or respond to input, data, or audio.

**Useful for:** Abstract backgrounds, environmental effects, data visualization, transitions, and scenes where many small elements communicate a concept.

**Implementation guidance:** Limit particle count and update complexity. Use instancing, buffers, or other batching techniques for large systems. Keep particles behind the content hierarchy. Avoid excessive flashing, high-speed movement, and random motion that distracts.

**Common mistake:** Using particles as decoration without a conceptual role, or allowing the system to consume excessive CPU/GPU resources.

### 4.16 Morphing Shapes / Geometry

**How it works:** A shape changes from one form to another. In 2D this may interpolate SVG path data or use a mask. In 3D it may interpolate vertex positions, morph targets, or blend between precomputed geometry states.

**Useful for:** Showing transformation, connecting related concepts, changing scene composition, or creating a distinctive transition between meaningful states.

**Implementation guidance:** Ensure the source and target shapes have compatible structures when interpolating points. For complex geometry, prefer authored morph targets or precomputed states. Keep the transformation understandable and avoid changing shape while it contains important text or controls.

**Common mistake:** Morphing unrelated shapes with unstable point correspondence, producing jitter, distortion, or an effect with no clear meaning.

### 4.17 Shader / Post-Processing Effects

**How it works:** A shader runs on the GPU to calculate how pixels, vertices, or materials should appear. Post-processing applies additional image effects after a scene has been rendered. Examples include blur, glow/bloom, distortion, color grading, noise, scan effects, and depth-of-field simulation.

**Useful for:** A specific visual atmosphere, a transition between scenes, highlighting a focal object, or a deliberately art-directed 3D experience.

**Implementation guidance:** Apply effects sparingly and measure their cost. Prefer subtle effects over a stack of filters. Keep important text and interface controls outside effects that distort or blur them. Provide a simpler rendering path for low-power devices.

**Common mistake:** Stacking bloom, blur, grain, chromatic aberration, distortion, and other effects everywhere until the content becomes difficult to see.

### 4.18 Cursor / Pointer-Reactive Motion

**How it works:** Pointer coordinates are mapped to visual properties. A card may tilt toward the cursor; an object may rotate to face it; a highlight may follow it; or a visual field may subtly shift. Interpolation can smooth the response.

**Useful for:** Desktop-only exploratory objects, interactive 3D scenes, focused hover previews, or subtle feedback on a control.

**Implementation guidance:** Respect `pointer: coarse` and touch devices. Never make essential information dependent on hover. Provide keyboard and touch equivalents for meaningful actions. Clamp movement and avoid excessive lag between pointer and response.

**Common mistake:** Replacing the system cursor, making the entire page follow the pointer, or using pointer movement as the only way to discover or activate functionality.

### 4.19 Hover, Focus, Press, and Selection States

**How it works:** An interactive element transitions between visual states when hovered, focused, pressed, selected, disabled, or activated. These transitions are usually small and state-driven.

**Useful for:** Buttons, links, cards that are genuinely clickable, tabs, menu items, toggles, and controls.

**Implementation guidance:** Provide visible keyboard focus. Make hover and focus states consistent but not necessarily identical. Press feedback should be immediate. Disabled states should not look interactive. The control must still work without animation.

**Common mistake:** Making a static card look clickable, using hover-only feedback, or animating controls so strongly that their hit area or label appears to move away from the pointer.

### 4.20 Page / Route Transition

**How it works:** The outgoing page and incoming page are coordinated so navigation feels continuous. Possible techniques include crossfades, short slides, shared-element movement, or a brief transition overlay.

**Useful for:** Sites with a strong visual narrative, portfolios, or route changes where continuity improves orientation.

**Implementation guidance:** Navigation must remain reliable. Do not delay route changes for long decorative sequences. Handle browser back/forward navigation and direct URL loads. Ensure the incoming page remains accessible if the transition script fails. Avoid running two heavy scenes simultaneously during a transition.

**Common mistake:** Using a full-screen transition for every link, delaying navigation, or creating transitions that conceal which page the user reached.

### 4.21 Shared-Element / Continuity Transition

**How it works:** A visual element appears to move from its position in one state or page into its position in another. The implementation may measure its old and new bounds and animate between them, or use a framework's view-transition capability.

**Useful for:** An image opening into a detail view, a card expanding into a focused panel, or a thumbnail becoming a larger visual.

**Implementation guidance:** Use only when the relationship between the two states is clear. Match identity, dimensions, crop, and timing carefully. If the transition cannot be matched reliably, use a simpler fade.

**Common mistake:** Animating unrelated elements as though they were the same object, confusing the user about what changed.

### 4.22 Loading / Progress Animation

**How it works:** A visual indicator communicates that an operation is in progress. It may be determinate (progress is measurable) or indeterminate (the duration is unknown).

**Useful for:** Uploads, data processing, navigation that genuinely takes time, model loading, or a 3D asset being prepared.

**Implementation guidance:** Use a determinate progress indicator when real progress can be measured. Use an indeterminate indicator when it cannot. Do not fabricate percentage progress. Keep status text available to assistive technology. Remove the indicator as soon as the task completes or fails.

**Common mistake:** Showing a decorative preloader before ordinary content, or using a fake progress bar that suggests inaccurate progress.

### 4.23 Ambient / Looping Motion

**How it works:** A visual element moves continuously or repeats a cycle, such as a slow floating object, subtle background movement, or a looping video.

**Useful for:** A carefully chosen hero visual, an atmospheric background, or a visual that benefits from remaining alive while the user reads nearby content.

**Implementation guidance:** Keep loops slow and low-contrast. Pause when off-screen or when the document is hidden. Avoid loops near important text. Ensure the animation does not restart abruptly or create a distracting seam. Respect reduced-motion preferences.

**Common mistake:** Making many unrelated elements move indefinitely or using loops that draw attention away from the content.

### 4.24 Audio-Reactive Animation

**How it works:** An audio signal is analyzed and mapped to visual properties such as particle movement, geometry, scale, or color. The visual response may use frequency bands or amplitude envelopes.

**Useful for:** Music experiences, sound installations, media visualizers, and projects where audio is a meaningful part of the content.

**Implementation guidance:** Audio must never start unexpectedly. Provide clear play, pause, mute, and volume controls where applicable. Do not make essential information depend on audio. Keep the visual response stable enough to avoid flashing or overwhelming motion.

**Common mistake:** Autoplaying sound or making a visualizer run when no meaningful audio is playing.

## 5. Choosing the Right Technique

Use this selection process before implementing motion.

| Goal | Techniques to consider | Often unnecessary |
|---|---|---|
| Confirm a button action | Press state, small state transition | 3D, particles, page transition |
| Show a menu or panel | Fade, slide, scale | Scroll-driven animation |
| Introduce a section | Fade, short translate, limited stagger | WebGL, complex masks |
| Guide attention through a story | Scroll-triggered reveal, pinned sequence, scroll-driven visual | Continuous motion on every section |
| Explain depth or spatial relationships | 3D model, camera movement, WebGL | Decorative parallax unrelated to the explanation |
| Create a distinctive visual atmosphere | One ambient animation, selected 3D or shader effect | Multiple simultaneous background systems |
| Show a transformation | Morph, shared-element transition, authored 3D animation | Random effects with no semantic relationship |
| Visualize measured data | State-driven charts, restrained transitions, data-linked motion | Fake or decorative data movement |
| Communicate loading | Determinate or indeterminate progress | Long branded preloader when content is ready |

### Selection rules

- Start with no animation and add only what solves an identified problem.
- Use CSS transitions for simple interface state changes.
- Use CSS keyframes for straightforward time-based sequences.
- Use `IntersectionObserver` or an appropriate CSS trigger for simple viewport-entry reveals.
- Use scroll-driven timelines when motion must track scroll progress continuously.
- Use an animation library when complex sequencing, interruption, orchestration, or cross-component coordination justifies it.
- Use Canvas or WebGL when the visual genuinely needs a large number of drawn elements, custom rendering, or real-time 3D.
- Use a 3D engine only when a 3D scene provides value that a static image, video, or CSS effect cannot provide as effectively.
- Do not add a new dependency solely to animate one small element.

## 6. Timing, Easing, and Sequencing

The values below are starting points, not mandatory design tokens. Adjust them to the scale, input method, content, and purpose of the animation.

### 6.1 Suggested duration ranges

| Animation type | Starting range | Guidance |
|---|---:|---|
| Tiny press / hover feedback | 100–180 ms | Immediate and unobtrusive |
| Small control state change | 140–240 ms | Short enough not to slow interaction |
| Popover / dropdown / compact panel | 160–280 ms | Clear start and end; easy to interrupt |
| Content reveal | 300–650 ms | Use sparingly; do not delay reading |
| Stagger between related elements | 35–90 ms | Keep the whole group sequence short |
| Large image or scene transition | 450–900 ms | Use only when the transition deserves attention |
| Deliberate 3D object movement | 600–1,500 ms | Depends on distance, mass, and purpose |
| Scroll-driven animation | Scroll-range based | Its progress is controlled by scroll, not a fixed playback duration |

A long animation is not automatically more cinematic. The user should not have to wait for decorative motion to finish before interacting.

### 6.2 Easing

Easing describes how movement accelerates and decelerates.

- **Ease-out:** Starts quickly and settles gently. Useful for entrances and elements arriving at a resting position.
- **Ease-in:** Starts gently and accelerates away. Useful for exits when the element is leaving the user's focus.
- **Ease-in-out:** Starts and ends gently. Useful for transitions between two stable states.
- **Linear:** Changes at a constant rate. Useful for continuous rotation, progress mappings, or motion that must stay proportional to a signal. It often feels mechanical for ordinary UI interactions.
- **Spring / physics-based:** Uses simulated inertia, stiffness, damping, and mass. Useful for direct manipulation or organic settling when the result remains controlled.

Do not apply bounce or overshoot to every component. Use spring behavior only when it communicates physicality or improves feedback.

### 6.3 Stagger and sequencing

- Animate in the order that best supports reading or visual hierarchy.
- Keep delays short and consistent within a group.
- Do not stagger unrelated sections into one long page-load sequence.
- Avoid delaying the main content behind decorative elements.
- For interactive state changes, allow the user to reverse or interrupt the sequence.

## 7. Implementation Guidance

### 7.1 Inspect the existing project first

Before selecting a tool or writing animation code:

1. Inspect the existing framework, component structure, styling system, routing, and dependencies.
2. Identify any animation libraries already in use.
3. Reuse the existing stack when it can produce the required result cleanly.
4. Do not replace core architecture or install a large animation library for a minor effect.
5. Check whether the desired behavior can be achieved with CSS or browser APIs before introducing a rendering engine.

This guide does not mandate a framework or animation library.

### 7.2 Prefer transform and opacity for ordinary UI motion

For many interface animations, prefer `transform` and `opacity`. These properties are commonly easier for browsers to animate efficiently than properties that trigger layout or repaint work.

Avoid continuously animating layout-affecting properties such as `top`, `left`, `width`, `height`, margins, or padding when a transform can express the same movement. Some effects necessarily involve other properties; measure them rather than assuming they are cheap.

Use `will-change` only when profiling shows a benefit and only for elements that are about to animate. Do not apply it globally or permanently to large numbers of elements.

### 7.3 Use the right browser mechanism

- **CSS transitions:** Best for straightforward transitions between known UI states.
- **CSS keyframes:** Best for simple time-based sequences and restrained loops.
- **Web Animations API:** Useful when JavaScript needs to create, control, pause, reverse, or coordinate browser-native animations.
- **Intersection Observer:** Useful for detecting when content enters or leaves a viewport or scroll container.
- **CSS scroll-driven animations:** Useful when the browser can directly map scroll or view progress to animation progress. Check support and provide a fallback.
- **`requestAnimationFrame`:** Use for custom per-frame drawing or simulation. Base movement on the supplied timestamp or elapsed time so it is not tied to a particular display refresh rate. Cancel the loop when it is no longer needed.
- **Canvas / WebGL:** Use for custom rendering, simulations, particle fields, and 3D scenes that justify their complexity.

### 7.4 Keep animation code lifecycle-safe

- Remove event listeners and observers when their component or page is destroyed.
- Cancel active animation frames and timers when they are no longer needed.
- Pause expensive loops when the page is hidden or the visual is far outside the viewport.
- Avoid attaching duplicate scroll or pointer listeners during component updates.
- Avoid reading layout repeatedly and writing styles in the same loop in ways that cause forced synchronous layout.
- Keep animation state in one clear source of truth; avoid competing libraries or loops animating the same property.

### 7.5 Preserve layout stability

- Reserve image, video, canvas, and 3D scene dimensions before their assets load.
- Avoid revealing content in a way that changes document height after the page is ready.
- Use transforms and clipping where appropriate rather than moving surrounding content unexpectedly.
- Ensure animated text wraps the same way before and after the reveal.

### 7.6 Asset and scene loading

- Optimize images, videos, models, textures, and audio before shipping.
- Load large media and 3D assets only when they are relevant or close to being needed.
- Keep the initial page useful while optional assets load.
- Show a real loading state only when there is a real wait.
- Provide a fallback image or static composition for unsupported or failed 3D rendering.
- Avoid loading multiple heavy scenes simultaneously without a clear reason.

## 8. Performance Requirements

Animation quality is not only how a scene looks on a powerful desktop. It must remain usable on ordinary devices and real network connections.

### General requirements

- Keep the main content and controls responsive during animation.
- Test on a range of device capabilities, not only a development machine.
- Avoid large full-screen effects that run continuously without user benefit.
- Reduce scene complexity, particle count, texture resolution, and rendering resolution when necessary.
- Use a single coordinated render loop for a scene rather than multiple competing loops.
- Stop or reduce work when a scene is off-screen, the tab is hidden, or the user has requested reduced motion.
- Avoid unnecessary layout reads and DOM writes during scroll and pointer updates.
- Profile CPU, GPU, memory, frame pacing, and page load impact when using Canvas or WebGL.
- Avoid blocking the main thread with asset decoding, heavy calculations, or expensive per-frame logic.

### Performance fallback hierarchy

When an animation is too expensive, simplify in this order where appropriate:

1. Reduce the number of animated elements.
2. Reduce movement distance, effect intensity, or update frequency.
3. Reduce texture, model, and rendering resolution.
4. Replace a real-time effect with a pre-rendered video or image sequence when interaction is not essential.
5. Replace 3D with a static visual or a simpler CSS animation.
6. Remove the animation entirely if it does not justify its cost.

## 9. Accessibility and User Control

Accessibility is part of the animation design, not a finishing task.

### 9.1 Reduced motion

Respect the user's operating-system preference using `prefers-reduced-motion` and equivalent application logic where needed.

When reduced motion is requested:

- Remove or greatly reduce non-essential movement.
- Replace large pans, zooms, parallax, camera motion, and continuous loops with static states or brief opacity changes where appropriate.
- Stop decorative particle systems and non-essential continuous rendering.
- Do not hide content because its reveal animation has been disabled.
- Preserve information, interaction, and state changes.
- Ensure dialogs, menus, and controls still open and close clearly without motion.

Do not assume reduced motion means every transition must disappear. Preserve essential feedback in a restrained way when it helps users understand a state change.

### 9.2 Keyboard and touch support

- Every meaningful pointer interaction must have an equivalent keyboard-accessible path.
- Do not make essential information appear only on hover.
- Ensure controls remain focusable and usable while transitions occur.
- Keep touch targets usable; do not rely on tiny pointer-only hotspots.
- Avoid requiring device tilt, pointer movement, or precise dragging to access essential content.

### 9.3 Flashing and visual comfort

- Do not use rapid flashing or repeated high-contrast strobing.
- Avoid aggressive zooms, large rotations, fast camera movement, and intense motion that can cause discomfort.
- Avoid simultaneous motion in multiple regions when it creates visual overload.
- Give users control over audio and media playback; do not autoplay sound.

### 9.4 Content and assistive technology

- Keep text available to assistive technologies even when visually revealed through masks or character spans.
- Announce meaningful status changes through appropriate semantic patterns, not animation alone.
- Do not communicate success, error, progress, or selection through motion alone; use text, labels, icons, or other visible state indicators as well.

## 10. Responsive and Input-Aware Motion

Animation should adapt to the device and input method.

- Do not assume every device has a precise hover pointer.
- Check for coarse pointers and touch input before enabling pointer-follow or hover-dependent effects.
- Simplify pinned scenes, parallax layers, and 3D interactions on small screens when they become cramped or costly.
- Keep native page scrolling predictable on touch devices.
- Ensure the reduced-motion experience is also tested at mobile breakpoints.
- Do not use screen size as the only proxy for device performance; a large screen may still be a low-power device.
- When a complex animation is removed on mobile, preserve the content and meaning in a clear static layout.

## 11. Common Animation Mistakes to Avoid

1. **Animating everything:** Motion loses hierarchy when every element moves. Animate only what needs explanation, feedback, continuity, or emphasis.
2. **Using effects without purpose:** A particle field, 3D object, or transition should support the content rather than exist as decoration by default.
3. **Blocking interaction:** Never make users wait for non-essential animation before they can read, navigate, or act.
4. **Scroll hijacking:** Do not replace or fight native scrolling with forced scroll speed, locked sections, or unexpected wheel behavior.
5. **Overusing parallax:** Too many moving layers create distraction and can cause discomfort.
6. **Excessive text animation:** Character-by-character reveals across long passages harm readability and can interfere with assistive technology.
7. **Overlong stagger sequences:** Users should not wait for a long cascade of cards, labels, or rows.
8. **Unnecessary 3D:** Do not add WebGL or a 3D dependency when a static visual or simple transform is sufficient.
9. **Heavy always-on rendering:** Do not keep expensive scenes running when they are invisible or unnecessary.
10. **Ignoring reverse scrolling:** Scroll-linked animations must remain understandable when the user scrolls backwards.
11. **Ignoring reduced motion:** Every non-essential animation system must have an appropriate reduced-motion behavior.
12. **Hover-only interaction:** Important content and actions must not depend on hover.
13. **Layout shifts:** Do not let assets or animation initialization unexpectedly move content.
14. **False progress:** Never display a fabricated percentage or pretend a task is progressing when it is not.
15. **Overusing `will-change`:** Do not promote every animated element to its own layer without evidence that it helps.
16. **Conflicting animation systems:** Avoid multiple tools manipulating the same element or property at the same time.
17. **No fallback:** Provide a usable static or simplified state if scripts, media, or GPU rendering fail.
18. **Copying a reference literally:** Learn from motion techniques, but select and adapt them to the actual website instead of recreating every observed effect.

## 12. Recommended Workflow for an Implementing Agent

Follow this workflow for each website or feature.

### Step 1 — Understand the experience

Identify the page purpose, content hierarchy, important interactions, navigation behavior, target devices, and existing technical constraints. Do not invent product behavior to justify animation.

### Step 2 — Identify motion opportunities

For each candidate animation, record:

- What user or communication problem does it solve?
- What element or state changes?
- What triggers it: time, event, scroll, application state, or continuous input?
- What should the user understand after seeing it?
- Does the page work just as clearly without it?

If the purpose is unclear, do not implement it.

### Step 3 — Choose the least complex technique

Start with static content. Then consider, in order:

1. No animation.
2. A CSS transition on a state change.
3. A short CSS keyframe animation.
4. A browser API or scroll timeline.
5. An existing animation library.
6. Canvas or WebGL for a genuinely custom visual experience.

This is a decision aid, not a rigid technology ranking. Use the simplest method that meets the actual requirement.

### Step 4 — Define the motion

Specify the start state, end state, trigger, duration or scroll range, easing, direction, and interruption behavior. Decide whether it runs once, reverses, repeats, or remains tied to input.

### Step 5 — Build a usable static state first

The page must have meaningful content and correct layout before animation starts. Add progressive enhancement so motion improves the experience without becoming a prerequisite for it.

### Step 6 — Implement and test incrementally

Implement one motion pattern at a time. Check the result at normal speed, reduced-motion mode, keyboard navigation, touch input, reverse scrolling, and after navigation or component unmounting.

### Step 7 — Measure and simplify

Test on lower-powered devices and slower network conditions. Remove or simplify effects that introduce jank, delay, layout shifts, excessive resource use, or no meaningful user benefit.

### Step 8 — Verify consistency

Check that similar controls behave similarly, section reveals do not become repetitive, animation timing feels coherent, and no motion competes with the main content.

## 13. Final Quality Checklist

Before considering animation work complete, verify the following:

- [ ] Every implemented animation has a clear purpose.
- [ ] Only the techniques needed by the website have been implemented.
- [ ] The website remains understandable and usable without non-essential motion.
- [ ] Essential content is not hidden while waiting for an animation.
- [ ] Animation does not block navigation, reading, or interaction.
- [ ] Similar interactions use coherent timing and easing.
- [ ] Scroll-driven effects reverse correctly when scrolling backwards.
- [ ] Native scrolling and browser navigation remain predictable.
- [ ] Keyboard and touch alternatives exist for meaningful pointer interactions.
- [ ] Reduced-motion preferences are respected.
- [ ] Content does not shift unexpectedly when assets or animations initialize.
- [ ] Animation loops and listeners are cleaned up or paused when no longer needed.
- [ ] Large media, Canvas, and WebGL effects have appropriate fallbacks.
- [ ] Performance has been checked on representative devices.
- [ ] No unnecessary animation dependency has been added.
- [ ] Decorative motion has been removed wherever its value does not justify its cost.

## 14. Technical References

These references explain the browser capabilities and performance/accessibility practices described above. Use current documentation for the chosen implementation stack.

- Lusion — interactive 3D and web experience reference: https://lusion.co/
- MDN — CSS scroll-driven animations: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations
- MDN — CSS scroll-triggered animations: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Animation_triggers/Using_scroll-triggered_animations
- MDN — `prefers-reduced-motion`: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- MDN — Intersection Observer API: https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API
- MDN — `requestAnimationFrame()`: https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
- web.dev — High-performance CSS animations: https://web.dev/articles/animations-guide
- Three.js — Animation system: https://threejs.org/manual/en/animation-system.html

---

**Final principle:** Motion is a design tool, not a requirement. Choose the smallest set of animations that makes the specific website clearer, more expressive, or easier to use. A well-designed static moment is better than an unnecessary animation.
