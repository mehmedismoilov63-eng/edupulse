# EduPulse — Numismatic Editorial

> A design language for a learning center as a guild of master coin-makers.

**Live reference:** `/lookbook` (dev server)
**Components:** `apps/web/src/components/design/`
**Tokens:** `apps/web/src/styles/globals.css`

---

## I. Manifesto

EduPulse is not another dashboard SaaS. It is a **ledger of student journeys** —
each coin earned is a small mint strike, each level achieved is a foil-stamped
medal, each badge is a hallmark punch. We borrow visual cues from three sources:

- **Royal Mint museum** — coin presses, deboss patterns, hallmarks, foil
- **Penguin Classics / Faber & Faber** — editorial restraint, italic accents,
  Roman numeral chapters, hand-set typography
- **Field journals** — vellum paper, deckle borders, dashed dividers, marginalia

We are not maximalist. We are **dense and precise**, like a numismatic catalogue.
Most of the screen is calm; one or two elements per page sing.

---

## II. Typography

Three families, three jobs.

| Family | Role | Where |
|---|---|---|
| **Fraunces** (variable serif) | Editorial display | Headlines, hero, level labels, captions |
| **Geist** (grotesque) | UI body | Buttons, nav, body text, form labels |
| **JetBrains Mono** | Numerics | Coin balances, MRR, leaderboard ranks, dates |

### Pre-built classes

```css
.ep-headline           /* Fraunces 600, tight, opsz 96 — page heroes      */
.ep-headline-soft      /* Fraunces 500 italic, SOFT 100 — friendly voice  */
.ep-serif              /* Fraunces 400, body serif — for editorial copy   */
.ep-roman              /* Fraunces 700/800, tracking — Roman numerals     */
.ep-eyebrow            /* Geist 600 uppercase, 0.12em tracking, 11px      */
.ep-caption            /* Fraunces 400 italic 12.5px — supporting text    */
.ep-numeric            /* JetBrains Mono, tabular lining figures          */
.ep-metric             /* JetBrains Mono 600, big tabular nums            */
.ep-dropcap            /* Geist 700, 3em, floated — long-form openers     */
```

### Scale (from `<Display>`)

| Size | px range | Use |
|---|---|---|
| `hero` | 44–80 | Login, level-up, certificate, profile hero |
| `page` | 32–48 | List page titles (Students, Tasks) |
| `section` | 22–30 | Card group headers, modal titles |
| `subsection` | 18–22 | Inline section starts |

> **Rule:** One `hero` per page. Two at most. Anything more is shouting.

---

## III. Color

Two anchors + foil for ceremony.

```css
--primary       : #0d6e54   /* Forest green — actions, primary surfaces */
--primary-ink   : #052e24   /* Deepest forest — hero gradient backstop  */
--accent-bright : #22d889   /* Living green — emphasis on dark, micro   */
--vellum        : #f5efe4   /* Warm paper — certificates, ledger entries */
```

### Foil scale (gold spectrum)

```css
--foil-100  /* #fcf6e3  — aged paper highlight */
--foil-200  /* #f0e3bf  — warm vellum         */
--foil-300  /* #d5b46c  — leaf-foil mid       */
--foil-400  /* #c89018  — coin gold           */
--foil-500  /* #a37414  — burnished deep      */
--foil-600  /* #5b4019  — aged brass / oxide  */
```

> Foil tokens are **reserved for ceremony**: level medals, hallmarks,
> achievement badges, certificate borders. Do not use foil for action buttons
> or destructive states — those belong to primary/destructive.

### Status

`success` / `warning` / `destructive` / `info` are kept stable.
**Coin** alias maps to `foil-400` (gold).

---

## IV. Components

All under `@/components/design/*`. Import via barrel:

```tsx
import { Display, Numeral, FoilBadge, Vellum, Hallmark, LevelMedal, MintStamp, Chronicle, Metric } from '@/components/design';
```

### `<Display>`
Editorial headline. Pair with `eyebrow` for editorial framing.

```tsx
<Display size="hero" eyebrow="Bilim Ziyo">
  Aziz <span className="ep-headline-soft">Karimov</span>
</Display>
```

### `<Numeral value={3} />`
Roman numeral — for levels, ranks, chapters.

### `<FoilBadge>`
Two variants: `filled` (gold gradient bg) and `outline` (vellum interior + foil border). For achievements, premium states, certifications.

### `<Vellum>`
Warm paper surface with deckle border and subtle grain. Use only for **ceremony** — certificates, parent letters, official records. Has `Header`, `Body`, `Footer` subcomponents and optional `sealed` prop for the corner hallmark.

### `<Hallmark>`
Circular foil punch mark. Accepts `value` (Roman) or children. Use as avatar fallback, achievement spot, section ornament.

### `<LevelMedal>`
The flagship. Full LevelShield with foil shimmer pass + Roman numeral inside the diamond + optional `mintedDate` caption. Use when level is the page's primary subject.

### `<MintStamp value={...} />`
One-shot coin-strike animation overlay. Mount conditionally on WS events:

```tsx
useEffect(() => {
  socket.on('coin:received', (e) => setStamp(`+${e.amount}`));
}, []);
{stamp && <MintStamp value={stamp} onDone={() => setStamp(null)} />}
```

### `<Chronicle>`
Timeline component for activity feeds, audit logs, transaction history. Replaces "list of cards" with a narrative ledger feel.

```tsx
<Chronicle.Container>
  <Chronicle.Entry date="12 Apr" title="Gold level" tone="gold">
    Aziz 300 coin chegarasini bosib o'tdi.
  </Chronicle.Entry>
</Chronicle.Container>
```

### `<Metric>`
KPI display with three layers: eyebrow label, big numeric, caption + delta.

```tsx
<Metric label="Joriy balans" value={1245} unit="coin" delta={+86} caption="bugun" emphasis="foil" />
```

---

## V. Surfaces — pick the right one

| Surface | Use for | Don't use for |
|---|---|---|
| **`Card`** (shadcn) | Admin dashboards, tables, daily UI | Certificates, hero moments |
| **`<Vellum>`** | Certificates, parent letters, audit ledger | Action panels, forms |
| **`ep-hero-gradient`** | Login left pane, dashboard greeting, level-up | Anywhere with dense data |
| **`ep-vellum` raw class** | One-off surfaces needing paper feel | Default card style |

---

## VI. Motion

Restrained. We use animation for **3 specific moments**:

1. **Coin minting** (`<MintStamp>`) — 700ms cubic-bezier, one-shot per event
2. **Foil shimmer** — 4.5–8s continuous loop, never faster
3. **Stagger reveal on page load** — `tailwindcss-animate` `fade-in` + `slide-in` with 50–80ms delays

> **Never** add hover-bounce, scale-pop, or rotate effects on interactive elements outside of the above. Buttons should feel pressed (subtle `active:scale-[0.98]`), not jolted.

---

## VII. Page composition recipes

### Login / brand panel
- Left: `ep-hero-gradient` + `ep-pulse-rings` + `ep-paper-grain`
- `<Display size="hero" tone="light">` with eyebrow "Est. MMXXVI · Toshkent"
- Three trust signals as `FoilBadge variant="outline"`

### Student profile (`/me`)
- Hero card with `ep-hero-gradient`
- Large `<LevelMedal>` left, `<Display>` + `<Metric>` cluster right
- Below: `<Chronicle>` of recent activity

### Certificate / achievement reveal
- Full-page `<Vellum sealed>` centered
- `<Display size="hero" voice="soft">` for the student name
- Footer with director signature + date in `ep-numeric`

### Admin table page
- `<Display size="page">` + filter chips
- Standard `Card` table — NO foil here
- Row hover: subtle bg only, no scale

### Real-time event
- `socket.on('coin:received')` → `<MintStamp value="+15" />` overlay
- Auto-dismiss after 700ms

---

## VIII. The few rules

1. **One foil moment per page.** Two is decoration; three is a Christmas tree.
2. **Roman numerals only for levels and chapter markers.** Not for general counts.
3. **Vellum is precious.** If everything is a certificate, nothing is.
4. **Numerics use JetBrains Mono.** Never use proportional figures for coin/MRR/dates.
5. **Color is a hierarchy:** Forest green for action, foil for ceremony, vellum for paper, ink for body.

---

## IX. Adoption path

When porting existing pages:

1. Open `/lookbook` in another tab as reference
2. Find your page's archetype (admin table / hero / form / certificate)
3. Replace generic headlines with `<Display>` (one per page)
4. Wrap KPI rows with `<Metric>` instead of shadcn `StatCard` where you want foil
5. Swap `Card` → `<Vellum>` only for ceremonial blocks
6. Add `<LevelMedal>` instead of `<LevelShield>` for hero placements
7. Convert activity lists to `<Chronicle>`
8. Wire WS events through `<MintStamp>`

The existing `Button`, `Input`, `Dialog`, etc. from shadcn stay — this system **adds** an editorial top layer on top of them, it does not replace UI primitives.

---

*Fin.*
