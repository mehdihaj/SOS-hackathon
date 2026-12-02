# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: checkout donors.** Shoppers in Tunisian supermarkets who already added a « Don volontaire SOS » (1 DT or more) at the till. They are on a phone, holding a crumpled thermal receipt, often in a hurry, French or Arabic speaking. Their job: see that their small gesture counted, feel thanked, understand what the « 1 dinar » operation is.
- **Evaluators: the hackathon jury** (SOS SUP'COM « Code for a Cause »). They watch a live phone demo with a real receipt and a desktop walkthrough of the sections, in roughly equal measure. They grade creativity, a working end-to-end flow, the donor feeling thanked, visible impact, the SOS charter and phone usability.

## Product Purpose

Thank people who already gave at the checkout by turning their receipt into a personal thank-you, make the collective effort visible, and explain the « 1 dinar » operation, while staying strictly honest. Success: the donor feels personally thanked and the impact is visible and understandable.

It is a thank-you site, never a donation site: it does not ask for, collect or process money.

## Positioning

The receipt itself is the key: the app reads the « DON VOLONTAI… » lines on the donor's own ticket, in the browser, and turns that proof into a thank-you ticket. No account, no form, no payment.

## Operating Context

- Flow: welcome → photo of the receipt → in-browser OCR → review and confirm/correct the detected amount → thank-you ticket → collective progress, « where the money went » (demo), real SOS projects, village map, photo gallery, FAQ chatbot.
- Demo receipts are organiser-supplied thermal tickets; the sample shows three `DON VOLONTAI` lines of 1.000 DT (sum 3 DT) and a 26.830 DT purchase total that must never be taken as the donation.
- Live at a Higgsfield-hosted Cloudflare Worker; source on GitHub (mehdihaj/SOS-hackathon).

## Capabilities and Constraints

- Stack: React 19 + TanStack Start (SSR) on a Cloudflare Worker, bun, Tailwind v4, D1 for a shared counter. No new dependencies without the owner's approval.
- OCR: Tesseract.js in the browser; the photo never leaves the device and is discarded after reading. Parsing and money arithmetic are deterministic code in integer millimes.
- Stored data: only confirmed amounts. No names, e-mails, phone numbers, accounts or leaderboards. Ticket number, cashier, store and other purchases are never shown.
- « Where the money went » is a demo provider behind one server function (`DonationTrace` contract), to be replaced by the SOS database later.
- French default, full Arabic translation with RTL.
- Hard rules: no payment, checkout, donation form or donation request; every invented number labelled « Démo » / « Données de démonstration »; never claim a specific donor's money paid for a specific item; SOS facts only from https://www.sosve.tn/fr/ with sources; no photos of children unless from official SOS sources; the official SOS logo only unchanged; the notice « Prototype de hackathon — site non officiel. » on every page.

## Brand Commitments

- Ticket Merci, a prototype for SOS Villages d'Enfants Tunisie (not the official site).
- Charter from the hackathon brief (read from sosve.tn): SOS Cyan #00AEEF, Action Blue #0077CC, Night Navy #0E0868, Heart Rose #C82A45 (small emotional accents only, never buttons), Ink #232323, Cloud #F8FAFC; Cairo for titles and Arabic, Quicksand for UI and buttons; rounded pill buttons, softly rounded cards; one main action per screen; warm, family-centred tone.
- Official SOS logo: `app/public/brand/sos-logo.png`, the unmodified file from sosve.tn.

## Evidence on Hand

- Sourced SOS facts and quotes: `app/src/data/sos-facts.ts`; real project figures, village data, official photos (hotlinked from sosve.tn): `app/src/data/sos-projects.ts`.
- Generated paper-craft illustration and share image: `app/public/assets/`.
- No testimonials, donor stories, verified totals or live SOS data exist: never fabricate them.

## Product Principles

1. The receipt is the hero: every screen should feel like it came from that ticket.
2. Thank first, inform second, never ask.
3. Honest by construction: demo is labelled where it appears, facts carry their source.
4. One clear action per screen, readable one-handed on a phone.
5. Collective, not individual: impact is shown as everyone's effort.

## Accessibility & Inclusion

Phone-first, large readable text, keyboard and screen-reader support, visible focus, WCAG AA contrast, `prefers-reduced-motion` respected, French and Arabic (RTL) parity.
