/**
 * Where the hero head is looking right now, eased, in -1..1 on each axis
 * (x: left/right, y: up/down). HeroHead writes it every frame; HeroHalo reads
 * it so the halo can follow the head. A plain shared object, not React state:
 * it changes at frame rate and nothing needs to re-render for it.
 */
export const headLook = { x: 0, y: 0 };
