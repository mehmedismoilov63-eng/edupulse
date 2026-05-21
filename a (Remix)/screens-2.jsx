/* EduPulse — Screens: Teacher (Coin Give + Attendance) + Student Profile */

const teacherNav = [
  { section: 'Menyu' },
  { icon: 'home', label: 'Bugun' },
  { icon: 'group', label: 'Guruhlarim', badge: '5' },
  { icon: 'calendar', label: 'Jadval' },
  { section: "Ish jarayoni" },
  { icon: 'check', label: 'Davomat' },
  { icon: 'coin', label: 'Coin berish' },
  { icon: 'book', label: 'Vazifalar', badge: '12' },
  { section: 'Kuzatuv' },
  { icon: 'chart', label: 'Statistikam' },
  { icon: 'trophy', label: 'Leaderboard' },
  { icon: 'settings', label: 'Sozlamalar' },
];

/* ═════════════════ TEACHER: COIN GIVE ═════════════════ */
const ScreenTeacherCoin = () => {
  const students = [
    { id: 1, name: "Aziz Karimov", lvl: 'Gold', streak: 32, today: 24, selected: true, online: true },
    { id: 2, name: "Madina Toshkentova", lvl: 'Gold', streak: 28, today: 18, selected: true, online: true },
    { id: 3, name: "Jasur Rahimov", lvl: 'Silver', streak: 24, today: 12, selected: false, online: false },
    { id: 4, name: "Dilnoza Karimova", lvl: 'Silver', streak: 18, today: 16, selected: true, online: true },
    { id: 5, name: "Sardor Yusupov", lvl: 'Gold', streak: 15, today: 8, selected: false, online: true },
    { id: 6, name: "Aziza Mirzayeva", lvl: 'Silver', streak: 12, today: 14, selected: true, online: false },
    { id: 7, name: "Bobur Shukurov", lvl: 'Bronze', streak: 8, today: 6, selected: false, online: true },
    { id: 8, name: "Nargiza Aliyeva", lvl: 'Silver', streak: 10, today: 10, selected: false, online: false },
    { id: 9, name: "Davron Toshmatov", lvl: 'Bronze', streak: 5, today: 4, selected: false, online: true },
    { id: 10, name: "Sevinch Yusupova", lvl: 'Bronze', streak: 3, today: 0, selected: false, online: false },
  ];
  const selectedCount = students.filter(s => s.selected).length;

  return (
    <div className="ep" style={{ width: '100%', height: '100%', background: C.bg, display: 'flex' }}>
      <Sidebar items={teacherNav} active="Coin berish" role="O'qituvchi" userName="Sardor A." centerName="Golden Education" />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar
          breadcrumbs={['Guruhlarim', 'English C1 · Dushanba 14:00', 'Coin berish']}
          title="Coin berish"
          subtitle="O'quvchilarni tanlang va izoh bilan coin bering"
          actions={
            <Button variant="secondary" size="md" icon="clock">Tarix</Button>
          }
        />

        <div style={{ flex: 1, overflow: 'hidden', padding: '20px 28px', display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20 }}>
          {/* Left: students */}
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {/* Class info bar */}
            <div style={{
              background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12,
              padding: '14px 18px', marginBottom: 14,
              display: 'flex', alignItems: 'center', gap: 16,
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 10, background: C.primaryTint,
                color: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18, fontWeight: 700,
              }}>C1</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>English C1 · Advanced</div>
                <div style={{ fontSize: 12, color: C.text3, marginTop: 2 }}>
                  18 ta o'quvchi · 4-xona · Dushanba/Chorshanba/Juma 14:00–15:30
                </div>
              </div>
              <Pill tone="success" icon="check" size="md">Davomat: 14/18</Pill>
              <Pill tone="primary" icon="coin" size="md">Bugun: 248 coin</Pill>
            </div>

            {/* Filters & select all */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: C.text2, fontWeight: 500, cursor: 'pointer' }}>
                <span style={{
                  width: 18, height: 18, borderRadius: 5, background: C.primary,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                }}><Icon name="minus" size={11} color="#fff" stroke={3} /></span>
                {selectedCount} ta tanlangan
              </label>
              <div style={{ flex: 1 }} />
              <div style={{
                display: 'flex', background: C.surface2, padding: 3, borderRadius: 8,
                border: `1px solid ${C.border}`,
              }}>
                {['Hammasi', 'Bugun keldi', 'Faol'].map((t, i) => (
                  <button key={t} style={{
                    padding: '5px 11px', fontSize: 12.5, fontWeight: 500,
                    background: i === 1 ? C.surface : 'transparent',
                    color: i === 1 ? C.text : C.text3,
                    border: 'none', borderRadius: 6, cursor: 'pointer',
                    boxShadow: i === 1 ? 'var(--shadow-xs)' : 'none', fontFamily: 'inherit',
                  }}>{t}</button>
                ))}
              </div>
            </div>

            {/* Student grid */}
            <div style={{
              flex: 1, overflow: 'auto',
              display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10,
              alignContent: 'start',
            }}>
              {students.map(s => {
                const lvl = LEVELS.find(l => l.name === s.lvl);
                return (
                  <div key={s.id} style={{
                    background: s.selected ? C.primaryTint : C.surface,
                    border: `1.5px solid ${s.selected ? C.primary : C.border}`,
                    borderRadius: 12, padding: '12px 14px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 11,
                    position: 'relative',
                  }}>
                    <div style={{ position: 'relative' }}>
                      <Avatar name={s.name} size={38} />
                      {s.online && (
                        <span style={{
                          position: 'absolute', bottom: -1, right: -1, width: 10, height: 10,
                          background: C.success, borderRadius: '50%', border: '2px solid #fff',
                        }} />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: 13, fontWeight: 600,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>{s.name}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                        <LevelBadge level={lvl} size="sm" />
                        <span style={{ fontSize: 11, color: C.text3, fontFamily: 'var(--font-mono)' }}>🔥{s.streak}</span>
                      </div>
                    </div>
                    {s.selected && (
                      <div style={{
                        position: 'absolute', top: 10, right: 10,
                        width: 18, height: 18, borderRadius: 5, background: C.primary,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}><Icon name="check" size={11} color="#fff" stroke={3.5} /></div>
                    )}
                    {s.today > 0 && (
                      <div style={{
                        position: 'absolute', bottom: 8, right: 12,
                        fontSize: 10.5, color: C.text3, fontFamily: 'var(--font-mono)',
                      }}>+{s.today}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: give panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
            <Card padding={20} style={{
              background: `linear-gradient(160deg, ${C.primaryInk} 0%, #0d6e54 100%)`,
              color: '#fff', borderColor: 'transparent', position: 'relative', overflow: 'hidden',
            }}>
              <div style={{ position: 'absolute', right: -40, top: -40, width: 180, height: 180, borderRadius: '50%', border: '1px solid rgba(154,240,196,0.15)' }} />
              <div style={{ fontSize: 12.5, color: '#9af0c4', fontWeight: 500, marginBottom: 6 }}>4 ta o'quvchiga beriladi</div>
              <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)' }}>
                Aziz, Madina, Dilnoza, Aziza
              </div>
            </Card>

            {/* Amount */}
            <Card padding={20}>
              <label style={{ fontSize: 12, color: C.text3, fontWeight: 500, display: 'block', marginBottom: 8 }}>
                Coin miqdori (har biriga)
              </label>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12,
                background: C.surface2, border: `1px solid ${C.borderStrong}`,
                borderRadius: 12, padding: '12px 16px',
              }}>
                <CoinAmount value="" size={20} />
                <input defaultValue="15" style={{
                  flex: 1, border: 'none', background: 'transparent', outline: 'none',
                  fontSize: 28, fontWeight: 600, fontFamily: 'var(--font-mono)',
                  color: C.text, letterSpacing: '-0.02em',
                }} />
                <span style={{ fontSize: 12, color: C.text3 }}>max 100</span>
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                {[5, 10, 15, 20, 50].map(n => (
                  <button key={n} style={{
                    flex: 1, padding: '6px 0', fontSize: 12.5, fontWeight: 500,
                    background: n === 15 ? C.primary : C.surface2,
                    color: n === 15 ? '#fff' : C.text2,
                    border: `1px solid ${n === 15 ? C.primary : C.border}`,
                    borderRadius: 7, cursor: 'pointer', fontFamily: 'inherit',
                  }}>+{n}</button>
                ))}
              </div>
            </Card>

            <Card padding={20}>
              <label style={{ fontSize: 12, color: C.text3, fontWeight: 500, display: 'block', marginBottom: 8 }}>
                Izoh (tavsiya etiladi)
              </label>
              <textarea
                defaultValue="Bugungi darsda Present Perfect mavzusiga juda yaxshi javob berdilar."
                style={{
                  width: '100%', minHeight: 70, padding: '10px 14px',
                  border: `1px solid ${C.borderStrong}`, borderRadius: 10,
                  fontSize: 13, fontFamily: 'inherit', outline: 'none',
                  background: C.surface, color: C.text, resize: 'none', lineHeight: 1.5,
                }}
              />
              <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
                {['Faol ishtirok', 'To\'g\'ri javob', 'Yordam berdi', 'Vazifa bajardi'].map(t => (
                  <span key={t} style={{
                    fontSize: 11.5, padding: '4px 10px', background: C.primaryTint, color: C.primary,
                    borderRadius: 999, fontWeight: 500, cursor: 'pointer', border: `1px solid ${C.primarySoft}`,
                  }}>+ {t}</span>
                ))}
              </div>
            </Card>

            {/* Submit summary */}
            <div style={{
              padding: 16, background: C.surface, border: `1px solid ${C.border}`,
              borderRadius: 12, marginTop: 'auto',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: C.text2, marginBottom: 4 }}>
                <span>4 × 15 coin</span>
                <span className="mono">60 coin</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: C.text2, marginBottom: 10 }}>
                <span>Bugungi limitdan</span>
                <span className="mono">248 / 500</span>
              </div>
              <Button variant="primary" size="lg" full icon="coin">Coin berish · 60</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═════════════════ TEACHER: QR ATTENDANCE ═════════════════ */
const ScreenTeacherQR = () => {
  // Generate stylized QR pattern (deterministic noise)
  const qrSize = 23;
  const qrCells = [];
  const seeded = (i) => {
    const s = Math.sin(i * 9.7) * 10000;
    return s - Math.floor(s);
  };
  for (let y = 0; y < qrSize; y++) {
    for (let x = 0; x < qrSize; x++) {
      // Corner markers
      const inCorner = (cx, cy) =>
        x >= cx && x < cx + 7 && y >= cy && y < cy + 7;
      if (inCorner(0, 0) || inCorner(qrSize - 7, 0) || inCorner(0, qrSize - 7)) {
        const cx = inCorner(0, 0) ? 0 : (inCorner(qrSize - 7, 0) ? qrSize - 7 : 0);
        const cy = inCorner(0, 0) || inCorner(qrSize - 7, 0) ? 0 : qrSize - 7;
        const lx = x - cx, ly = y - cy;
        const outer = lx === 0 || lx === 6 || ly === 0 || ly === 6;
        const inner = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4;
        qrCells.push({ x, y, on: outer || inner });
      } else {
        qrCells.push({ x, y, on: seeded(y * qrSize + x) > 0.5 });
      }
    }
  }

  const studentList = [
    { name: 'Aziz Karimov', status: 'present', time: '14:02' },
    { name: 'Madina Toshkentova', status: 'present', time: '13:58' },
    { name: 'Jasur Rahimov', status: 'late', time: '14:18' },
    { name: 'Dilnoza Karimova', status: 'present', time: '14:01' },
    { name: 'Sardor Yusupov', status: 'present', time: '13:55' },
    { name: 'Aziza Mirzayeva', status: 'absent', time: '—' },
    { name: 'Bobur Shukurov', status: 'present', time: '14:04' },
    { name: 'Nargiza Aliyeva', status: 'absent', time: '—' },
  ];

  return (
    <div className="ep" style={{ width: '100%', height: '100%', background: C.bg, display: 'flex' }}>
      <Sidebar items={teacherNav} active="Davomat" role="O'qituvchi" userName="Sardor A." centerName="Golden Education" />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar
          breadcrumbs={['Davomat', 'English C1 · Dushanba 14:00']}
          title="QR-code davomat"
          subtitle="O'quvchilar QR-codni telefondan skanerlaydi"
          actions={
            <>
              <Button variant="secondary" size="md" icon="edit">Qo'lda belgilash</Button>
              <Button variant="primary" size="md" icon="check">Yakunlash</Button>
            </>
          }
        />

        <div style={{ flex: 1, overflow: 'hidden', padding: '24px 28px', display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 24 }}>
          {/* Left: QR */}
          <Card padding={32} style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>English C1 · Dushanba</div>
                <div style={{ fontSize: 13, color: C.text3, marginTop: 4 }}>14:00–15:30 · 4-xona</div>
              </div>
              <Pill tone="success" size="lg">
                <span style={{ width: 8, height: 8, background: C.success, borderRadius: '50%' }} />
                Faol · 11:24 qoldi
              </Pill>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              {/* QR with brand */}
              <div style={{
                width: 320, height: 320, padding: 20, background: '#fff',
                border: `1.5px solid ${C.border}`, borderRadius: 24,
                position: 'relative',
                boxShadow: '0 24px 48px rgba(13,110,84,0.08)',
              }}>
                <svg width={280} height={280} viewBox={`0 0 ${qrSize} ${qrSize}`}>
                  {qrCells.filter(c => c.on).map((c, i) => (
                    <rect key={i} x={c.x + 0.05} y={c.y + 0.05} width={0.9} height={0.9} rx={0.15} fill={C.primaryInk} />
                  ))}
                </svg>
                {/* Center logo */}
                <div style={{
                  position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                  width: 48, height: 48, borderRadius: 12, background: C.primary,
                  border: '4px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12h4l2.5-7 5 14L17 12h4" />
                  </svg>
                </div>
              </div>

              <div style={{ marginTop: 22, textAlign: 'center' }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Telefon kamerasini QR-codga to'g'rilang</div>
                <div style={{ fontSize: 12.5, color: C.text3, marginTop: 6, maxWidth: 360, lineHeight: 1.5 }}>
                  Skaner avtomatik ishlaydi. Geolocation va vaqt darvozasi tekshiriladi.
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
                <Pill tone="outline" icon="globe" size="md">Markaz hududidan</Pill>
                <Pill tone="outline" icon="clock" size="md">±15 daqiqa</Pill>
                <Pill tone="outline" icon="bolt" size="md">Bir martalik</Pill>
              </div>
            </div>
          </Card>

          {/* Right: live list */}
          <Card padding={0} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '20px 22px', borderBottom: `1px solid ${C.border}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Skanerlash holati</div>
                <div style={{ fontSize: 12.5, color: C.text3 }}>
                  <span style={{ color: C.success, fontFamily: 'var(--font-mono)' }}>●</span> Jonli
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                {[
                  { l: 'Keldi', v: 14, c: C.success, i: 'check' },
                  { l: 'Kech', v: 1, c: C.warn, i: 'clock' },
                  { l: 'Kelmadi', v: 3, c: C.danger, i: 'x' },
                ].map(s => (
                  <div key={s.l} style={{
                    padding: 12, background: `${s.c}10`, borderRadius: 10,
                    border: `1px solid ${s.c}25`,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: s.c, fontWeight: 500 }}>
                      <Icon name={s.i} size={12} /> {s.l}
                    </div>
                    <div style={{
                      fontSize: 24, fontWeight: 600, marginTop: 4, color: C.text,
                      fontFamily: 'var(--font-mono)', letterSpacing: '-0.02em',
                    }}>{s.v}</div>
                  </div>
                ))}
              </div>
              <ProgressBar value={14} max={18} color={C.success} style={{ marginTop: 14 }} />
              <div style={{ fontSize: 12, color: C.text3, marginTop: 8 }}>
                14 / 18 o'quvchi belgilangan · 77.8%
              </div>
            </div>

            <div style={{ flex: 1, overflow: 'auto', padding: '8px' }}>
              {studentList.map((s, i) => {
                const tone = s.status === 'present' ? { c: C.success, bg: 'var(--success-soft)', l: 'Keldi', icon: 'check' } :
                  s.status === 'late' ? { c: C.warn, bg: 'var(--warn-soft)', l: 'Kech', icon: 'clock' } :
                  { c: C.danger, bg: 'var(--danger-soft)', l: 'Kelmadi', icon: 'x' };
                return (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 14px', borderRadius: 8,
                    background: i === 0 ? C.primaryTint : 'transparent',
                    border: i === 0 ? `1px solid ${C.primarySoft}` : '1px solid transparent',
                    animation: i === 0 ? 'pulse 2s ease-in-out infinite' : 'none',
                  }}>
                    <Avatar name={s.name} size={32} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</div>
                      <div style={{ fontSize: 11.5, color: C.text3, fontFamily: 'var(--font-mono)' }}>{s.time}</div>
                    </div>
                    <Pill tone={s.status === 'present' ? 'success' : s.status === 'late' ? 'warn' : 'danger'} size="sm" icon={tone.icon}>{tone.l}</Pill>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

/* ═════════════════ STUDENT PROFILE ═════════════════ */
const studentNav = [
  { section: 'Menyu' },
  { icon: 'home', label: 'Mening profilim' },
  { icon: 'coin', label: 'Coin tarixi' },
  { icon: 'check', label: 'Davomatim' },
  { icon: 'book', label: 'Vazifalarim', badge: '3' },
  { section: 'Gamification' },
  { icon: 'trophy', label: 'Leaderboard' },
  { icon: 'star', label: 'Badge\'larim' },
  { icon: 'target', label: 'Challenge', badge: '2' },
  { section: "Bonus" },
  { icon: 'shop', label: "Do'kon" },
  { icon: 'gift', label: 'Portfoliom' },
];

const ScreenStudent = () => {
  const total = 1842;
  const balance = 524;
  const cur = levelFor(total);
  const next = nextLevel(total);
  const lvlMin = cur.min;
  const lvlMax = next ? next.min : total;
  const lvlPct = ((total - lvlMin) / (lvlMax - lvlMin)) * 100;

  const allBadges = [
    { name: 'Birinchi coin', icon: '🪙', earned: true },
    { name: 'Yig\'uvchi', icon: '💰', earned: true },
    { name: 'Boyvachcha', icon: '🤑', earned: true },
    { name: 'Mingboshi', icon: '👑', earned: true },
    { name: 'Ishchan', icon: '🔥', earned: true },
    { name: 'Barqaror', icon: '⭐', earned: true },
    { name: 'Temir iroda', icon: '💪', earned: false },
    { name: 'Ideal o\'quvchi', icon: '🎯', earned: true },
    { name: 'Harakat boshlagich', icon: '📝', earned: true },
    { name: 'Vijdonli', icon: '✅', earned: true },
    { name: 'Vazifa ustasi', icon: '🏅', earned: false },
    { name: 'Yangi yulduz', icon: '🌟', earned: true },
    { name: 'Oy yulduzi', icon: '🌙', earned: false },
    { name: 'Markaz faxri', icon: '🏆', earned: false },
  ];

  const coinHistory = [120, 145, 132, 168, 195, 178, 210, 188, 224, 256, 240, 278, 312];

  return (
    <div className="ep" style={{ width: '100%', height: '100%', background: C.bg, display: 'flex' }}>
      <Sidebar items={studentNav} active="Mening profilim" role="O'quvchi · 14 yosh" userName="Aziz Karimov" centerName="Golden Education" />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar
          title="Mening profilim"
          subtitle="Aziz Karimov · English C1 · 12-may dan beri"
          actions={
            <>
              <Button variant="secondary" size="md" icon="download">Portfolio PDF</Button>
              <Button variant="primary" size="md" icon="shop">Do'konga</Button>
            </>
          }
        />

        <div style={{ flex: 1, overflow: 'auto', padding: '24px 28px' }}>
          {/* Hero */}
          <div style={{
            background: `linear-gradient(135deg, ${C.primaryInk} 0%, #0a4a3b 60%, #0d6e54 100%)`,
            borderRadius: 18, padding: 28, marginBottom: 20,
            position: 'relative', overflow: 'hidden', color: '#fff',
          }}>
            <div style={{ position: 'absolute', right: -60, top: -100, width: 360, height: 360, borderRadius: '50%', border: '1px solid rgba(154,240,196,0.12)' }} />
            <div style={{ position: 'absolute', right: 80, bottom: -120, width: 240, height: 240, borderRadius: '50%', background: 'radial-gradient(circle, rgba(154,240,196,0.18) 0%, transparent 70%)' }} />

            <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', gap: 28, alignItems: 'center' }}>
              {/* Identity */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <div style={{
                  width: 96, height: 96, borderRadius: '50%',
                  background: `linear-gradient(135deg, ${cur.color} 0%, ${cur.bg} 100%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 36, fontWeight: 700, color: '#fff', letterSpacing: '-0.02em',
                  boxShadow: '0 0 0 4px rgba(255,255,255,0.1), 0 12px 36px rgba(0,0,0,0.25)',
                }}>AK</div>
                <div>
                  <div style={{ fontSize: 12, color: '#9af0c4', fontWeight: 500, marginBottom: 4 }}>O'quvchi · Joriy reyting #3</div>
                  <h2 style={{ margin: 0, fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em', color: '#fff' }}>
                    Aziz Karimov
                  </h2>
                  <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      padding: '5px 11px', fontSize: 12, fontWeight: 600,
                      background: cur.bg, color: cur.color, borderRadius: 999,
                    }}>
                      <span style={{ width: 8, height: 8, background: cur.color, borderRadius: '50%' }} /> {cur.name}
                    </span>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '5px 11px', fontSize: 12, fontWeight: 600,
                      background: 'rgba(255,255,255,0.14)', color: '#fff', borderRadius: 999,
                    }}>🔥 32 kun</span>
                    <span style={{
                      padding: '5px 11px', fontSize: 12, fontWeight: 500,
                      background: 'rgba(255,255,255,0.14)', color: 'rgba(255,255,255,0.85)', borderRadius: 999,
                    }}>English C1</span>
                  </div>
                </div>
              </div>

              {/* Balance */}
              <div style={{ borderLeft: '1px solid rgba(255,255,255,0.15)', paddingLeft: 28 }}>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>Joriy balans</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <span style={{
                    fontSize: 48, fontWeight: 600, letterSpacing: '-0.03em',
                    fontFamily: 'var(--font-mono)', color: '#fff',
                  }}>{balance}</span>
                  <span style={{ fontSize: 14, color: '#9af0c4', fontFamily: 'var(--font-mono)' }}>+86 bugun</span>
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>
                  Jami yig'gan: <span className="mono" style={{ color: 'rgba(255,255,255,0.85)' }}>{total.toLocaleString().replace(/,/g, ' ')}</span>
                </div>
              </div>

              {/* Level progress */}
              <div style={{ borderLeft: '1px solid rgba(255,255,255,0.15)', paddingLeft: 28 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 8 }}>
                  <span>{cur.name}</span>
                  <span>{next?.name}</span>
                </div>
                <div style={{ position: 'relative', height: 10, background: 'rgba(255,255,255,0.1)', borderRadius: 999, overflow: 'hidden', marginBottom: 8 }}>
                  <div style={{
                    position: 'absolute', inset: 0, width: `${lvlPct}%`,
                    background: 'linear-gradient(90deg, #9af0c4 0%, #fff 100%)',
                    borderRadius: 999,
                  }} />
                </div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>
                  Yana <span className="mono" style={{ color: '#fff', fontWeight: 600 }}>{lvlMax - total}</span> coin → {next?.name}
                </div>
              </div>
            </div>
          </div>

          {/* Stat row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
            <StatCard label="Davomatim" value="96.4" suffix="%" icon="check" iconColor={C.success} hint="Oxirgi 30 kun · 27/28" />
            <StatCard label="Bajarilgan vazifa" value="48" icon="book" iconColor="#2c8aa8" hint="6 ta kutilmoqda · 92% qoidaga" />
            <StatCard label="Eng uzun streak" value="32" icon="flame" iconColor={C.warn} hint="Joriy streak ham 32 · ⚡ rekord!" />
            <StatCard label="Olingan badge" value="9" suffix="/14" icon="star" iconColor={C.gold} hint="5 ta yana mavjud · 64%" />
          </div>

          {/* Bottom grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16, marginBottom: 20 }}>
            {/* Coin history chart */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>Coin dinamikasi</div>
                  <div style={{ fontSize: 12.5, color: C.text3, marginTop: 2 }}>Oxirgi 13 hafta</div>
                </div>
                <Pill tone="success" icon="arrowUp" size="md">Trend yaxshi</Pill>
              </div>
              <LineChart data={coinHistory} labels={['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13']} width={580} height={210} color={C.primary} />
            </Card>

            {/* Active challenges */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Faol challenge</div>
                <Pill tone="warn" icon="bolt" size="sm">2 ta</Pill>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { name: '"May madhi"', desc: 'Eng ko\'p coin yig\'ganga +500 coin', pct: 72, prize: '500', days: 5, color: C.gold },
                  { name: 'Ideal hafta', desc: 'Bu hafta 100% davomatga maxsus badge', pct: 80, prize: 'Badge', days: 2, color: C.primary },
                ].map(c => (
                  <div key={c.name} style={{
                    padding: 14, background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 12,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 600 }}>{c.name}</div>
                        <div style={{ fontSize: 12, color: C.text3, marginTop: 3, lineHeight: 1.4 }}>{c.desc}</div>
                      </div>
                      <Pill tone="outline" size="sm">{c.days}k qoldi</Pill>
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                        <span style={{ color: C.text3 }}>Sening progressing</span>
                        <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{c.pct}%</span>
                      </div>
                      <ProgressBar value={c.pct} color={c.color} height={6} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Badges + Transactions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16 }}>
            {/* Badges */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>Badge kolleksiyam</div>
                  <div style={{ fontSize: 12.5, color: C.text3, marginTop: 2 }}>9/14 olingan · 64% to'liq</div>
                </div>
                <a style={{ fontSize: 12.5, color: C.primary, fontWeight: 500 }}>Hammasi →</a>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10 }}>
                {allBadges.map((b, i) => (
                  <div key={i} style={{
                    aspectRatio: '1', borderRadius: 14,
                    background: b.earned
                      ? `linear-gradient(155deg, ${C.surface} 0%, ${C.primaryTint} 100%)`
                      : C.surface2,
                    border: `1.5px solid ${b.earned ? C.primarySoft : C.border}`,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', gap: 6,
                    padding: 8, position: 'relative',
                    filter: b.earned ? 'none' : 'grayscale(1) opacity(0.4)',
                  }}>
                    <div style={{ fontSize: 28, lineHeight: 1 }}>{b.icon}</div>
                    <div style={{
                      fontSize: 9.5, textAlign: 'center', color: C.text2,
                      fontWeight: 500, lineHeight: 1.2,
                    }}>{b.name}</div>
                    {b.earned && (
                      <div style={{
                        position: 'absolute', top: 6, right: 6,
                        width: 14, height: 14, borderRadius: '50%', background: C.success,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}><Icon name="check" size={9} color="#fff" stroke={4} /></div>
                    )}
                  </div>
                ))}
              </div>
            </Card>

            {/* Recent transactions */}
            <Card padding={0}>
              <div style={{ padding: '18px 20px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>Oxirgi tranzaksiyalar</div>
                  <div style={{ fontSize: 12.5, color: C.text3, marginTop: 2 }}>Bugun · +86 coin</div>
                </div>
                <Icon name="moreH" size={16} color={C.text3} />
              </div>
              <div style={{ padding: '0 8px 12px' }}>
                {[
                  { who: 'Sardor A.', what: 'Faol ishtirok · Present Perfect', t: '14:24', amt: '+15', tone: 'success', icon: 'teacher' },
                  { who: 'Tizim', what: 'Streak bonus · 30 kun', t: '09:00', amt: '+20', tone: 'success', icon: 'flame' },
                  { who: 'Vazifa', what: 'Essay: "My Future"', t: 'Kecha 18:42', amt: '+25', tone: 'success', icon: 'book' },
                  { who: 'Do\'kon', what: 'Eduphone naqshi', t: 'Kecha 16:10', amt: '−40', tone: 'danger', icon: 'shop' },
                  { who: 'Sardor A.', what: 'Yordam berdi · sinfdoshga', t: 'Kecha 14:15', amt: '+10', tone: 'success', icon: 'teacher' },
                  { who: 'Tizim', what: 'Haftalik challenge g\'olibi', t: '2 kun avval', amt: '+50', tone: 'success', icon: 'trophy' },
                ].map((t, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 12px', borderRadius: 8,
                  }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                      background: t.tone === 'success' ? 'var(--success-soft)' : 'var(--danger-soft)',
                      color: t.tone === 'success' ? C.success : C.danger,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}><Icon name={t.icon} size={14} /></div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.what}</div>
                      <div style={{ fontSize: 11, color: C.text3 }}>{t.who} · {t.t}</div>
                    </div>
                    <div style={{
                      fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-mono)',
                      color: t.tone === 'success' ? C.success : C.danger,
                    }}>{t.amt}</div>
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

Object.assign(window, { ScreenTeacherCoin, ScreenTeacherQR, ScreenStudent, teacherNav, studentNav });
