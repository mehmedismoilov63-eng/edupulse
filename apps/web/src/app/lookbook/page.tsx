'use client';
/**
 * Design system lookbook — visual reference for the Numismatic Editorial language.
 *
 * Open at /lookbook to see all design primitives in context. Use this page when
 * porting existing screens — pull components from here, then adapt.
 *
 * Not linked from any nav. Dev/design reference only.
 */
import { useState } from 'react';
import { Award, Coins, Sparkles, Trophy, Crown } from 'lucide-react';
import {
  Display, Numeral, FoilBadge, Vellum, Hallmark,
  LevelMedal, MintStamp, Chronicle, Metric,
} from '@/components/design';

export default function LookbookPage() {
  const [stamp, setStamp] = useState<{ id: number; value: string } | null>(null);

  const stampIt = (value: string) => setStamp({ id: Date.now(), value });

  return (
    <div className="min-h-screen bg-background">
      {/* ──────────────────────────────────────────────────────────────────
           HERO — sets the tone
         ────────────────────────────────────────────────────────────────── */}
      <header className="ep-hero-gradient relative overflow-hidden border-b border-vellum-rule">
        <div className="ep-paper-grain" aria-hidden="true" />
        <div className="ep-pulse-rings" style={{ right: -200, top: -120, width: 540, height: 540 }} />
        <div className="ep-pulse-rings" style={{ right: -120, top: -40, width: 380, height: 380 }} />
        <div className="ep-pulse-rings" style={{ left: -100, bottom: -120, width: 460, height: 460 }} />

        <div className="relative z-10 mx-auto max-w-6xl px-6 py-20 sm:px-10 sm:py-28">
          <p className="ep-eyebrow mb-5 text-accent-bright">
            EduPulse · Design Language · MMXXVI
          </p>
          <Display size="hero" tone="light" voice="serious" as="h1">
            Numismatic <span className="ep-headline-soft text-accent-bright">editorial</span>.
            <br />
            One brand, struck in foil.
          </Display>
          <p className="mt-7 max-w-[640px] text-[15px] leading-relaxed text-white/75 sm:text-base">
            Har bir o'quvchi yo'li — bir munit chiqarish. Coin yig'iladi, levelga
            etiladi, badge'lar zarb qilinadi. Brand tilimiz Royal Mint, Penguin
            Classics va o'rta asr ko'rgazma katalogi orasida — bir nechta foil,
            qog'oz va Rim raqamlari bilan tanib olinadi.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <FoilBadge icon={Award}>Production-grade</FoilBadge>
            <FoilBadge variant="outline" icon={Sparkles}>Editorial</FoilBadge>
            <span className="ep-caption text-white/60">
              Geist + Fraunces + JetBrains Mono
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-20">

        {/* ── SECTION I. Typography ──────────────────────────────────────── */}
        <Section roman={1} label="Typography" title="The voice, in three weights">
          <div className="grid gap-10 lg:grid-cols-2">
            <SwatchCard caption="Hero — Fraunces 600">
              <div className="ep-headline text-[56px] leading-[0.95] text-text">
                Aziz <span className="ep-headline-soft text-foil-500" style={{ color: 'var(--foil-500-hex)' }}>Karimov</span>
              </div>
            </SwatchCard>
            <SwatchCard caption="Page — Fraunces 600">
              <Display size="page">Bugungi jadval</Display>
            </SwatchCard>
            <SwatchCard caption="Section — Fraunces 600 (tight)">
              <Display size="section" eyebrow="Markazingiz haqida">Bilim Ziyo</Display>
            </SwatchCard>
            <SwatchCard caption="Body — Geist 400 / Caption — Fraunces italic">
              <p className="ep-serif text-[15px] leading-[1.65] text-text">
                Markazingiz <em>uchun</em> zamonaviy yurak.
                <br/><span className="ep-caption">— Sahifa kichik tavsifi</span>
              </p>
            </SwatchCard>
            <SwatchCard caption="Numeric — JetBrains Mono">
              <div className="ep-metric text-[64px] text-text">
                1 245
              </div>
              <p className="ep-caption mt-1">Tabular figures · lining nums</p>
            </SwatchCard>
            <SwatchCard caption="Roman — level/rank markers">
              <div className="flex items-baseline gap-5">
                <Numeral value={1} size="xl" tone="bronze" />
                <Numeral value={2} size="xl" tone="silver" />
                <Numeral value={3} size="xl" tone="foil" />
                <Numeral value={4} size="xl" tone="ink" />
                <Numeral value={5} size="xl" tone="foil" />
              </div>
            </SwatchCard>
          </div>
        </Section>

        {/* ── SECTION II. Color & Foil ──────────────────────────────────── */}
        <Section roman={2} label="Palette" title="Forest, ink, and aged foil">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Swatch hex="#0d6e54" name="primary" sub="Forest green" />
            <Swatch hex="#052e24" name="primary-ink" sub="Deepest forest" />
            <Swatch hex="#22d889" name="accent-bright" sub="Living accent" />
            <Swatch hex="#02160f" name="ink-900" sub="Black-forest" />
            <Swatch hex="#f5efe4" name="vellum" sub="Cream paper" textDark />
            <Swatch hex="#d7cdb6" name="vellum-rule" sub="Deckle edge" textDark />
            <Swatch hex="#fcf6e3" name="foil-100" sub="Highlight" textDark />
            <Swatch hex="#f0e3bf" name="foil-200" sub="Vellum warm" textDark />
            <Swatch hex="#d5b46c" name="foil-300" sub="Leaf foil mid" />
            <Swatch hex="#c89018" name="foil-400" sub="Coin gold" />
            <Swatch hex="#a37414" name="foil-500" sub="Burnished gold" />
            <Swatch hex="#5b4019" name="foil-600" sub="Aged brass" />
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface p-8">
              <p className="ep-eyebrow mb-4 text-text-3">Foil text effect</p>
              <p className="ep-foil ep-headline text-[48px] leading-tight">
                Bronze · Silver · Gold
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-8">
              <p className="ep-eyebrow mb-4 text-text-3">Foil surface</p>
              <div className="flex flex-wrap gap-3">
                <FoilBadge icon={Crown}>Imtiyozli</FoilBadge>
                <FoilBadge>Sertifikat</FoilBadge>
                <FoilBadge icon={Trophy}>Reyting g'olibi</FoilBadge>
                <FoilBadge variant="outline">Tasdiqlangan</FoilBadge>
                <FoilBadge variant="outline" icon={Award}>Diplom</FoilBadge>
              </div>
            </div>
          </div>
        </Section>

        {/* ── SECTION III. Vellum surface ───────────────────────────────── */}
        <Section roman={3} label="Surface" title="Vellum — for ceremony">
          <div className="grid gap-6 lg:grid-cols-2">
            <Vellum sealed>
              <Vellum.Header>Tasdiqnoma · MMXXVI</Vellum.Header>
              <Vellum.Body>
                <p>
                  <span className="ep-dropcap" style={{ color: 'var(--foil-500-hex)' }}>U</span>shbu hujjat shuni
                  tasdiqlaydiki, <em>Aziz Karimov</em> Bilim Ziyo o'quv markazida
                  IELTS A1 darajasini muvaffaqiyatli yakunladi.
                </p>
                <p className="mt-3">
                  Tomonidan zarb etilgan: <strong>1 245 coin</strong>. Joriy daraja:{' '}
                  <FoilBadge variant="outline">Gold · III</FoilBadge>.
                </p>
              </Vellum.Body>
              <Vellum.Footer>
                <span>Aziza Karimova, direktor</span>
                <span className="ep-numeric">12 Apr 2026</span>
              </Vellum.Footer>
            </Vellum>

            <Vellum>
              <Vellum.Header>Faqat eslatma</Vellum.Header>
              <Vellum.Body>
                <p>
                  Vellum surface ofitsial momentlar uchun — sertifikat, parent letter,
                  audit ledger. Dashboard'larda <em>ishlatilmaydi</em>. Card komponent
                  rasmiy bo'lmagan UI uchun mos.
                </p>
              </Vellum.Body>
            </Vellum>
          </div>
        </Section>

        {/* ── SECTION IV. Level medals ──────────────────────────────────── */}
        <Section roman={4} label="Coin path" title="Five levels, one journey">
          <div className="flex flex-wrap items-end justify-center gap-10 rounded-2xl border border-border bg-surface-2/50 p-10">
            <LevelMedal level={1} size={120} mintedDate="0+ coin" />
            <LevelMedal level={2} size={140} mintedDate="100+ coin" />
            <LevelMedal level={3} size={170} mintedDate="300+ coin" />
            <LevelMedal level={4} size={140} mintedDate="600+ coin" />
            <LevelMedal level={5} size={120} mintedDate="1200+ coin" />
          </div>
          <p className="ep-caption mt-4 text-center">
            Har medal — bir foil shimmer pass har 4.5 sekundda. Rim raqami markazda.
          </p>
        </Section>

        {/* ── SECTION V. Metrics ────────────────────────────────────────── */}
        <Section roman={5} label="Data" title="Numbers, kept editorial">
          <div className="grid gap-6 rounded-2xl border border-border bg-surface p-8 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Joriy balans" value={1245} unit="coin" delta={+86} caption="bugun" emphasis="foil" />
            <Metric label="Davomat" value="94" unit="%" delta={+2} caption="bu hafta" />
            <Metric label="Faol o'quvchi" value={247} delta={+12} caption="ro'yxatda" icon={Coins} />
            <Metric label="MRR" value="$8.4k" delta={-1.2} caption="bu oy" />
          </div>
        </Section>

        {/* ── SECTION VI. Hallmarks ──────────────────────────────────────── */}
        <Section roman={6} label="Emblems" title="Hallmarks — small punch marks">
          <div className="flex flex-wrap items-center gap-6 rounded-2xl border border-border bg-surface p-8">
            <Hallmark size={32}>✦</Hallmark>
            <Hallmark size={40}>EP</Hallmark>
            <Hallmark size={48} value={1} />
            <Hallmark size={56} value={3} />
            <Hallmark size={64} value={5} />
            <Hallmark size={80}>★</Hallmark>
          </div>
          <p className="ep-caption mt-3">
            Avatar fallback, achievement spot, section ornament. Inset deboss texti
            bilan zarb effekt. Rim raqamlari yoki harflar.
          </p>
        </Section>

        {/* ── SECTION VII. Chronicle ─────────────────────────────────────── */}
        <Section roman={7} label="Narrative" title="Chronicle — the activity ledger">
          <div className="rounded-2xl border border-border bg-surface p-8">
            <Chronicle.Container>
              <Chronicle.Entry
                date="12 Apr"
                title="Gold darajasiga ko'tarildi"
                tone="gold"
                icon={<Hallmark size={32} value={3} />}
              >
                Aziz 300 coin chegarasini bosib o'tdi va Gold darajasini zarb qildi.
                Sertifikat avtomat e'lon qilingan.
              </Chronicle.Entry>
              <Chronicle.Entry date="9 Apr" title="Vazifa tekshirildi — +25 coin" tone="success">
                IELTS Reading Unit 7 — Aziza Karimova tasdiqladi.
              </Chronicle.Entry>
              <Chronicle.Entry date="8 Apr" title="Davomat — keldi (kechikkan)" tone="ink">
                Boshlanish vaqtidan 12 daqiqa kechikdi. Streak uzilmadi.
              </Chronicle.Entry>
              <Chronicle.Entry date="5 Apr" title="Yangi badge — &laquo;Vijdonli&raquo;" tone="gold">
                Ketma-ket 10 vazifa o'z vaqtida bajarildi.
              </Chronicle.Entry>
            </Chronicle.Container>
          </div>
        </Section>

        {/* ── SECTION VIII. Mint Stamp animation ────────────────────────── */}
        <Section roman={8} label="Motion" title="Mint Stamp — coin minting moment">
          <div className="rounded-2xl border border-border bg-surface p-8">
            <p className="ep-serif text-[15px] leading-relaxed text-text-2">
              WebSocket event'lar uchun (coin:received, level:up, badge:earned).
              Bosing — animatsiya jonli ko'rsatiladi:
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => stampIt('+15')}
                className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Coin berildi (+15)
              </button>
              <button
                onClick={() => stampIt('III')}
                className="rounded-xl border border-foil-400/40 bg-foil-100 px-4 py-2 text-sm font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98]"
                style={{ background: 'var(--foil-100-hex)', color: 'var(--foil-600-hex)', borderColor: 'var(--foil-400-hex)' }}
              >
                Level up (III)
              </button>
              <button
                onClick={() => stampIt('✦')}
                className="rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Badge earned
              </button>
            </div>
          </div>
        </Section>

        {/* ── SECTION IX. Composition ────────────────────────────────────── */}
        <Section roman={9} label="Composition" title="Together — a student profile hero">
          <div className="ep-hero-gradient relative overflow-hidden rounded-3xl p-8 sm:p-12">
            <div className="ep-paper-grain" aria-hidden="true" />
            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[auto_1fr]">
              <LevelMedal level={3} size={200} mintedDate="Zarb: 12 Apr 2026" />
              <div>
                <p className="ep-eyebrow mb-4 text-accent-bright">
                  Bilim Ziyo · O'quvchi profili
                </p>
                <Display size="hero" tone="light" voice="serious" as="h2">
                  Aziz <span className="ep-headline-soft">Karimov</span>
                </Display>
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/75">
                  Gold darajasiga III oydan keyin etildi. Joriy seriya — 18 kun.
                  Keyingi maqsad: Platinum (600 coin).
                </p>
                <div className="mt-6 flex flex-wrap gap-6">
                  <Metric label="Balans" value={1245} unit="coin" emphasis="foil" />
                  <Metric label="Davomat" value="96" unit="%" />
                  <Metric label="Seriya" value={18} unit="kun" />
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                  <FoilBadge icon={Award}>3 ta diplom</FoilBadge>
                  <FoilBadge variant="outline" icon={Sparkles}>Top 5 reyting</FoilBadge>
                </div>
              </div>
            </div>
          </div>
        </Section>

      </main>

      {/* Footer */}
      <footer className="border-t border-vellum-rule bg-vellum/50 py-10" style={{ background: 'var(--vellum-hex)' }}>
        <div className="mx-auto max-w-6xl px-6 text-center">
          <p className="ep-eyebrow" style={{ color: 'var(--foil-500-hex)' }}>
            ✦ Fin ✦
          </p>
          <p className="ep-caption mt-2">
            Loyihaga import qilish uchun: <code className="font-mono">@/components/design</code>.
            DESIGN_SYSTEM.md ham o'qing.
          </p>
        </div>
      </footer>

      {stamp && <MintStamp key={stamp.id} value={stamp.value} onDone={() => setStamp(null)} />}
    </div>
  );
}

/* ─── Local lookbook helpers (not part of design system) ─── */

function Section({
  roman, label, title, children,
}: {
  roman: number; label: string; title: string; children: React.ReactNode;
}) {
  return (
    <section className="mb-24 last:mb-0">
      <header className="mb-8 flex items-baseline gap-5 border-b border-vellum-rule pb-4"
              style={{ borderColor: 'var(--vellum-rule-hex)' }}>
        <Numeral value={roman} size="md" tone="foil" />
        <p className="ep-eyebrow" style={{ color: 'var(--foil-500-hex)' }}>{label}</p>
        <h2 className="ep-headline text-[22px] sm:text-[26px] leading-tight text-text">
          {title}
        </h2>
      </header>
      {children}
    </section>
  );
}

function SwatchCard({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6">
      <div className="flex min-h-[80px] items-center">{children}</div>
      <p className="ep-caption" style={{ borderTop: '1px dashed var(--vellum-rule-hex)', paddingTop: 8 }}>
        {caption}
      </p>
    </div>
  );
}

function Swatch({ hex, name, sub, textDark }: { hex: string; name: string; sub: string; textDark?: boolean }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="flex h-24 items-end p-4" style={{ background: hex }}>
        <code className={`font-mono text-xs ${textDark ? 'text-text' : 'text-white/90'}`}>{hex}</code>
      </div>
      <div className="bg-surface p-3">
        <div className="font-mono text-xs font-semibold">{name}</div>
        <div className="text-[11px] text-text-3">{sub}</div>
      </div>
    </div>
  );
}
