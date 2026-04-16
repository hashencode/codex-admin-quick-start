# DESIGN

## Scope
This baseline applies to template pages in this repository.
Current scope is desktop-first. Mobile behavior is explicitly out of scope for this phase.

## State Visual Rules
- readonly: use info tone, fixed position under page title, no warning semantics.
- loading: centered spinner with explicit task text.
- empty: explain why no data and provide one primary recovery action.
- error: include one retry or back action; avoid dead-end messages.
- partial: warning tone with action to reload full data.

## QueryStateBlock Rules
- Shared layout is required for consistency.
- Copy must be page-aware: each page injects title/description/action labels.
- Do not use one generic sentence across all pages.

## Readonly Rules
- Show a visible status strip: "查看模式".
- Hide reset/save actions.
- Keep submit logic hard-blocked even if UI is manipulated.

## Accessibility (Desktop)
- Keep keyboard focus order aligned with visual order.
- Ensure status messages are concise and understandable for screen reader output.

## Theme Rules
- Support `light` / `dark` / `system` mode with one source of truth in shared context.
- Use Ant Design theme tokens or theme-aware CSS variables for new surfaces.
- Do not introduce hardcoded light-only background colors in new components.

## Theme Implementation Baseline
- Prefer semantic variables in `src/index.css` for shared UI blocks: `--surface-base`, `--border-muted`, `--text-secondary`, `--status-info-bg`, `--status-info-border`.
- Page-specific exceptions should use Ant Design token APIs (`theme.useToken`) instead of hardcoded hex colors.
- New PRs should treat hardcoded color literals as temporary only and require a follow-up migration note in `TODOS.md`.
