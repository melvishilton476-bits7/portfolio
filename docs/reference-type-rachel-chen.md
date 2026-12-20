# Type reference: Rachel Chen case study

Source: https://www.rachelchen.tech/projects/openai, measured from computed styles
at a 1470px viewport on 2026-12-10.

Ink colour throughout: `#32404f` (rgb 50 64 79), with lighter text made by
lowering its opacity rather than using a separate grey.

## Which font goes where

Three families, each with one job:

**Libre Baskerville (serif): the argument.** Only what she *claims*.
- H1 page title: "The future of AI & hardware"
- H2 section statements, written as full sentences, not labels: "What should
  OpenAI build as their first AI device?", "Why Tomo?"
- H3 sub-heads that frame a point: "Problem: ChatGPT is at the top of the
  stack.", "Opportunity: Memory is the core…"
- H3 *italic*: the open questions she's answering: "How do we maximize memory
  despite constraints?"

**TWK Lausanne (sans): the content.** Everything you read inside a section.
- Section labels above each H2 ("Overview"): 15px, ink 60%, so the label
  stays quieter than the serif statement under it
- Body paragraphs: ink 60%
- Project metadata: the field name at 60% ("Collaborators", "Timeline",
  "Scope") and the value at 100% ("Emmi Wu", "August – September 2025",
  "Product Strategy")
- Captions and list items: same as body

**Arial (system sans): the site chrome.** Anything that isn't the case study.
- Breadcrumb top-left: "Work" 40%, "/" 25%, current page 100%
- Section menu down the left edge, active item orange
- Footer links (LinkedIn, Email, X…) at 40%
- The "RacheLLM" chat button

So the reading order is the font order: serif tells you the point, Lausanne
backs it up, Arial is navigation you're meant to look through.

## The scale

| Role | Family | Size / line-height | Weight | Tracking | Colour | Count |
|---|---|---|---|---|---|---|
| Page title (H1) | Libre Baskerville (serif) | 36 / 41.4 (1.15) | 400 | -0.02em (-0.72px) | ink | 1 |
| Section statement (H2) | Libre Baskerville | 28 / 33.6 (1.2) | 400 | -0.02em (-0.56px) | ink | 15 |
| Sub-head (H3) | Libre Baskerville | 18 / 27 (1.5) | 400 | -0.02em (-0.36px) | ink | 4 |
| Sub-head, italic (H3) | Libre Baskerville *italic* | 18 / 27 | 400 | -0.02em | ink | 2 |
| Body | TWK Lausanne (sans) | 15 / 22.5 (1.5) | 400 | normal | ink at 60% | 75 |
| Body, emphasised / values | TWK Lausanne | 15 / 22.5 | 400 | normal | ink at 100% | 46 |
| Breadcrumb + section menu | Arial | 15 / 22.5 | 400 | normal | ink at 40% (links), 25% (`/`), 100% (current page) | — |
| Section menu, active item | Arial | 15 / 15 | 400 | normal | orange `#e65f2e` | 1 |

## What makes it work

- **Two sizes of body text: one.** Every paragraph, caption, label and metadata
  line is 15/22.5. Hierarchy comes from colour (60% vs 100% ink), never size.
- **No bold anywhere.** All weights are 400. Headings stand out by switching to
  the serif and getting bigger, not heavier.
- **Three heading sizes, one family:** 36, 28, 18 — all serif, all -0.02em.
  Italic is the only variation inside a level.
- **One accent colour, used once:** orange only marks the active section.
- **Column:** text and figures share a ~696px column; figures run the full
  column width.

## Compared with our Zenxo lab page (src/app/lab/zenxo)

| | Rachel Chen | Lab page now |
|---|---|---|
| Headings | Libre Baskerville serif | Space Grotesk, -0.04em |
| Heading sizes | 36 / 28 / 18 | 36 / 28 (no 18 level) |
| Body | TWK Lausanne 15/22.5 | Geist 15/22.5 |
| Body colour | ink at 60% | ink at 80% |
| Captions | same as body (ink 60%) | 15/22.5 at ink 55% |
| Accent | orange `#e65f2e` | periwinkle `#8581ff` (brand) |
