# Asset selection

The evaluation uses the owner’s priorities for visual or audio quality (25%), art direction (20%), readability (15%), performance (15%), consistency (10%), integration (10%) and accessibility (5%). The license decision precedes quality selection. Commercial game and professional portfolio assets are used as reference links.

| Need | Candidates and outcome |
| --- | --- |
| Garden and map composition | Kenney Nature Kit and Quaternius Stylized Nature offer CC0 models and a useful comparison for modular foliage. The original runtime garden assets match the playfield scale. The atlas adds shaded water, clearly separated shoreline levels and district markers with progress. |
| Home artwork | The existing in-engine mascot scene and new original illustration were compared in the same frame. The illustration preserves one dominant magnet, gives the Play action stable contrast and weighs about 210 KiB as WebP. It loads on entering Home. |
| Icons and controls | Kenney UI Pack provides CC0 control art. The authored SVG atlas gives capacity signs, alternate sound states and route-specific icons in one palette. This pass extends it to settings, help, collection, the map and confirmation states. |
| Typography | Fredoka stays bundled for its rounded readable figures. System text is used during the very early boot stage. The nested preview explicitly loads and verifies the bundled font. |
| Sound and music | The official Kenney Interface Sounds CC0 catalog is a candidate for generic cues. The original score and synthesized effects retain phase alignment with magnet handoff, dock release and coin arrival. Subjective listening is pending. |
| Toss, coin and trophy | The opening art review supplied turntables and a trophy asset. Shapes and transfer timings carry into this revision with a chain cue that begins when the next magnet receives figures. |

[Reference manifest](../../design-references/REFERENCE-MANIFEST.md) · [Asset licenses](../../ASSET-LICENSES.md)

## New home illustration

The built-in ImageGen tool generated original cover art. The project runtime derivative is [garden-cover.webp](../../public/garden-cover.webp). The prompt used was:

> Original landscape key art for Magnet Crowd 3D, a premium miniature botanical puzzle game. 3:2 wide shot. A lush secret botanical lagoon and subtly carved honey limestone garden, with a miniature arching timber footbridge, warm moss, tiny lily pads, jade water, cream blossoms and painterly foliage. At RIGHT occupying right 55% an iconic thick coral red U horseshoe magnet with softly curved silver tips and bevel highlights, standing upright on limestone, trailed by a handful of small rose and sky-blue round-headed toy figures with arms, tiny boots and joyful subtle faces. Strong coherent original brand art, eye-level elevated 3/4 cinematic product render, rich tactile glazed enamel and soft carved surfaces, editorial-quality warm diffused light. Leftmost 40% is DARK deep teal shadowy foliage and lagoon with quiet clean negative space for overlay text. Objects on the right retain clear silhouette and fill the scene, no extra clutter. No typography, numbers, badge, watermark, border, UI or copied game properties.
