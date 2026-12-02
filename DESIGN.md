---
name: Ticket Merci
description: Le Timbre. Every checkout dinar becomes a postage stamp; a warm, honest thank-you for SOS Villages d'Enfants Tunisie donors.
colors:
  sos-cyan: "#00AEEF"
  action-blue: "#0077CC"
  action-blue-deep: "#005FA3"
  night-navy: "#0E0868"
  heart-rose: "#C82A45"
  ink: "#232323"
  cloud: "#F8FAFC"
  sky-wash: "#E5F6FD"
  receipt-paper: "#FFFFFE"
  demo-amber-bg: "#FFF4D6"
  demo-amber-ink: "#6B4500"
  real-green-bg: "#DFF5E7"
  real-green-ink: "#135E2F"
typography:
  display:
    fontFamily: "Cairo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 1.6rem + 4vw, 4.2rem)"
    fontWeight: 800
    lineHeight: 1.05
  headline:
    fontFamily: "Cairo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.8rem, 1.3rem + 2.2vw, 2.7rem)"
    fontWeight: 800
    lineHeight: 1.15
  title:
    fontFamily: "Cairo, Segoe UI, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Quicksand, Cairo, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 500
    lineHeight: 1.6
  label:
    fontFamily: "Quicksand, Cairo, system-ui, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 700
    lineHeight: 1.3
  receipt:
    fontFamily: "ui-monospace, SFMono-Regular, Cascadia Mono, Courier New, monospace"
    fontSize: "0.95rem"
    fontWeight: 500
    letterSpacing: "0.02em"
rounded:
  chip: "999px"
  field: "16px"
  card: "24px"
  panel: "28px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "40px"
  section: "72px"
components:
  button-primary:
    backgroundColor: "{colors.action-blue}"
    textColor: "#FFFFFF"
    rounded: "{rounded.chip}"
    padding: "14px 30px"
    height: "56px"
  button-primary-hover:
    backgroundColor: "{colors.action-blue-deep}"
  button-secondary:
    backgroundColor: "#FFFFFF"
    textColor: "{colors.action-blue}"
    rounded: "{rounded.chip}"
    padding: "11px 24px"
    height: "48px"
  chip-demo:
    backgroundColor: "{colors.demo-amber-bg}"
    textColor: "{colors.demo-amber-ink}"
    rounded: "{rounded.chip}"
    padding: "3px 11px"
  chip-real:
    backgroundColor: "{colors.real-green-bg}"
    textColor: "{colors.real-green-ink}"
    rounded: "{rounded.chip}"
    padding: "3px 12px"
  card:
    backgroundColor: "#FFFFFF"
    rounded: "{rounded.card}"
    padding: "24px"
---

# Design System: Ticket Merci

## Overview

**Creative North Star: "Le Timbre: every dinar becomes a stamp"**

Current world (v2): perforated stamps (CSS radial-gradient holes), circular postmarks with Latin ring text, wavy cancellations, colour-blocked bands (cyan / navy / cloud / sky / white) opening on a perforated top edge, Cairo 900 at poster scale (display up to 5.9rem), Quicksand UI, mono only for printed values and dates (Cairo with no tracking in RTL). The intro sets the unmodified official SOS icon in a stamp. Rose is reserved for the donor's own stamp and hearts. Signature components: intro stamp, hero stamp, donor thank-you stamp, 100-cell collective sheet, postmark tracker, allocation stamps, airmail envelopes, map postmark pins, photo stamp sheet, postcard facts, throwable words. Motion: ease-out cubic-bezier(0.23,1,0.32,1), press scale 0.97, all movement removed under prefers-reduced-motion.

Earlier receipt notes below remain valid for receipt surfaces:

Everything starts from a crumpled thermal ticket. The system borrows the receipt's material (white paper, zig-zag torn edges, monospaced lines, a highlighter swept over the donation lines) and transforms it into something warm: a printed thank-you ticket with a heart, a collective gauge, a tracker for where the dinars go. The SOS charter (cyan header, action-blue pills, night-navy depth, Cairo and Quicksand) carries the family-centred voice; the paper carries the proof.

Density is generous and phone-first: one main action per screen, large text, big pill buttons. Information sections below the flow alternate white cards on the cloud background with a few deep navy moments. Honesty is a visual layer of its own: amber « Démo » chips on every invented figure, green « Chiffres réels » chips on sourced SOS figures.

**Key Characteristics:**
- Receipt material (paper, torn edges, mono lines, highlighter) as the recurring signature.
- SOS charter colours with rose kept for hearts only.
- Pills for actions, soft 24px cards for content.
- Demo and real data always visually distinguished.
- French and Arabic (RTL) with identical layouts mirrored.

## Colors

A bright, clean SOS palette: cyan and action blue on cloud white, with night navy for depth and a single emotional rose.

### Primary
- **Action Blue** (#0077CC): every primary pill button, links, active toggles, progress fills.
- **SOS Cyan** (#00AEEF): the header bar (with navy text, never white text), highlighter on donation lines, accents, step numbers.

### Secondary
- **Night Navy** (#0E0868): headings, the notice strip, footer, dark feature panels, the chat trigger.

### Tertiary
- **Heart Rose** (#C82A45): hearts, the stamp, the confirmation burst, error text. Never a button or a large surface.

### Neutral
- **Ink** (#232323): body text, at 70–88% opacity for secondary text.
- **Cloud** (#F8FAFC): page background.
- **Sky Wash** (#E5F6FD): tinted panels, dropzone, chips, selected states.
- **Receipt Paper** (#FFFFFE): receipt surfaces.
- **Demo Amber** (#FFF4D6 / #6B4500) and **Real Green** (#DFF5E7 / #135E2F): data-honesty chips only.

### Named Rules
**The Rose Is a Heartbeat Rule.** Heart Rose appears only as small emotional accents (hearts, stamp, burst). Never buttons, never fills larger than an icon.
**The Navy-on-Cyan Rule.** Text on SOS Cyan is Night Navy; white text never sits on cyan.

## Typography

**Display Font:** Cairo (with Segoe UI, system-ui)
**Body Font:** Quicksand (with Cairo, system-ui)
**Label/Mono Font:** system monospace for receipt lines only

**Character:** Cairo's sturdy, friendly geometry gives headlines warmth and carries Arabic natively; Quicksand's rounded terminals echo the pill shapes. Monospace is reserved for anything printed on a ticket.

### Hierarchy
- **Display** (800, clamp(2.4rem → 4.2rem), 1.05): the welcome headline only.
- **Headline** (800, clamp(1.8rem → 2.7rem), 1.15): section titles, flow-step titles at a smaller clamp.
- **Title** (700, ~1.25rem, 1.3): card titles, sub-sections.
- **Body** (500, 1.0625rem, 1.6): paragraphs, leads at 1.15rem; max ~40rem line.
- **Label** (700, 0.75–0.85rem): chips, stats captions.

### Named Rules
**The Printed-Means-Mono Rule.** Only text that "comes out of a till" (receipt lines, ticket header, batch ids, dates on the tracker) is monospaced.

## Layout

Single column on phones; a 6xl (72rem) container on desktop with 16px gutters. The flow lives in a hero band; information sections follow with ~72px top rhythm. Desktop splits welcome (text + receipt art) and thank-you (ticket + message) into two columns; card grids go 1 → 2 → 4 columns. One primary action per screen, secondary actions as outline pills or text links.

## Elevation & Depth

Soft, navy-tinted ambient shadows lift white cards off the cloud background (`0 24px 60px -30px rgb(14 8 104 / 0.35)`); receipt papers use `drop-shadow` because of their masked torn edges. Selected or hovered elements gain a few pixels of lift. Dark navy panels provide depth by tone rather than shadow.

## Shapes

Pills (999px) for every action, chip and toggle. Cards 24–28px radius. Receipts are the exception: straight sides with zig-zag torn top and bottom edges (CSS conic-gradient mask, 9px teeth). Fields 16px.

## Components

### Buttons
- **Shape:** full pill (999px), min height 48–56px.
- **Primary:** Action Blue fill, white Quicksand 700 text, soft blue glow shadow.
- **Hover / Focus:** darker blue and 1px lift; focus is a 3px Night Navy outline offset 3px.
- **Secondary:** white with a 2px Action Blue inset ring; text links are underlined Action Blue.

### Chips
- **Style:** pill, 0.75–0.85rem bold; Demo amber, Real green, Official sky.
- **State:** toggles flip to Action Blue fill with white text when pressed.

### Cards / Containers
- **Corner Style:** 24–28px.
- **Background:** white on cloud; sky wash for tinted info panels; night navy for emphasis panels.
- **Internal Padding:** 20–40px.

### Inputs / Fields
- **Style:** 2px ink-35% border, 16px radius, large Cairo numerals for amounts.
- **Focus:** Action Blue border plus focus outline. **Error:** rose border and rose message.

### Receipt (signature)
White paper with torn edges, monospaced rows, cyan highlighter sweeping over donation lines, a dashed rule before the sum, the sum in large Cairo navy. The thank-you ticket prints down out of a navy printer slot and ends with a rose heart.

## Do's and Don'ts

### Do:
- **Do** keep one primary pill per screen.
- **Do** mark every invented figure with the amber « Démo » chip, every sourced SOS figure with a source link.
- **Do** use receipt material for anything that is "printed" proof.
- **Do** mirror layouts with logical properties for Arabic (RTL).
- **Do** use the official SOS logo file unchanged, on a white plate when the background is cyan.

### Don't:
- **Don't** use Heart Rose for buttons or large fills.
- **Don't** put white text on SOS Cyan.
- **Don't** add any donate, pay or checkout control.
- **Don't** redraw, recolour or crop the SOS logo.
