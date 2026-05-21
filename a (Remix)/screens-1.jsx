/* EduPulse — Screens: Login + Admin Dashboard */

const adminNav = [
  { section: 'Asosiy' },
  { icon: 'home', label: 'Dashboard' },
  { icon: 'chart', label: 'Analitika' },
  { section: "O'quv jarayoni" },
  { icon: 'users', label: "O'quvchilar", badge: '247' },
  { icon: 'teacher', label: "O'qituvchilar", badge: '14' },
  { icon: 'group', label: 'Guruhlar', badge: '32' },
  { icon: 'calendar', label: 'Jadval' },
  { section: 'Tizimlar' },
  { icon: 'coin', label: 'Coin tizimi' },
  { icon: 'check', label: 'Davomat' },
  { icon: 'book', label: 'Vazifalar' },
  { icon: 'trophy', label: 'Gamification' },
  { icon: 'shop', label: "Do'kon" },
  { section: 'Boshqaruv' },
  { icon: 'download', label: 'Hisobotlar' },
  { icon: 'coin', label: "To'lovlar", badge: '!' },
  { icon: 'settings', label: 'Sozlamalar' },
];

/* ═════════════════ LOGIN ═════════════════ */
const ScreenLogin = () => (
  <div className="ep" style={{
    width: '100%', height: '100%', background: C.surface,
    display: 'grid', gridTemplateColumns: '1.05fr 1fr',
  }}>
    {/* Left: brand panel */}
    <div style={{
      position: 'relative', overflow: 'hidden',
      background: `linear-gradient(150deg, ${C.primaryInk} 0%, #0a4a3b 55%, #0d6e54 100%)`,
      padding: '56px 64px',
      display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    }}>
      {/* decorative pulse rings */}
      <div style={{
        position: 'absolute', right: -180, top: -100, width: 520, height: 520,
        borderRadius: '50%', border: '1px solid rgba(154,240,196,0.18)',
      }} />
      <div style={{
        position: 'absolute', right: -120, top: -40, width: 400, height: 400,
        borderRadius: '50%', border: '1px solid rgba(154,240,196,0.14)',
      }} />
      <div style={{
        position: 'absolute', right: -60, top: 20, width: 280, height: 280,
        borderRadius: '50%', border: '1px solid rgba(154,240,196,0.1)',
      }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <Logo size={36} inverted />
      </div>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 480 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '6px 12px', borderRadius: 999,
          background: 'rgba(154,240,196,0.12)', color: '#9af0c4',
          fontSize: 12, fontWeight: 500, marginBottom: 24,
          border: '1px solid rgba(154,240,196,0.2)',
        }}>
          <span style={{ width: 6, height: 6, background: '#9af0c4', borderRadius: '50%' }} />
          247 ta markaz · 18,420 ta o'quvchi
        </div>
        <h1 style={{
          margin: 0, color: '#fff', fontSize: 44, fontWeight: 600,
          letterSpacing: '-0.03em', lineHeight: 1.08,
        }}>
          O'quv markazingiz<br />uchun zamonaviy yurak.
        </h1>
        <p style={{
          marginTop: 18, marginBottom: 36,
          color: 'rgba(255,255,255,0.7)', fontSize: 15.5, lineHeight: 1.55, maxWidth: 440,
        }}>
          Coin, gamification va real-time progress — o'quvchilarni rag'batlantirish va
          ota-onalarni bog'lash uchun bitta yaxlit platforma.
        </p>

        {/* Stats cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {[
            { v: '98.2%', l: "O'rtacha davomat" },
            { v: '×3.4', l: 'Motivatsiya o\'sishi' },
            { v: '<2s', l: "Yuklash vaqti" },
          ].map((s, i) => (
            <div key={i} style={{
              padding: '14px 16px',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12, backdropFilter: 'blur(8px)',
            }}>
              <div style={{ fontSize: 24, fontWeight: 600, color: '#fff', fontFamily: 'var(--font-mono)', letterSpacing: '-0.02em' }}>{s.v}</div>
              <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.55)', marginTop: 4 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: 'relative', zIndex: 1, fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
        © 2025 EduPulse · Toshkent · O'zbekiston
      </div>
    </div>

    {/* Right: form */}
    <div style={{
      padding: '56px 80px', display: 'flex', flexDirection: 'column', justifyContent: 'center',
    }}>
      <div style={{ maxWidth: 380, width: '100%' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '4px 10px', background: C.primarySoft, color: C.primary,
          borderRadius: 999, fontSize: 11.5, fontWeight: 600, marginBottom: 20,
        }}>
          <Icon name="lock" size={11} stroke={2.2} />
          Xavfsiz kirish · 2FA
        </div>
        <h2 style={{ margin: 0, fontSize: 30, fontWeight: 600, letterSpacing: '-0.025em' }}>
          Hisobingizga kiring
        </h2>
        <p style={{ margin: '8px 0 32px', color: C.text3, fontSize: 14 }}>
          Email yoki Telegram orqali — sizga qulay usul bilan.
        </p>

        {/* Tab segment */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
          background: C.surface2, border: `1px solid ${C.border}`,
          padding: 3, borderRadius: 10, marginBottom: 22,
        }}>
          {['Email', 'Telefon', 'Telegram'].map((t, i) => (
            <button key={t} style={{
              padding: '8px 10px', fontSize: 13, fontWeight: 500,
              background: i === 0 ? C.surface : 'transparent',
              color: i === 0 ? C.text : C.text3,
              border: 'none', borderRadius: 8,
              boxShadow: i === 0 ? 'var(--shadow-xs)' : 'none',
              cursor: 'pointer', fontFamily: 'inherit',
            }}>{t}</button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, color: C.text2, marginBottom: 6 }}>Email manzil</label>
            <input defaultValue="aziza@golden-edu.uz" style={{
              width: '100%', height: 42, padding: '0 14px',
              border: `1px solid ${C.borderStrong}`, borderRadius: 10,
              fontSize: 14, fontFamily: 'inherit', outline: 'none',
              background: C.surface, color: C.text,
            }} />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ fontSize: 12.5, fontWeight: 500, color: C.text2 }}>Parol</label>
              <a style={{ fontSize: 12, color: C.primary, fontWeight: 500 }}>Unutdingizmi?</a>
            </div>
            <input type="password" defaultValue="•••••••••" style={{
              width: '100%', height: 42, padding: '0 14px',
              border: `1px solid ${C.borderStrong}`, borderRadius: 10,
              fontSize: 14, fontFamily: 'inherit', outline: 'none',
              background: C.surface, color: C.text, letterSpacing: '0.2em',
            }} />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: C.text2, cursor: 'pointer' }}>
            <span style={{
              width: 16, height: 16, borderRadius: 4, background: C.primary,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}><Icon name="check" size={11} color="#fff" stroke={3} /></span>
            30 kun davomida kirib turish
          </label>

          <Button size="lg" full iconRight="arrowRight" style={{ marginTop: 4 }}>Kirish</Button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '6px 0' }}>
            <div style={{ flex: 1, height: 1, background: C.border }} />
            <span style={{ fontSize: 12, color: C.text3 }}>yoki</span>
            <div style={{ flex: 1, height: 1, background: C.border }} />
          </div>

          <Button variant="secondary" size="lg" full style={{ justifyContent: 'flex-start', paddingLeft: 16 }}>
            <span style={{
              width: 22, height: 22, borderRadius: 6, background: '#29A9EB',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#fff"><path d="M9.8 17.2l-.4 4.4c.6 0 .9-.3 1.2-.6l2.9-2.8 6 4.4c1.1.6 1.9.3 2.2-1l4-18.6c.4-1.7-.6-2.4-1.7-2l-23.1 8.9C-.7 10.4-.7 11.4.6 11.9l5.9 1.8L20.2 5c.6-.4 1.2-.2.7.2"/></svg>
            </span>
            <span style={{ flex: 1, textAlign: 'left' }}>Telegram orqali kirish</span>
            <Icon name="arrowRight" size={14} color={C.text3} />
          </Button>
        </div>

        <p style={{ marginTop: 28, fontSize: 13, color: C.text3, textAlign: 'center' }}>
          Markaz uchun yangimi? <a style={{ color: C.primary, fontWeight: 500 }}>Sinov uchun ariza qoldiring</a>
        </p>
      </div>
    </div>
  </div>
);

/* ═════════════════ ADMIN DASHBOARD ═════════════════ */
const ScreenAdmin = () => {
  const coinData = [120, 145, 132, 168, 195, 210, 188, 224, 256, 240, 278, 312, 298, 340, 365, 388, 372, 410, 425, 460, 488, 502, 530, 558, 542, 588, 612, 645, 678, 720];
  const coinLabels = Array.from({ length: 30 }, (_, i) => `${i + 1}`);

  return (
    <div className="ep" style={{ width: '100%', height: '100%', background: C.bg, display: 'flex' }}>
      <Sidebar items={adminNav} active="Dashboard" />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Topbar
          breadcrumbs={['Golden Education', 'Markaz', 'Dashboard']}
          title="Dashboard"
          subtitle="Bugun · Dushanba, 19-may"
          actions={
            <>
              <Button variant="secondary" size="md" icon="download">Eksport</Button>
              <Button variant="primary" size="md" icon="plus">Yangi o'quvchi</Button>
            </>
          }
        />

        <div style={{ flex: 1, overflow: 'auto', padding: '24px 28px' }}>
          {/* Greeting strip */}
          <div style={{
            background: `linear-gradient(135deg, ${C.primaryInk} 0%, #0a4a3b 100%)`,
            borderRadius: 16, padding: '24px 28px',
            marginBottom: 24, position: 'relative', overflow: 'hidden',
            display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 24, alignItems: 'center',
          }}>
            <div style={{ position: 'absolute', right: -80, top: -80, width: 300, height: 300, borderRadius: '50%', border: '1px solid rgba(154,240,196,0.1)' }} />
            <div style={{ position: 'absolute', right: -40, top: -40, width: 220, height: 220, borderRadius: '50%', border: '1px solid rgba(154,240,196,0.08)' }} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ fontSize: 13, color: '#9af0c4', marginBottom: 6, fontWeight: 500 }}>Xush kelibsiz, Aziza 👋</div>
              <h2 style={{ margin: 0, color: '#fff', fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
                Bugun markazingizda 14 ta dars,<br />kuting 248 ta o'quvchi keladi.
              </h2>
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button style={{
                  padding: '8px 14px', background: '#fff', color: C.primaryInk,
                  border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: 'inherit',
                }}>
                  Bugungi jadval <Icon name="arrowRight" size={13} />
                </button>
                <button style={{
                  padding: '8px 14px', background: 'rgba(255,255,255,0.1)', color: '#fff',
                  border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer',
                  fontFamily: 'inherit',
                }}>
                  Haftalik hisobot
                </button>
              </div>
            </div>
            <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { l: 'Faol challenge', v: '"May madhi" · 5 kun qoldi', i: 'trophy' },
                { l: 'Tarif rejasi', v: 'Professional · 247/500 o\'quvchi', i: 'sparkles' },
              ].map((r, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 14px', background: 'rgba(255,255,255,0.08)',
                  borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)',
                }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: 'rgba(154,240,196,0.18)', color: '#9af0c4',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}><Icon name={r.i} size={15} /></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>{r.l}</div>
                    <div style={{ fontSize: 13, color: '#fff', fontWeight: 500, marginTop: 1 }}>{r.v}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
            <StatCard label="Bugungi davomat" value="94.6" suffix="%" icon="check"
              iconColor={C.success} delta="2.4%" sparkData={[88, 91, 89, 93, 90, 94, 92, 95]} sparkColor={C.success} />
            <StatCard label="Bugun berilgan coin" value="2 458" icon="coin"
              iconColor={C.gold} delta="18%" sparkData={[180, 220, 195, 245, 280, 260, 310, 358]} sparkColor={C.gold} />
            <StatCard label="Faol o'quvchilar" value="247" suffix="/ 500" icon="users"
              iconColor={C.primary} delta="12" sparkData={[230, 232, 235, 238, 241, 243, 245, 247]} />
            <StatCard label="Tekshirilgan vazifa" value="38" icon="book"
              iconColor="#2c8aa8" delta="6" sparkData={[24, 28, 26, 32, 30, 35, 33, 38]} sparkColor="#2c8aa8" />
          </div>

          {/* Main grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 16, marginBottom: 20 }}>
            {/* Coin chart */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>Coin aylanmasi</div>
                  <div style={{ fontSize: 12.5, color: C.text3, marginTop: 2 }}>Oxirgi 30 kun · barcha guruhlar</div>
                </div>
                <div style={{
                  display: 'flex', background: C.surface2,
                  border: `1px solid ${C.border}`, padding: 2, borderRadius: 8,
                }}>
                  {['7 kun', '30 kun', '3 oy'].map((t, i) => (
                    <button key={t} style={{
                      padding: '5px 10px', fontSize: 12, fontWeight: 500,
                      background: i === 1 ? C.surface : 'transparent',
                      color: i === 1 ? C.text : C.text3,
                      border: 'none', borderRadius: 6, cursor: 'pointer',
                      boxShadow: i === 1 ? 'var(--shadow-xs)' : 'none', fontFamily: 'inherit',
                    }}>{t}</button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 8 }}>
                <span style={{ fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em', fontFamily: 'var(--font-mono)' }}>62 480</span>
                <Pill tone="success" icon="arrowUp" size="sm">+24.6%</Pill>
                <span style={{ fontSize: 12, color: C.text3 }}>vs o'tgan davr</span>
              </div>
              <LineChart data={coinData} labels={coinLabels} width={680} height={220} color={C.primary} />
              <div style={{ display: 'flex', gap: 20, marginTop: 10, paddingTop: 14, borderTop: `1px solid ${C.border}` }}>
                {[
                  { l: 'O\'qituvchidan', v: '48 240', c: C.primary },
                  { l: 'Vazifa uchun', v: '11 580', c: C.accent },
                  { l: 'Streak bonus', v: '2 660', c: C.gold },
                ].map((s, i) => (
                  <div key={i} style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: C.text3 }}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, background: s.c }} /> {s.l}
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 600, marginTop: 4, fontFamily: 'var(--font-mono)' }}>{s.v}</div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Top students */}
            <Card padding={0}>
              <div style={{ padding: '18px 20px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>Top o'quvchilar</div>
                  <div style={{ fontSize: 12.5, color: C.text3, marginTop: 2 }}>Shu oy · 247 ta o'quvchi</div>
                </div>
                <a style={{ fontSize: 12.5, color: C.primary, fontWeight: 500 }}>Hammasi →</a>
              </div>
              <div style={{ padding: '0 8px 12px' }}>
                {[
                  { rank: 1, name: 'Aziz Karimov', group: 'English C1', coins: 1842, delta: '+248', streak: 32 },
                  { rank: 2, name: 'Madina Toshkentova', group: 'Math Olymp', coins: 1620, delta: '+196', streak: 28 },
                  { rank: 3, name: 'Jasur Rahimov', group: 'IT Junior', coins: 1488, delta: '+182', streak: 24 },
                  { rank: 4, name: 'Dilnoza Karimova', group: 'English B2', coins: 1356, delta: '+164', streak: 18 },
                  { rank: 5, name: 'Sardor Yusupov', group: 'English C1', coins: 1284, delta: '+148', streak: 15 },
                ].map(s => (
                  <div key={s.rank} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 12px', borderRadius: 8,
                    background: s.rank === 1 ? 'linear-gradient(90deg, var(--gold-soft) 0%, transparent 100%)' : 'transparent',
                  }}>
                    <div style={{
                      width: 24, textAlign: 'center', fontSize: 13, fontWeight: 600,
                      color: s.rank <= 3 ? (s.rank === 1 ? C.gold : s.rank === 2 ? '#7d8a99' : '#b87333') : C.text3,
                      fontFamily: 'var(--font-mono)',
                    }}>#{s.rank}</div>
                    <Avatar name={s.name} size={32} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</div>
                      <div style={{ fontSize: 11.5, color: C.text3 }}>{s.group} · 🔥 {s.streak}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{s.coins.toLocaleString().replace(/,/g, ' ')}</div>
                      <div style={{ fontSize: 11, color: C.success, fontFamily: 'var(--font-mono)' }}>{s.delta}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Bottom grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            {/* Group performance */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 14.5, fontWeight: 600 }}>Guruh ko'rsatkichlari</div>
                  <div style={{ fontSize: 12, color: C.text3, marginTop: 2 }}>Davomat · oylik</div>
                </div>
                <Icon name="moreH" size={16} color={C.text3} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { name: 'English C1', pct: 98, color: C.primary },
                  { name: 'Math Olymp', pct: 96, color: C.accent },
                  { name: 'IT Junior', pct: 92, color: '#2c8aa8' },
                  { name: 'English B2', pct: 88, color: C.gold },
                  { name: 'IELTS Prep', pct: 76, color: C.warn },
                ].map(g => (
                  <div key={g.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: 12.5 }}>
                      <span style={{ color: C.text2, fontWeight: 500 }}>{g.name}</span>
                      <span style={{ color: C.text, fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{g.pct}%</span>
                    </div>
                    <ProgressBar value={g.pct} color={g.color} height={6} />
                  </div>
                ))}
              </div>
            </Card>

            {/* Teacher activity */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 14.5, fontWeight: 600 }}>O'qituvchi faolligi</div>
                  <div style={{ fontSize: 12, color: C.text3, marginTop: 2 }}>Coin berish · shu hafta</div>
                </div>
                <Icon name="moreH" size={16} color={C.text3} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { name: 'Sardor Aliyev', subj: 'English', coins: 824, bars: [12, 18, 14, 20, 16, 22] },
                  { name: 'Nilufar Karimova', subj: 'Math', coins: 692, bars: [10, 14, 16, 12, 18, 14] },
                  { name: 'Bobur Rahimov', subj: 'IT', coins: 548, bars: [8, 10, 12, 14, 11, 13] },
                  { name: 'Sevinch Yusup.', subj: 'IELTS', coins: 412, bars: [6, 9, 7, 10, 12, 8] },
                ].map(t => (
                  <div key={t.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={t.name} size={28} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name}</div>
                      <div style={{ fontSize: 11, color: C.text3 }}>{t.subj}</div>
                    </div>
                    <MiniBars data={t.bars} width={72} height={28} color={C.primary} />
                    <div style={{ width: 50, textAlign: 'right', fontSize: 12.5, fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{t.coins}</div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Alerts */}
            <Card style={{ background: 'linear-gradient(180deg, #fffaef 0%, var(--surface) 100%)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 14.5, fontWeight: 600 }}>E'tibor talab qiladi</div>
                  <div style={{ fontSize: 12, color: C.text3, marginTop: 2 }}>4 ta ogohlantirish</div>
                </div>
                <Pill tone="warn" size="sm">4</Pill>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { i: 'x', c: C.danger, t: '3 o\'quvchi 3+ kun darsda yo\'q', s: '"English B2" guruhi · ota-onaga xabar yuborilgan' },
                  { i: 'clock', c: C.warn, t: '12 ota-ona to\'lov muddati o\'tgan', s: 'Jami: 8,400,000 so\'m · 7 kun kechikkan' },
                  { i: 'book', c: '#2c8aa8', t: '6 vazifa 3+ kundan beri tekshirilmagan', s: 'Bobur Rahimov · IT Junior guruhi' },
                  { i: 'arrowDown', c: C.text2, t: '8 o\'quvchi faolligi pasaygan', s: '7+ kun coin olmagan' },
                ].map((a, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10,
                    padding: '10px 12px', background: C.surface, borderRadius: 8,
                    border: `1px solid ${C.border}`,
                  }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 7, flexShrink: 0,
                      background: `${a.c}18`, color: a.c,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}><Icon name={a.i} size={14} /></div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1.35 }}>{a.t}</div>
                      <div style={{ fontSize: 11, color: C.text3, marginTop: 3, lineHeight: 1.4 }}>{a.s}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { ScreenLogin, ScreenAdmin, adminNav });
