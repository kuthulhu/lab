## Three profile card studies

Each card translates its corresponding frame from the Labs Figma file using shared design tokens in `tokens.css`, Phosphor icons, and local static assets under `public/profile-cards/`.

- **Mira Okafor (`320 × 130` → `320 × 394`)**: Rests in the compact Figma collapsed state with a darkened portrait banner and white overlay title; hovering smoothly expands the image window, dissolves the white title, and reveals the role, stats, and interactive `chip`.
- **Jonas Lindqvist (`300 × 356`)**: Full-bleed cutout portrait over a sky-blue backdrop and radial aura, softened into the bottom blue gradient scrim via an alpha SVG mask (`jonas-mask.svg`). On mouse hover, a `requestAnimationFrame` lerp tilts the card in 3D while revealing the staggered Dribbble icon grid (`jonas-dribbble.svg`) masked with a cursor-tracking holographic foil, specular glare, and ambient behind-card glow.
- **Aiko Tanaka (`328 × 474`)**: Landscape meadow banner with an always-on DPR-scaled pixel shimmer grid (plus a cursor-following brightness boost on hover), rounded-xl portrait, action buttons, Highlights row, and 9 interactive achievement badges. Hovering any achievement opens the `achivement-hover` card anchored above that badge with a WebGL2 Holo Mosaic flip-in reveal inside `Frame 49` and the achievement's tier history or unlock condition.
