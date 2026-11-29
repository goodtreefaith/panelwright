# Design checklist — no stock "AI look"

Generated interfaces drift toward the same defaults: cream pages, indigo
gradients, pill buttons, identical cards with identical shadows. Each one is
fine on its own. Together they make a page look assembled rather than
designed. This checklist is how Supply Open avoids that drift. Every new or
changed component, and every change to the gallery shell, must pass it.
`SPEC.md` holds the technical contract. This file holds the taste contract.

## Banned outright

The project owner has banned these stock styles. Don't use them unless the
owner asks for one by name.

1. **Cream, beige or parchment backgrounds.** Neutrals are cool graphite
   (see the palette below), never warm paper.
2. **Pill buttons and pill chips.** Buttons, tabs and filters use the 6–8px
   control radius. A full radius is only for genuinely round things: avatars,
   status dots, switch thumbs and slider knobs.
3. **"01 / 02 / 03" number labels.** Use numbers only when the order is
   information the reader needs, such as steps in a real process, ranks or
   line numbers. Never use them as decoration.
4. **Left-edge accent bars.** This includes one-sided borders, inset shadows
   and pseudo-element stripes on a rounded box, in any colour and any state.
   Use a full border, a tinted background, or a leading icon or label instead.
5. **Purple, violet, lavender or indigo gradients.** That covers backgrounds,
   buttons, text and glows. Gradient text is banned in any hue.
6. **Emoji or Unicode glyphs as icons** (☀ ☾ ✓ ⚠ 🔥 and the like). Draw icons
   as inline SVG with one stroke width and one style.
7. **Glassmorphism by default.** `backdrop-filter: blur` is allowed only when
   something real sits behind the surface and needs to show through, such as a
   sticky header over content.
8. **Uniform card grids with identical drop shadows.** Set elevation once,
   with either a border or a shadow, not both. Nested cards are always wrong.
   Vary the size and density of a group by its content's importance.

## Avoid by default

These are defaults, not choices. Use one only when the content calls for it.

- **An eyebrow label above every heading.** Tracked, all-caps micro-labels
  above every heading or section are a tell. Inside a component, keep at most
  one tier of uppercase micro-labels, for column headers, axis labels or a
  single section label. Everything else is sentence case.
- **Accenting one word of a headline** with a different colour, italics or
  weight. Let the whole heading carry its weight.
- **The hero-metric template.** A big number, small label, supporting stats
  and a gradient accent. A focal number is welcome when the data really has
  one number that matters most.
- **Meta strings joined by middle dots** ("A · B · C") and a "→" tacked onto
  every link or button label.
- **Monospace as a costume.** Use mono for code, IDs, timestamps and numbers
  in readouts, not to make plain text look "technical".
- **Decorative chrome standing in for content.** Sparklines, progress rings,
  glows and soft-shadow boxes that add no information.
- **Zero-offset coloured halos or glows** as depth. Real shadows have an
  offset and a soft blur.
- **Scattered motion.** Avoid fade-ups on every element and hover lifts on
  every card. Motion should answer the user (open, confirm, update) or mark
  one meaningful moment.
- **Stripes, dot grids and grid-paper backgrounds** unless the surface really
  is a canvas, map or measuring tool.

## Always

- **One accent, used sparingly.** The accent marks the primary action, the
  current selection or the one series that matters. Status colours (`ok`,
  `warn`, `bad`) mean status and nothing else.
- **Contrast at WCAG AA in both themes.** Body text needs at least 4.5:1 and
  large text 3:1. Secondary text on a tinted surface takes its tint from that
  surface, not from a generic grey.
- **A hierarchy you can read in one glance.** One focal element, tight groups,
  more space between groups than within them, and an 8px rhythm.
- **One radius scale.** 12–14px for the component root, 6–8px for controls
  and inner panels, and full round only for round things.
- **Real states.** Hover, focus-visible, active, disabled, empty and error,
  wherever they apply.
- **The product's own words.** Buttons name their action ("Revoke key", not
  "Submit"). Errors say what went wrong and how to fix it. Demo data reads
  like a running product.
- **Fits the card.** Check light and dark at 300–380px with no clipping,
  overflow or sideways scroll.

## Palette

Cool graphite neutrals with a petrol-blue accent. The tokens live in the
`THEME` object at the top of every component (see `SPEC.md`). The gallery
shell uses the same values in `app/globals.css`.

| Token  | Light     | Dark      | Use                                        |
| ------ | --------- | --------- | ------------------------------------------ |
| bg     | `#ffffff` | `#111517` | component surface                          |
| panel  | `#f2f5f6` | `#182023` | inset areas, wells, table stripes          |
| ink    | `#0d1417` | `#ecf1f3` | primary text                               |
| ink2   | `#39474d` | `#b6c3c8` | secondary text                             |
| muted  | `#5f6d73` | `#869399` | labels, captions (AA on bg and panel)      |
| line   | `#dbe2e5` | `#263136` | borders, dividers, gridlines               |
| accent | `#0a6c86` | `#56c3dc` | primary action, selection, lead series     |
| ok     | `#1b7f4c` | `#4fcf95` | success, healthy, up                       |
| warn   | `#9a6200` | `#e3ae4c` | degraded, pending, caution                 |
| bad    | `#b8322a` | `#f07a6c` | error, failure, down, destructive          |

Fixed chart series hues should come from this set, or from muted, distinct
hues such as burnt orange `#c2611f`, olive `#7c8f2a` or rose `#c24d6e`. Never
use violet or indigo.

## Review before you finish

1. Render it in light and in dark at card width. Look at it.
2. Go through the banned list item by item.
3. Remove one decoration. If nobody would miss it, leave it out.

## Sources

This checklist is our own summary, written for this project. It draws on the
following open-source guides. Read them for the full reasoning.

- **Impeccable** by Paul Bakaus, [pbakaus/impeccable](https://github.com/pbakaus/impeccable),
  Apache-2.0. Its "craft floor" reference is the basis for the bans on side
  stripes, glyph icons, glass by default, gradient text, eyebrows, numbered
  section markers and ghost cards.
- **Frontend Design skill** from Anthropic, [anthropics/skills — frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design),
  Apache-2.0. Its list of traits that generated designs cluster around (warm
  cream pages, the SaaS card kit, template chrome) and its advice on restraint
  and interface copy.
- **Taste Skill** by Leon Lin, [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill),
  MIT. Its "one system" rule (one card style, one radius scale, one button
  pair), its ban on violet in a page's own design, and its "never copy a
  reference site" rule.

No text from these guides is copied here. They are paraphrased and credited
under their licences.
