# Custom Model Dropdown Design

## Goal

Replace the browser-native model select with a compact custom dark dropdown positioned beside the send button in the chat composer.

## Behavior

- The composer displays the current model as a compact trigger button.
- Clicking the trigger opens a dark menu above the composer.
- The selected model is marked visually and announced with `aria-selected`.
- Clicking a model updates the existing selected-model state and closes the menu.
- Escape and clicking outside close the menu.
- Enter and Space open the menu from the trigger; arrow keys move through options and Enter selects one.
- The control is disabled while Ollama is responding or while models are loading.

## Visual design

- Remove the header model control.
- Use a small rounded trigger with model name, subtle border, and chevron.
- Use a dark floating menu with the same width as the trigger, soft shadow, muted hover state, and a visible selected checkmark.
- Keep the send button as the primary action to the right of the model control.

## Verification

- Run tests, lint, and production build.
- Verify the model menu opens, selects both installed models, closes on Escape/outside click, and does not cause horizontal overflow.
