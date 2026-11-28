# ScanMyFace — visual revision

The original site in Git commit `81e25e9` is the brand reference. Colors are copied from its CSS: near black `#0a0a0c`, cyan `#00f0ff`, violet `#b026ff`. Type returns to Space Grotesk, Inter and JetBrains Mono. The existing `app/assets/favicon.png` is copied byte-for-byte to `assets/favicon.png`, used for the wordmark icon, favicon and social image. The original SCANMYFACE.tech wordmark and X / Twitter destination are retained. The Reddit footer link was removed at the owner’s request. No replacement logo was generated.

## Photo → scan → recipe

A fictional portrait provides the reference for a three-step illustrative animation. MediaPipe 0.10.21 extracted 478 actual landmarks from that portrait offline; `assets/portrait-landmarks.svg` is aligned to the 960×1440 image. A facial model is **not** downloaded or run by the landing page. `scripts/prepare-portrait-landmarks.py` is the optional reproduction script; it needs Python MediaPipe, NumPy, Pillow and a local official face_landmarker.task model, not production Node dependencies.

The animation automatically loops photo → scan → recipe while visible (1.2 s / 2.4 s / 3.6 s). A pause/resume control is available; selecting a phase keeps the loop running. Timers stop offscreen or in a hidden browser tab and resume automatically when visible again. Reduced-motion visitors select phases manually. The recipe’s numbers are illustrative, not computed from the portrait, not a claimed FC27 result. The site labels them as examples and states that the service is not yet open.

## Image provenance

`assets/portrait-player.webp`: fictional adult football player, created with the built-in ChatGPT image-generation tool for this website; not a photograph of a real customer, not a celebrity, not an in-game render. The generated PNG was converted to a 960×1440 WebP (~105 KB), with no identity or composition edits. It is used only as an illustrative reference portrait. No user photos are collected.

Final generation prompt:

> Use case: photorealistic-natural. Asset type: premium sports technology website hero photograph, NOT a website mockup. Create a sophisticated restrained editorial photograph in vertical portrait composition, 2:3 ratio. A fictional male amateur football player age 23-27, medium brown skin, short natural tight curls with a subtle taper, no celebrity likeness, clean shaven, dark brown eyes, strong natural character and asymmetry, visible skin pores and realistic eyelid and lip texture. Frontal head and upper chest portrait, entire top of head and shoulders comfortably inside frame; face centered horizontally at about 43 percent of frame height, straight ahead with neutral confident expression, lips closed, looks into camera. Wearing a simple very dark charcoal football training jersey with no logos, crests or lettering. Studio cyclorama background exactly near-black #0a0a0c, spacious above head and around shoulders, nothing else in scene. Restrained realistic lighting: large neutral softbox from front upper left models the face, a narrow cyan #00f0ff rim outlines the subject's right temple and shoulder, very subtle violet #b026ff edge reflected on opposite shoulder. Face remains natural neutral skin color, NOT tinted neon. High-end Nikon 85mm portrait photography, editorial sports magazine, optically convincing, fine natural grain, deep blacks, no airbrushed skin, no plastic sheen, no CGI, no science fiction, no excessive bloom. No text, no watermark, no diagrams, no wireframe, no scan lines, no UI, no face landmarks. The result must look like an authentic carefully lit photographic studio session, not synthetic advertising.

## Verification

Browser checks: desktop, French at a 390px frame and English at a 320px frame (375/305 CSS pixels after scrollbar); no horizontal overflow. Phase controls, measured landmark alignment, recipe display, waitlist navigation and mobile form layouts checked. Seven automated tests cover the waitlist and published asset references. Live preview database persistence, the visible signup confirmation and Vercel pageview ingestion were verified on 2026-11-28. Email sending and publication to the production domain remain separate setup steps described in DEPLOYMENT.md.

## Fluid layout

The main sections use viewport-relative side gutters instead of a fixed 1,240px content cap. On large desktops, headings, body copy, form controls and the portrait scale within readable bounds. The hero also adapts to viewport height; the image and its measured overlay keep the same aspect ratio. Tablet and phone layouts keep their existing single-column breakpoints, and legal text retains a readable measure.

Responsive revision checked at 320, 390, 768, 1024, 1440, 1920, 2560 and 3440 CSS-pixel frame widths, in French and English. No horizontal document overflow; narrow tablet titles wrap inside their column. Large screens use approximately 92% of the viewport width. Reddit is absent from all four public footers.
