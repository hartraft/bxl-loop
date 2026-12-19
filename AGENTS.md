# Agent instructions

## Visual design quality gate

For any task that creates, changes, or reviews user-facing UI, read and apply
[`.kilocode/skills/no-ai-design-slop/SKILL.md`](.kilocode/skills/no-ai-design-slop/SKILL.md).

Apply it as a passive quality gate: preserve Brussels Loop's established visual
identity and gameplay-first interface. Do not turn this into an unsolicited
redesign or add decorative effects merely to make the UI look more elaborate.

Before changing a UI surface:
- inspect the existing implementation and nearby UI patterns;
- identify the player's task, primary action, and relevant states;
- retain established controls, terminology, and visual conventions unless the
  task explicitly changes them.

Before calling a UI task complete:
- run the relevant automated tests;
- render the affected page/state at desktop and mobile-sized viewports where
  applicable, using the repository's existing snapshot/preview tooling;
- inspect the actual rendered output, not just source code or a successful build;
- check clipping, overlap, contrast, keyboard/focus access, and interaction states;
- report what was visually inspected and what could not be verified.

Do not claim screenshot or browser verification unless it was actually performed.
For changes to the 3D game world, also check performance and preserve the
existing WebGPU/WebGL fallback behaviour.
