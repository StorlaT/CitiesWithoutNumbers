# Design

## Visual identity
The interface combines Cyberpunk 2077 visual energy with refined Neo-Japanese noir interior design: dark leather, black lacquer, walnut, brass, cyan and magenta light, warm amber accents, restrained cyberpunk yellow, Japanese artwork, kitsune motifs, and a dense cityscape.

## Authoritative artwork
`assets/backgrounds/vespor-room.png` is the visual authority. It must be preserved unchanged unless the owner explicitly approves modification.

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
- Desktop mode begins at 1024×600 CSS pixels. It preserves the native 3:2 artwork and contains the room in the viewport.
- Mobile mode uses all smaller viewport combinations. It presents a decorative artwork header and accessible hamburger navigation.
- The breakpoint constants are centralized in `js/room.js` for future visual refinement.
- Only Computer, Scrapbook and Datapad appear in normal navigation. Reserved destinations remain debug-only.

## Accessibility
- Semantic structure and landmarks.
- Visible keyboard focus.
- WCAG 2.2 AA text and interface contrast.
- Mouse, touch, and keyboard interaction.
- Text alternatives for meaningful visual information.
- No interaction that relies only on hover or exact touch position.
