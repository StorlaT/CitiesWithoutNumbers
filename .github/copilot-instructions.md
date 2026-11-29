# Development instructions

## Review and scope
- Before implementation, review the requirements and architecture documentation.
- Preserve existing files and assets. Never modify or overwrite original artwork without explicit approval.
- Stop at the documented phase scope; do not implement future features speculatively.

## Architecture and content
- Keep presentation, behaviour, and campaign data in separate concerns.
- Use semantic HTML and vanilla JavaScript ES modules.
- Prefer simple, maintainable solutions over unnecessary abstraction.
- Avoid duplicated code and campaign lore hardcoded in presentation files.
- Put campaign content in JSON or Markdown unless a later decision documents otherwise.
- Never invent campaign events, character biographies, relationships, or established lore.
- Clearly mark placeholder content and phase limitations.

## Experience and accessibility
- Preserve the established cyberpunk Neo-Japanese noir visual identity.
- Always refer to Vespor with they/them pronouns.
- Follow WCAG 2.2 AA principles.
- Ensure future interactions support mouse, touch, and keyboard input with visible focus and accessible labels.
- Avoid unsafe HTML injection; validate and escape untrusted content.
- Treat all deployed campaign data as publicly accessible and never include secrets or private information.

## Validation and decisions
- Use relative asset and module paths for GitHub Pages project hosting.
- Validate HTML, CSS, JavaScript, JSON, local serving, and relative references after changes.
- Report known limitations, assumptions, and unresolved issues.
- Document significant architectural decisions.

## Testing and Definition of Done
- Automated testing accompanies each implementation phase.
- Add or update unit, functional, integration, responsive and accessibility tests for applicable behavior.
- Do not regenerate or accept visual baselines without human approval.
- Acceptance criteria and requirement identifiers must be documented.
- Applicable tests must execute successfully or failures must be explicitly reported.
- Desktop and mobile behavior, keyboard focus and accessibility require validation.
- Human approval is required before visual baseline acceptance or commit/push actions.
