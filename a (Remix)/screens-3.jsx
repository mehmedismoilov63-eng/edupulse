/* EduPulse — Screens: Leaderboard + Parent Mobile + Parent Desktop */

/* ═════════════════ LEADERBOARD ═════════════════ */
const ScreenLeaderboard = () => {
  const top3 = [
    { rank: 2, name: 'Madina Toshkentova', group: 'Math Olymp', coins: 1620, streak: 28, lvl: 'Gold', delta: '+1' },
    { rank: 1, name: 'Aziz Karimov', group: 'English C1', coins: 1842, streak: 32, lvl: 'Gold', delta: '0' },
    { rank: 3, name: 'Jasur Rahimov', group: 'IT Junior', coins: 1488, streak: 24, lvl: 'Silver', delta: '+2' },
  ];

  const rest = [
    { rank: 4, name: 'Dilnoza Karimova', group: 'English B2', coins: 1356, streak: 18, lvl: 'Silver', delta: '−1' },
    { rank: 5, name: 'Sardor Yusupov', group: 'English C1', coins: 1284, streak: 15, lvl: 'Gold', delta: '+3' },
    { rank: 6, name: 'Aziza Mirzayeva', group: 'IELTS Prep', coins: 1196, streak: 12, lvl: 'Silver', delta: '0' },
    { rank: 7, name: 'Bobur Shukurov', group: 'IT Junior', coins: 1072, streak: 8, lvl: 'Silver', delta: '−2' },
    { rank: 8, name: 'Nargiza Aliyeva', group: 'English B2', coins: 988, streak: 10, lvl: 'Silver', delta: '+1' },
    { rank: 9, name: 'Davron Toshmatov', group: 'Math Olymp', coins: 924, streak: 5, lvl: 'Bronze', delta: '+4' },
    { rank: 10, name: 'Sevinch Yusupova', group: 'English B2', coins: 856, streak: 3, lvl: 'Bronze', delta: '−1' },
  ];

  const Podium = ({ student, place, height, isYou }) => {
    const lvl = LEVELS.find(l => l.name === student.lvl);
    const bg = place === 1 ? 'linear-gradient(180deg, var(--gold-soft) 0%, #fff 100%)' :
               place === 2 ? 'linear-gradient(180deg, #f0f3f7 0%, #fff 100%)' :
               'linear-gradient(180deg, #fbeadc 0%, #fff 100%)';
    const ring = place === 1 ? '#c89018' : place === 2 ? '#94a3b8' : '#b87333';
    const icon = place === 1 ? '🏆' : place === 2 ? '🥈' : '🥉';
    return (
      <div style={{
        background: bg, border: `1px solid ${C.border}`, borderRadius: 16,
        padding: 22, paddingTop: 32, height,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
        position: 'relative', textAlign: 'center',
      }}>
        <div style={{ position: 'absolute', top: -18, fontSize: 36 }}>{icon}</div>
        <div style={{ position: 'relative' }}>
          <Avatar name={student.name} size={place === 1 ? 76 : 64} ring={ring} />
          <div style={{
            position: 'absolute', bottom: -6, left: '50%', transform: 'translateX(-50%)',
            background: ring, color: '#fff',
            width: 26, height: 26, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-mono)',
            border: '2.5px solid #fff',
          }}>{place}</div>
        </div>
        <div style={{ marginTop: 4 }}>
          <div style={{ fontSize: place === 1 ? 16 : 14, fontWeight: 600, letterSpacing: '-0.01em' }}>{student.name}</div>
          <div style={{ fontSize: 12, color: C.text3, marginTop: 3 }}>{student.group}</div>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <LevelBadge level={lvl} size="sm" />
          <StreakChip days={student.streak} size="sm" />
        </div>
        <div style={{
          padding: '6px 14px', background: '#fff', border: `1px solid ${C.border}`,
          borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 8,
        }}>
          <CoinAmount value={student.coins} size={place === 1 ? 18 : 16} weight={600} />
        </div>
      </div>
    );
  };

  return (
    <div className="ep" style={{ width: '100%', height: '100%', background: C.bg, display: 'flex' }}>
      <Sidebar items={studentNav} active="Leaderboard" role="O'quvchi · 14 yosh" userName="Aziz Karimov" centerName="Golden Education" />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar
          title="Leaderboard"
          subtitle="Markaz bo'yicha · 247 ta o'quvchi"
          actions={
            <div style={{ display: 'flex', background: C.surface, padding: 3, borderRadius: 10, border: `1px solid ${C.border}` }}>
              {['Haftalik', 'Oylik', 'Barcha vaqt'].map((t, i) => (
                <button key={t} style={{
                  padding: '7px 14px', fontSize: 13, fontWeight: 500,
                  background: i === 1 ? C.primary : 'transparent',
                  color: i === 1 ? '#fff' : C.text2,
                  border: 'none', borderRadius: 7, cursor: 'pointer', fontFamily: 'inherit',
                }}>{t}</button>
              ))}
            </div>
          }
        />

        <div style={{ flex: 1, overflow: 'auto', padding: '24px 28px' }}>
          {/* Filter row */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 24, alignItems: 'center' }}>
            <Pill tone="dark" size="lg">Barcha guruhlar</Pill>
            <Pill tone="outline" size="lg">English C1</Pill>
            <Pill tone="outline" size="lg">Math Olymp</Pill>
            <Pill tone="outline" size="lg">IT Junior</Pill>
            <Pill tone="outline" size="lg">English B2</Pill>
            <Pill tone="outline" size="lg">IELTS Prep</Pill>
            <div style={{ flex: 1 }} />
            <span style={{ fontSize: 12.5, color: C.text3 }}>Yangilangan 12 sek oldin</span>
          </div>

          {/* Podium */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr 1fr', gap: 16, alignItems: 'end', marginBottom: 28, paddingTop: 24 }}>
            <Podium student={top3[0]} place={2} height={310} />
            <Podium student={top3[1]} place={1} height={350} />
            <Podium student={top3[2]} place={3} height={290} />
          </div>

          {/* Rest list */}
          <Card padding={0}>
            <div style={{
              padding: '14px 20px', borderBottom: `1px solid ${C.border}`,
              display: 'grid', gridTemplateColumns: '40px 1fr 160px 100px 80px 80px',
              fontSize: 11.5, color: C.text3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em',
            }}>
              <div>#</div>
              <div>O'quvchi</div>
              <div>Guruh</div>
              <div>Level</div>
              <div style={{ textAlign: 'right' }}>Streak</div>
              <div style={{ textAlign: 'right' }}>Coin</div>
            </div>
            {rest.map((s, i) => {
              const lvl = LEVELS.find(l => l.name === s.lvl);
              return (
                <div key={s.rank} style={{
                  padding: '12px 20px', display: 'grid',
                  gridTemplateColumns: '40px 1fr 160px 100px 80px 80px',
                  alignItems: 'center', gap: 12,
                  borderBottom: i < rest.length - 1 ? `1px solid ${C.border}` : 'none',
                }}>
                  <div style={{
                    fontSize: 14, fontWeight: 600, color: C.text3,
                    fontFamily: 'var(--font-mono)',
                  }}>{s.rank}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar name={s.name} size={32} />
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 500 }}>{s.name}</div>
                      <div style={{ fontSize: 11.5, color: C.text3, display: 'flex', alignItems: 'center', gap: 4 }}>
                        {s.delta.startsWith('+') ? (
                          <span style={{ color: C.success, fontFamily: 'var(--font-mono)' }}>↑{s.delta.slice(1)}</span>
                        ) : s.delta.startsWith('−') ? (
                          <span style={{ color: C.danger, fontFamily: 'var(--font-mono)' }}>↓{s.delta.slice(1)}</span>
                        ) : (
                          <span style={{ color: C.text3 }}>−</span>
                        )}
                        <span>o'tgan haftaga nisbatan</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: 13, color: C.text2 }}>{s.group}</div>
                  <div><LevelBadge level={lvl} size="sm" /></div>
                  <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 13, color: C.text2 }}>🔥 {s.streak}</div>
                  <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 600 }}>{s.coins.toLocaleString().replace(/,/g, ' ')}</div>
                </div>
              );
            })}
          </Card>

          {/* You are here banner */}
          <div style={{
            position: 'sticky', bottom: 0, marginTop: 16,
            background: `linear-gradient(135deg, ${C.primaryInk} 0%, ${C.primary} 100%)`,
            color: '#fff', borderRadius: 14, padding: '16px 22px',
            display: 'flex', alignItems: 'center', gap: 16,
            boxShadow: 'var(--shadow-lg)',
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: '50%',
              background: 'rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, fontWeight: 700, fontFamily: 'var(--font-mono)',
            }}>#1</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Tabriklayman, sen 1-o'rindasan! 🏆</div>
              <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.7)', marginTop: 3 }}>
                Madinadan 222 coin oldindasan · keyingi level uchun 158 coin qoldi
              </div>
            </div>
            <Button variant="primary" size="md" style={{ background: '#fff', color: C.primary, border: 'none' }} iconRight="arrowRight">
              Mening profilim
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═════════════════ PARENT MOBILE ═════════════════ */
const ScreenParentMobile = () => {
  // Status bar
  const StatusBar = () => (
    <div style={{
      height: 44, padding: '0 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      fontSize: 14, fontWeight: 600, color: '#fff',
    }}>
      <span>9:41</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <svg width="17" height="11" viewBox="0 0 17 11" fill="#fff"><path d="M1 5l1.5-.5v6L1 11V5zm4-1.5L6.5 3v8L5 10.5v-7zm4-1.5l1.5-.5v10L9 11V2zm4-1.5l1.5-.5V11L13 10.5V.5z"/></svg>
        <svg width="15" height="11" viewBox="0 0 15 11" fill="#fff"><path d="M7.5 11C3.4 11 0 7.6 0 3.5 4.1-1.2 11-1.2 15 3.5 15 7.6 11.6 11 7.5 11z" opacity=".5"/><path d="M7.5 8C5.6 8 4 6.4 4 4.5 6.1 2.1 9 2.1 11 4.5 11 6.4 9.4 8 7.5 8z"/></svg>
        <svg width="25" height="11" viewBox="0 0 25 11" fill="none"><rect x=".5" y=".5" width="21" height="10" rx="2.5" stroke="#fff" opacity=".4"/><rect x="22.5" y="3.5" width="1.5" height="4" rx=".5" fill="#fff" opacity=".4"/><rect x="2" y="2" width="16" height="7" rx="1.5" fill="#fff"/></svg>
      </div>
    </div>
  );

  // Calendar
  const days = ['D', 'S', 'C', 'P', 'J', 'S', 'Y'];
  const week = [
    { d: 13, status: 'present' },
    { d: 14, status: 'present' },
    { d: 15, status: 'late' },
    { d: 16, status: 'present' },
    { d: 17, status: 'present' },
    { d: 18, status: null },
    { d: 19, status: 'today' },
  ];

  return (
    <div className="ep" style={{
      width: '100%', height: '100%', background: '#000',
      overflow: 'hidden', display: 'flex', flexDirection: 'column',
      borderRadius: 'inherit',
    }}>
      {/* Hero header */}
      <div style={{
        background: `linear-gradient(180deg, ${C.primaryInk} 0%, #0a4a3b 100%)`,
        color: '#fff', padding: '0 0 22px',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', right: -80, top: -50, width: 240, height: 240, borderRadius: '50%', border: '1px solid rgba(154,240,196,0.1)' }} />
        <div style={{ position: 'absolute', right: -40, top: 40, width: 160, height: 160, borderRadius: '50%', border: '1px solid rgba(154,240,196,0.08)' }} />

        <StatusBar />

        {/* Top bar */}
        <div style={{
          padding: '4px 20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          position: 'relative', zIndex: 1,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Logo size={24} withText={false} inverted />
            <span style={{ fontSize: 14, fontWeight: 600 }}>EduPulse</span>
          </div>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
          }}>
            <Icon name="bell" size={16} color="#fff" />
            <span style={{ position: 'absolute', top: 8, right: 9, width: 6, height: 6, background: '#ff5757', borderRadius: '50%' }} />
          </div>
        </div>

        {/* Child selector */}
        <div style={{
          margin: '18px 20px 0',
          padding: '10px 12px', background: 'rgba(255,255,255,0.1)',
          borderRadius: 14, display: 'flex', alignItems: 'center', gap: 10,
          border: '1px solid rgba(154,240,196,0.15)',
          position: 'relative', zIndex: 1,
        }}>
          <Avatar name="Aziz Karimov" size={40} ring="#9af0c4" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>Farzandim</div>
            <div style={{ fontSize: 14.5, fontWeight: 600 }}>Aziz Karimov · 14 yosh</div>
          </div>
          <Icon name="chevronDown" size={16} color="rgba(255,255,255,0.6)" />
        </div>

        {/* Balance card */}
        <div style={{ padding: '18px 20px 0', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Joriy balans</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4 }}>
            <span style={{
              fontSize: 48, fontWeight: 600, letterSpacing: '-0.03em',
              fontFamily: 'var(--font-mono)', color: '#fff',
            }}>524</span>
            <span style={{ fontSize: 13, color: '#9af0c4', fontFamily: 'var(--font-mono)' }}>+86 bugun</span>
          </div>

          <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              padding: '4px 10px', fontSize: 12, fontWeight: 600,
              background: '#fbf2dc', color: '#c89018', borderRadius: 999,
            }}>● Gold · Level 3</span>
            <span style={{
              padding: '4px 10px', fontSize: 12, fontWeight: 600,
              background: 'rgba(255,255,255,0.14)', color: '#fff', borderRadius: 999,
            }}>🔥 32 kun</span>
            <span style={{
              padding: '4px 10px', fontSize: 12, fontWeight: 600,
              background: 'rgba(255,255,255,0.14)', color: '#fff', borderRadius: 999,
            }}>#1 reyting</span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{
        flex: 1, overflow: 'auto', background: C.bg,
        padding: '18px 16px 100px', display: 'flex', flexDirection: 'column', gap: 14,
      }}>
        {/* Stat row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Card padding={14}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, color: C.text3, fontWeight: 500 }}>
              <Icon name="check" size={12} color={C.success} /> Bu hafta
            </div>
            <div style={{ fontSize: 22, fontWeight: 600, fontFamily: 'var(--font-mono)', marginTop: 6 }}>4/5 <span style={{ fontSize: 12, color: C.text3 }}>kun</span></div>
            <div style={{ fontSize: 11, color: C.text3, marginTop: 2 }}>80% davomat</div>
          </Card>
          <Card padding={14}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, color: C.text3, fontWeight: 500 }}>
              <Icon name="book" size={12} color="#2c8aa8" /> Vazifa
            </div>
            <div style={{ fontSize: 22, fontWeight: 600, fontFamily: 'var(--font-mono)', marginTop: 6 }}>3 <span style={{ fontSize: 12, color: C.text3 }}>kutilmoqda</span></div>
            <div style={{ fontSize: 11, color: C.warn, marginTop: 2 }}>1 ta bugun deadline</div>
          </Card>
        </div>

        {/* Level progress */}
        <Card padding={16}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Keyingi level</div>
              <div style={{ fontSize: 11.5, color: C.text3, marginTop: 2 }}>Gold → Platinum</div>
            </div>
            <span style={{
              padding: '4px 10px', fontSize: 11.5, fontWeight: 600,
              background: '#fbf2dc', color: '#c89018', borderRadius: 999,
            }}>Yana 158 coin</span>
          </div>
          <ProgressBar value={842} max={1000} color={C.primary} height={8} />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11, color: C.text3 }}>
            <span>842 / 1000 coin</span>
            <span className="mono">84%</span>
          </div>
        </Card>

        {/* Attendance week */}
        <Card padding={16}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Bu haftaning davomati</div>
            <a style={{ fontSize: 11.5, color: C.primary, fontWeight: 500 }}>To'liq →</a>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
            {week.map((d, i) => {
              const isToday = d.status === 'today';
              const bg = d.status === 'present' ? 'var(--success-soft)' :
                d.status === 'late' ? 'var(--warn-soft)' :
                d.status === 'today' ? C.primary : C.surface2;
              const fg = d.status === 'present' ? C.success :
                d.status === 'late' ? C.warn :
                d.status === 'today' ? '#fff' : C.text3;
              return (
                <div key={i} style={{
                  textAlign: 'center', padding: '8px 4px',
                  background: bg, color: fg,
                  borderRadius: 8, border: isToday ? `1px solid ${C.primary}` : '1px solid transparent',
                }}>
                  <div style={{ fontSize: 10, fontWeight: 500, opacity: 0.7 }}>{days[i]}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginTop: 3, fontFamily: 'var(--font-mono)' }}>{d.d}</div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Recent activity */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 4px 10px' }}>
            <div style={{ fontSize: 13.5, fontWeight: 600 }}>Bugungi faollik</div>
            <a style={{ fontSize: 11.5, color: C.primary, fontWeight: 500 }}>Hammasi</a>
          </div>
          <Card padding={0}>
            {[
              { who: 'Sardor A.', what: 'Faol ishtirok · Present Perfect', t: '14:24', amt: '+15', icon: 'teacher', c: C.success },
              { who: 'Tizim', what: 'Streak bonus · 30 kun', t: '09:00', amt: '+20', icon: 'flame', c: C.warn },
              { who: 'Davomat', what: 'English C1 darsiga keldi', t: '13:58', amt: null, icon: 'check', c: C.success },
            ].map((t, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 14px',
                borderBottom: i < 2 ? `1px solid ${C.border}` : 'none',
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                  background: `${t.c}18`, color: t.c,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}><Icon name={t.icon} size={14} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1.35 }}>{t.what}</div>
                  <div style={{ fontSize: 11, color: C.text3 }}>{t.who} · {t.t}</div>
                </div>
                {t.amt && (
                  <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-mono)', color: C.success }}>{t.amt}</div>
                )}
              </div>
            ))}
          </Card>
        </div>

        {/* Weekly report */}
        <Card padding={16} style={{ background: `linear-gradient(135deg, ${C.primaryTint} 0%, var(--surface) 100%)`, border: `1px solid ${C.primarySoft}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10, background: C.primary,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}><Icon name="chart" size={18} color="#fff" /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Haftalik hisobot</div>
              <div style={{ fontSize: 11.5, color: C.text3, marginTop: 2 }}>Dushanba ertalab keladi</div>
            </div>
            <Icon name="chevronRight" size={16} color={C.text3} />
          </div>
        </Card>
      </div>

      {/* Bottom tab bar */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        background: 'rgba(255,255,255,0.98)', backdropFilter: 'blur(20px)',
        borderTop: `1px solid ${C.border}`,
        padding: '8px 0 24px',
        display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
      }}>
        {[
          { i: 'home', l: 'Bosh', active: true },
          { i: 'coin', l: 'Coin' },
          { i: 'check', l: 'Davomat' },
          { i: 'trophy', l: 'Reyting' },
          { i: 'user', l: 'Profil' },
        ].map((t, i) => (
          <div key={i} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
            color: t.active ? C.primary : C.text3,
            fontSize: 10.5, fontWeight: 500,
          }}>
            <Icon name={t.i} size={20} stroke={t.active ? 2 : 1.6} />
            <span>{t.l}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ═════════════════ PARENT DESKTOP ═════════════════ */
const parentNav = [
  { section: 'Farzandim' },
  { icon: 'home', label: 'Umumiy ko\'rinish' },
  { icon: 'coin', label: 'Coin tarixi' },
  { icon: 'check', label: 'Davomat' },
  { icon: 'book', label: 'Vazifalar' },
  { icon: 'trophy', label: 'Yutuqlar' },
  { icon: 'star', label: 'Portfolio' },
  { section: 'Ma\'muriy' },
  { icon: 'coin', label: 'To\'lovlar', badge: '!' },
  { icon: 'chat', label: 'Yozishmalar' },
  { icon: 'settings', label: 'Sozlamalar' },
];

const ScreenParentDesktop = () => {
  // Calendar matrix for current month
  const monthDays = [];
  const firstDay = 4; // Thu offset
  for (let i = 0; i < firstDay; i++) monthDays.push(null);
  const today = 19;
  for (let d = 1; d <= 31; d++) {
    let status = 'none';
    if (d <= today) {
      if (d === 5 || d === 12 || d === 17) status = 'absent';
      else if (d === 8 || d === 15) status = 'late';
      else if ([1,2,3,4,6,7,9,10,11,13,14,16,18].includes(d)) status = 'present';
    }
    if (d === today) status = 'today';
    monthDays.push({ d, status });
  }

  return (
    <div className="ep" style={{ width: '100%', height: '100%', background: C.bg, display: 'flex' }}>
      <Sidebar items={parentNav} active="Umumiy ko'rinish" role="Ota-ona" userName="Bekzod K." centerName="Golden Education" />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar
          title="Aziz Karimov"
          subtitle="English C1 · Golden Education · 12-may dan beri"
          actions={
            <>
              <Button variant="secondary" size="md" icon="download">Hisobot</Button>
              <Button variant="primary" size="md" icon="coin">To'lov · 750k so'm</Button>
            </>
          }
        />

        <div style={{ flex: 1, overflow: 'auto', padding: '24px 28px' }}>
          {/* Read-only banner */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 14px', background: C.surface, border: `1px solid ${C.border}`,
            borderRadius: 10, marginBottom: 20, fontSize: 12.5, color: C.text2,
          }}>
            <Icon name="eye" size={14} color={C.text3} />
            <span><strong style={{ color: C.text }}>Faqat ko'rish rejimi.</strong> Sizning farzandingiz, Aziz, hozir <span style={{ color: C.success, fontWeight: 600 }}>● darsda</span> · English C1 · 14:00–15:30</span>
            <div style={{ flex: 1 }} />
            <span style={{ fontSize: 11.5, color: C.text3 }}>Yangilangan hozir</span>
          </div>

          {/* Top stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
            <StatCard label="Joriy coin balans" value="524" icon="coin" iconColor={C.gold} delta="+86 bugun" hint="Jami yig'gan: 1 842" />
            <StatCard label="Oylik davomat" value="96.4" suffix="%" icon="check" iconColor={C.success} delta="2.1%" hint="27/28 darsda qatnashdi" />
            <StatCard label="Joriy streak" value="32" icon="flame" iconColor={C.warn} delta="rekord!" hint="30 kunlik bonus olindi · +20" />
            <StatCard label="Markaz reytingi" value="#1" icon="trophy" iconColor={C.gold} delta="0" hint="247 ta o'quvchidan · oylik" />
          </div>

          {/* Main grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 16, marginBottom: 20 }}>
            {/* Calendar */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>May 2025 davomati</div>
                  <div style={{ fontSize: 12.5, color: C.text3, marginTop: 2 }}>13 keldi · 2 kech · 3 kelmadi</div>
                </div>
                <div style={{ display: 'flex', gap: 14, fontSize: 11.5 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: C.success }} />Keldi</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: C.warn }} />Kech</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: C.danger }} />Kelmadi</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, marginBottom: 8 }}>
                {['Dush', 'Sesh', 'Chor', 'Pay', 'Juma', 'Shan', 'Yak'].map(d => (
                  <div key={d} style={{ textAlign: 'center', fontSize: 11, color: C.text3, fontWeight: 500, padding: '4px 0' }}>{d}</div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
                {monthDays.map((d, i) => {
                  if (!d) return <div key={i} />;
                  const bg = d.status === 'present' ? 'var(--success-soft)' :
                    d.status === 'late' ? 'var(--warn-soft)' :
                    d.status === 'absent' ? 'var(--danger-soft)' :
                    d.status === 'today' ? C.primary : C.surface2;
                  const fg = d.status === 'present' ? C.success :
                    d.status === 'late' ? C.warn :
                    d.status === 'absent' ? C.danger :
                    d.status === 'today' ? '#fff' : C.text3;
                  return (
                    <div key={i} style={{
                      aspectRatio: '1.4', padding: 8,
                      background: bg, color: fg, borderRadius: 8,
                      display: 'flex', flexDirection: 'column',
                      justifyContent: 'space-between',
                      border: d.status === 'today' ? `1px solid ${C.primary}` : '1px solid transparent',
                      position: 'relative',
                    }}>
                      <div style={{ fontSize: 12.5, fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{d.d}</div>
                      {d.status && d.status !== 'none' && d.status !== 'today' && (
                        <div style={{ fontSize: 10, opacity: 0.85, lineHeight: 1 }}>
                          {d.status === 'present' ? '✓' : d.status === 'late' ? '⏰' : '✕'}
                        </div>
                      )}
                      {d.status === 'today' && (
                        <div style={{ fontSize: 9, fontWeight: 500 }}>Bugun</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Recent activity */}
            <Card padding={0}>
              <div style={{ padding: '18px 20px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>Bugungi faollik</div>
                  <div style={{ fontSize: 12.5, color: C.text3, marginTop: 2 }}>Real-time · +86 coin</div>
                </div>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  fontSize: 11.5, color: C.success, fontWeight: 500,
                  fontFamily: 'var(--font-mono)',
                }}>● Jonli</span>
              </div>
              <div style={{ padding: '0 8px 12px' }}>
                {[
                  { who: 'Sardor A.', what: 'Faol ishtirok · Present Perfect', t: '14:24', amt: '+15', icon: 'teacher', c: C.success },
                  { who: 'Tizim', what: 'Streak bonus · 30 kun rekord', t: '09:00', amt: '+20', icon: 'flame', c: C.warn },
                  { who: 'Tizim', what: 'Yangi badge: Temir iroda', t: '08:15', amt: null, icon: 'star', c: C.gold },
                  { who: 'Davomat', what: 'English C1 darsiga keldi', t: '13:58', amt: null, icon: 'check', c: C.success },
                  { who: 'Sardor A.', what: 'Yordam berdi · sinfdoshga', t: 'Kecha 14:15', amt: '+10', icon: 'teacher', c: C.success },
                ].map((t, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 12px', borderRadius: 8,
                  }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                      background: `${t.c}18`, color: t.c,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}><Icon name={t.icon} size={14} /></div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1.35 }}>{t.what}</div>
                      <div style={{ fontSize: 11, color: C.text3 }}>{t.who} · {t.t}</div>
                    </div>
                    {t.amt && (
                      <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-mono)', color: C.success }}>{t.amt}</div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Bottom row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            {/* Pending tasks */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>Kutilayotgan vazifalar</div>
                <Pill tone="warn" size="sm">3</Pill>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { name: 'Essay: "My Future Plans"', deadline: 'Bugun 23:59', tone: 'danger', coin: 25 },
                  { name: 'Listening · Unit 7', deadline: 'Ertaga', tone: 'warn', coin: 15 },
                  { name: 'Vocabulary quiz', deadline: '3 kun', tone: 'neutral', coin: 10 },
                ].map((t, i) => (
                  <div key={i} style={{ padding: 12, background: C.surface2, borderRadius: 10, border: `1px solid ${C.border}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 12.5, fontWeight: 500 }}>{t.name}</span>
                      <CoinAmount value={t.coin} size={12} />
                    </div>
                    <Pill tone={t.tone} size="sm" icon="clock">{t.deadline}</Pill>
                  </div>
                ))}
              </div>
            </Card>

            {/* Payment status */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>To'lov holati</div>
                <Pill tone="warn" size="sm" icon="clock">Kechikkan</Pill>
              </div>
              <div style={{ padding: 14, background: 'var(--warn-soft)', borderRadius: 10, marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: C.warn, fontWeight: 500 }}>May oyligi · 5 kun kechikkan</div>
                <div style={{ fontSize: 26, fontWeight: 600, fontFamily: 'var(--font-mono)', color: C.text, marginTop: 4 }}>750 000 <span style={{ fontSize: 13, color: C.text3 }}>so'm</span></div>
                <Button variant="primary" size="md" full style={{ marginTop: 10 }} icon="coin">Hoziroq to'lash</Button>
              </div>
              <div style={{ fontSize: 11.5, color: C.text3, lineHeight: 1.45 }}>
                Payme yoki Click orqali bir tugma bilan.
              </div>
            </Card>

            {/* Achievements preview */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>So'nggi yutuqlar</div>
                <a style={{ fontSize: 12, color: C.primary, fontWeight: 500 }}>Portfolio →</a>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {[
                  { i: '🔥', n: 'Ishchan' },
                  { i: '⭐', n: 'Barqaror' },
                  { i: '🎯', n: 'Ideal o\'quvchi' },
                  { i: '🌟', n: 'Yangi yulduz' },
                  { i: '🏅', n: 'Vazifa ustasi' },
                  { i: '🏆', n: 'May g\'olibi' },
                ].map((b, i) => (
                  <div key={i} style={{
                    aspectRatio: 1, borderRadius: 10,
                    background: 'linear-gradient(155deg, var(--surface) 0%, var(--primary-tint) 100%)',
                    border: `1px solid ${C.primarySoft}`,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', gap: 3,
                  }}>
                    <div style={{ fontSize: 22 }}>{b.i}</div>
                    <div style={{ fontSize: 9, color: C.text3, textAlign: 'center', fontWeight: 500 }}>{b.n}</div>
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

Object.assign(window, { ScreenLeaderboard, ScreenParentMobile, ScreenParentDesktop, parentNav });
