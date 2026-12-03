# Asset brief — the round-table hero image

**For:** whoever sources or makes the hero image for the PBL tools page.
**What it's for:** the top image on the page where colleagues find pedagogical tools
(QFT, entry events, prioritising questions). The image is the *subject*; the interactive
layer is drawn on top of it as live SVG.

---

## The one-line job

A photograph or illustration shot from **directly overhead** of **five students working
together at a round table**, with the table filling the frame.

It is not decoration and not a mood shot. Its job is to make five named positions on
the table legible, so a colleague can tell at a glance that there are five stages in
an inquiry and click the one they want.

## Specs

| | |
|---|---|
| Aspect ratio | **1:1 (square)** — required; the overlay geometry assumes it |
| Minimum delivery | **1600 × 1600 px** |
| Ideal delivery | 2400 × 2400 px, or vector |
| Formats | JPG/WebP for a photo · SVG for an illustration |
| Viewpoint | 90° overhead. Not a 3/4 view, not an isometric view, no perspective |
| Keep clear | the outer **7%** of the frame on every side |
| Table size | the table edge should sit at about **86% of the frame width** |

## The composition contract

There are **five positions** on the table, evenly spaced **72° apart**. They are the
five stages, and the interactive hot-spots land on them. In percentage coordinates
(0,0 = top-left, 50,50 = centre):

| Stage | x | y | Where it falls |
|---|---|---|---|
| Entry Event | 70.3 | 22.1 | upper right |
| Generate Questions | 82.8 | 60.7 | right, below centre |
| Investigate | 50.0 | 84.5 | bottom centre |
| Apply & Test | 17.2 | 60.7 | left, below centre |
| New Questions Emerge | 29.7 | 22.1 | upper left |

These five sit on a circle of radius **34.5% of the frame** around the centre. Note
there is deliberately **no position at 12 o'clock** — the gap at the top keeps the
group from reading as a chart.

A person, a placemat, or a clear workspace should be centred near each of those five
points. A single sheet or card with writing on it should sit at the centre (50, 50);
the "Big Question" is typeset onto that card by the overlay, so the artwork should
leave that area light and uncluttered rather than drawing anything there.

### Must not include

- Any **legible text** in the artwork. All wording is typeset live so it stays
  translatable and editable; baked-in text would double up or conflict.
- Five **equal cells, wedges or boxes**. The moment the table is divided into five
  even sectors it reads as a chart, not a table — that is the exact failure this
  brief exists to avoid.
- Brand logos, watermarks, or identifiable real people without a signed release.
- A busy background outside the table. Crop tight; the page supplies the ground.

## Two ways to get it

**A photograph** is the strongest option and the cheapest to get right — one person,
one camera, a stepladder, and a round table. Natural overhead light, no harsh flash.
Shoot wider than the square and crop to the five positions above. A phone on a boom
arm over the table works fine at 2400 px.

**An illustration** works if you want it to sit inside the existing cream-and-ink
identity. Brief the illustrator on the table above, and give them the app's own
palette so the image and the interface are the same world:

```
cream #f6f1e5 · cream-deep #ece3cd · ink #23242b · ink-soft #5b5b64
teal #23908b · teal-deep #166b67 · plum #5d2a3c · maroon #6b2737
orange #e58a3c · orange-deep #9d4e0f · moss #4f9d5d · blush #f3d9c4
```

Type (if the illustration needs any at all — it shouldn't): **Fraunces** for display,
**Inter** for everything else. Both already ship with the app.

> Do not commission a *hand-drawn-in-SVG* version of this. Two attempts at drawing
> overhead figures directly as SVG shapes both read as blobs at the size five
> positions allow, and no amount of polishing fixed it. Either a real photograph or
> a real illustration by a person.

## Dropping it in

1. Put the file at `app/public/story/` (or any served folder) — e.g.
   `app/public/hero/table.jpg`.
2. Open the page component and set the five anchor pairs to match what was delivered.
   They are percentage coordinates in one array, and they will need nudging to the
   actual positions in the image:

   ```ts
   const ANCHORS = [
     { id: "entry",      name: "Entry Event",          x: 70.3, y: 22.1 },
     { id: "questions",  name: "Generate Questions",   x: 82.8, y: 60.7 },
     { id: "investigate",name: "Investigate",          x: 50.0, y: 84.5 },
     { id: "apply",      name: "Apply & Test",         x: 17.2, y: 60.7 },
     { id: "new",        name: "New Questions Emerge", x: 29.7, y: 22.1 },
   ];
   ```

3. The overlay draws the cycle ring, the stage labels, the hover/selected states and
   the tools panel — none of that changes with the image, except those five pairs.

## Working prototype

The interactive layer is already built and can be seen and clicked against a
placeholder at:

```
.superpowers/brainstorm/6975-1793247933/content/overlay-prototype.html
```

Toggle **Hide guides** to see the clean state your colleagues would get, then click
any of the five zones. Arrow keys walk the cycle.
