# Companion depth experience — V11.5

AFLĀK now uses one portrait extracted from the user's approved reference screenshot. The image is isolated from the surrounding interface text and displayed on a subdivided WebGL 1.0 mesh. The vertex shader adds restrained depth bulge, breathing movement and perspective. The fragment shader applies an animated noise-shaped radial reveal, a cyan/violet dissolve rim, calibrated blink zones and a subtle audio-energy mouth response.

The portal is a transparent canvas layer with orbital accretion rings, plasma spirals, local event-horizon shading, lensing streaks and star glints. The dark event horizon is contained to the central portal only; it does not cover the full screen.

Entry and exit share a single interpolated presence value. A new show/hide request retargets the current value, so the face never jumps to a fixed start or end pose when interrupted. The portal opens slightly before the face emerges and dissolves slightly after the face has receded.

If WebGL is unavailable, the same image and portal are rendered using a perspective-aware CSS fallback. No alternate portrait is introduced.

This is a 2.5D portrait plane, not a fully rigged volumetric head. Mouth movement follows audio energy; phoneme-accurate lip-sync requires viseme timing and a facial rig.
