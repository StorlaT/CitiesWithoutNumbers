# Design

## Core Design Principle — Immersion Over Speed

Vespor's apartment is an interactive storytelling environment, not a conventional content-driven website.

The experience is about discovery, exploration and the journey rather than how quickly a visitor can consume information.

### Design Guidelines

- Prioritize immersion, atmosphere and storytelling over navigation speed.
- Interactive objects should behave like physical or digital objects within Vespor's world.
- Animations should be deliberate, meaningful and appropriate to the object being interacted with.
- Visual details should reinforce the world's atmosphere, character and history.
- Each interactive object should have its own identity and interaction style.
- Desktop and mobile visitors should receive equally immersive experiences.
- Performance optimization should preserve the intended experience rather than unnecessarily simplify it.
- Accessibility, reduced-motion preferences and usability must remain supported.

### Design Decision Framework

When evaluating a feature or implementation, consider:

- Does it strengthen the illusion of being inside Vespor's world?
- Does it contribute to storytelling or environmental discovery?
- Does the interaction feel authentic to the object?
- Does it preserve the atmosphere of the experience?
- Does it respect the visitor's accessibility and usability needs?

The objective is not to help visitors reach the end as quickly as possible. The objective is to make the journey worth experiencing.

## Visual identity
The interface combines Cyberpunk 2077 visual energy with refined Neo-Japanese noir interior design: dark leather, black lacquer, walnut, brass, cyan and magenta light, warm amber accents, restrained cyberpunk yellow, Japanese artwork, kitsune motifs, and a dense cityscape.

## Authoritative artwork
`assets/backgrounds/vespor-room.webp` is the visual authority. It must be preserved unchanged unless the owner explicitly approves modification.

## Colour palette
- Ink: `#090d14`
- Panel: `#101722`
- Text: `#f4f1e8`
- Muted text: `#b8bfcb`
- Cyan: `#34d8ff`
- Magenta: `#ff3dbb`
- Amber: `#ffc46b`
- Cyberpunk yellow: `#f4cf52`

## Typography
Use highly readable system sans-serif fonts in the foundation. A later display face may be added only if it is accessible and locally or reliably delivered.

## Apartment principles
- Compact, refined, gender-neutral and organized.
- No corporate-penthouse or hacker-hideout cliché.
- Sentimental possessions are carefully selected and meaningful.
- Environmental storytelling is subtle, not dense or visually cluttered.
- The city remains visible through the windows and supports the location theme.

## Interactive object design
Future objects will use restrained highlights, accessible labels, and consistent affordances. Hotspot placement will come from the actual artwork rather than assumptions. An equivalent text navigation mechanism is required.

## Animation
Transitions should be smooth and brief. Do not move information without purpose. Honour `prefers-reduced-motion` and avoid flashing or prolonged effects.

## Responsive design
The room is the primary desktop navigation. On smaller screens, content and an alternative navigation area may stack or adapt rather than forcing tiny hotspots. Preserve aspect ratio and avoid modifying artwork.

## Phase 3 responsive model
- Desktop mode begins at 1024×600 CSS pixels. It preserves the native 1672×941 artwork, contains the room in the viewport and permits proportional upscaling.
- Mobile mode uses all smaller viewport combinations. It presents a decorative artwork header and accessible hamburger navigation.
- The breakpoint constants are centralized in `js/room.js` for future visual refinement.
- All six approved destinations—Computer, Scrapbook, Datapad, Kitsune Sculpture, Bed and City View—appear in normal navigation.

## Phase 3.1 approved rendering
- Desktop artwork is 1672×941 and may upscale proportionally to fill the available viewport. It remains complete and uncropped.
- Mobile artwork fills available viewport height and may crop horizontally at the centered 1672×941 composition.
- The shared hamburger is top-left within the apartment canvas, overlays the artwork, and expands downward and to the right without changing canvas dimensions.
- The desktop neon frame and cyberpunk ambient backdrop are CSS-only and remain excluded on mobile.

## Accessibility
- Semantic structure and landmarks.
- Visible keyboard focus.
- WCAG 2.2 AA text and interface contrast.
- Mouse, touch, and keyboard interaction.
- Text alternatives for meaningful visual information.
- No interaction that relies only on hover or exact touch position.
