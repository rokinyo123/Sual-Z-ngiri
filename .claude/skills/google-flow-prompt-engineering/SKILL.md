---
name: google-flow-prompt-engineering
description: Write production-ready Google Flow prompts with clear action, temporal progression, camera behavior, and continuity.
---

# Google Flow Prompt Engineering

For each clip write a standalone prompt including: subject identity, scene/environment, exact action over time, camera framing and movement, lighting, material detail, atmosphere, audio/ASMR if needed, aspect ratio, duration, and negative constraints. If the workflow uses a final-frame screenshot as the next clip's starting reference, explicitly say: begin from the supplied frame; preserve subject, layout, lighting, camera position, and object state; continue the same action naturally; change only the specified next action. Design clip endings that provide a stable handoff frame.
## Rules
One primary action per short clip. Avoid contradictory camera moves, too many simultaneous events, vague “make it cinematic” instructions, and unrequested text. Do not assume Flow supports a feature unless verified. Make prompts copy-ready and separate global continuity instructions from per-clip action.

## Required final handoff
State what was completed, what remains uncertain, what input or tool access is needed next, and which skill should run next. Keep outputs actionable and specific to the selected channel.
