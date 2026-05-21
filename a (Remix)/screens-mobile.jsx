/* EduPulse — Mobile screens for all 5 roles */

const StatusBar = ({ dark = true }) => (
  <div style={{
    height: 44, padding: '0 24px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    fontSize: 14, fontWeight: 600, color: dark ? '#fff' : C.text, flexShrink: 0,
  }}>
    <span>9:41</span>
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <svg width="17" height="11" viewBox="0 0 17 11" fill={dark ? '#fff' : C.text}><path d="M1 5l1.5-.5v6L1 11V5zm4-1.5L6.5 3v8L5 10.5v-7zm4-1.5l1.5-.5v10L9 11V2zm4-1.5l1.5-.5V11L13 10.5V.5z"/></svg>
      <svg width="15" height="11" viewBox="0 0 15 11" fill={dark ? '#fff' : C.text}><path d="M7.5 11C3.4 11 0 7.6 0 3.5 4.1-1.2 11-1.2 15 3.5 15 7.6 11.6 11 7.5 11z" opacity=".5"/><path d="M7.5 8C5.6 8 4 6.4 4 4.5 6.1 2.1 9 2.1 11 4.5 11 6.4 9.4 8 7.5 8z"/></svg>
      <svg width="25" height="11" viewBox="0 0 25 11" fill="none"><rect x=".5" y=".5" width="21" height="10" rx="2.5" stroke={dark ? '#fff' : C.text} opacity=".4"/><rect x="22.5" y="3.5" width="1.5" height="4" rx=".5" fill={dark ? '#fff' : C.text} opacity=".4"/><rect x="2" y="2" width="16" height="7" rx="1.5" fill={dark ? '#fff' : C.text}/></svg>
    </div>
  </div>
);

const TabBar = ({ items, active }) => (
  <div style={{
    background: 'rgba(255,255,255,0.98)', backdropFilter: 'blur(20px)',
    borderTop: `1px solid ${C.border}`,
    padding: '8px 0 24px', flexShrink: 0,
    display: 'grid', gridTemplateColumns: `repeat(${items.length}, 1fr)`,
  }}>
    {items.map((t, i) => (
      <div key={i} style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
        color: t.label === active ? C.primary : C.text3,
        fontSize: 10.5, fontWeight: 500,
      }}>
        <Icon name={t.icon} size={20} stroke={t.label === active ? 2 : 1.6} />
        <span>{t.label}</span>
      </div>
    ))}
  </div>
);

/* ─────── Wrapper: a phone-shaped artboard frame ─────── */
const Phone = ({ children, dark }) => (
  <div className="ep" style={{
    width: '100%', height: '100%',
    background: dark ? '#000' : C.bg,
    overflow: 'hidden', display: 'flex', flexDirection: 'column',
    position: 'relative',
  }}>
    {children}
  </div>
);

/* ═════════════════ SUPERADMIN MOBILE ═════════════════ */
const MobileSuperadmin = () => {
  const centers = [
    { name: 'Golden Education', students: 247, max: 500, plan: 'Pro', status: 'active', mrr: 499 },
    { name: 'Bright Academy', students: 1240, max: 'Cheksiz', plan: 'Ent', status: 'active', mrr: 1500 },
    { name: 'Knowledge Hub', students: 88, max: 100, plan: 'Start', status: 'active', mrr: 199 },
    { name: 'Smart Kids', students: 156, max: 500, plan: 'Pro', status: 'trial', mrr: 0 },
    { name: 'Lingua Plus', students: 320, max: 500, plan: 'Pro', status: 'suspended', mrr: 0 },
    { name: 'EduStart', students: 64, max: 100, plan: 'Start', status: 'active', mrr: 199 },
  ];
  const statusTone = { active: { c: C.success, l: 'Faol' }, trial: { c: C.info, l: 'Sinov' }, suspended: { c: C.danger, l: "To'xtatilgan" } };

  return (
    <Phone dark>
      {/* Header */}
      <div style={{
        background: '#0a0e0c', color: '#fff', paddingBottom: 18,
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse 120% 80% at 50% 0%, rgba(154,240,196,0.12) 0%, transparent 60%)',
        }} />
        <StatusBar />
        <div style={{ padding: '4px 20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Logo size={26} withText={false} inverted />
            <div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.06em' }}>SUPERADMIN</div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Platform Console</div>
            </div>
          </div>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.08)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.1)',
          }}>
            <Icon name="bell" size={16} color="#fff" />
          </div>
        </div>

        {/* Big stats */}
        <div style={{ padding: '20px 20px 0', position: 'relative' }}>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>Oylik daromad (MRR)</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4 }}>
            <span style={{ fontSize: 44, fontWeight: 600, letterSpacing: '-0.03em', fontFamily: 'var(--font-mono)', color: '#fff' }}>$48.2K</span>
            <span style={{ fontSize: 13, color: '#9af0c4', fontFamily: 'var(--font-mono)' }}>↑ 14%</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 16 }}>
            {[
              { l: 'Markazlar', v: '247', d: '+12' },
              { l: 'Foydalanuvchi', v: '18.4K', d: '+842' },
              { l: 'Uptime', v: '99.97%', d: '30k' },
            ].map((s, i) => (
              <div key={i} style={{
                padding: '10px 12px', background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10,
              }}>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>{s.l}</div>
                <div style={{ fontSize: 17, fontWeight: 600, fontFamily: 'var(--font-mono)', color: '#fff', marginTop: 3 }}>{s.v}</div>
                <div style={{ fontSize: 10, color: '#9af0c4', fontFamily: 'var(--font-mono)', marginTop: 2 }}>{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflow: 'auto', background: C.bg, padding: '16px 16px 100px' }}>
        {/* Alert */}
        <div style={{
          background: '#fff', border: `1px solid ${C.border}`, borderRadius: 12,
          padding: 14, marginBottom: 14, display: 'flex', gap: 12,
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 9, flexShrink: 0,
            background: 'var(--danger-soft)', color: C.danger,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}><Icon name="bell" size={16} /></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600 }}>2 ta markaz to'lov muddati o'tgan</div>
            <div style={{ fontSize: 11, color: C.text3, marginTop: 2 }}>Lingua Plus · Smart Kids — bloklash xavfi</div>
          </div>
          <Icon name="chevronRight" size={14} color={C.text3} />
        </div>

        {/* Centers list */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 4px 10px' }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>Markazlar</div>
          <a style={{ fontSize: 11.5, color: C.primary, fontWeight: 500 }}>+ Yangi qo'shish</a>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {centers.map((c, i) => {
            const st = statusTone[c.status];
            return (
              <div key={i} style={{
                padding: 14, background: '#fff', border: `1px solid ${C.border}`,
                borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                  background: C.primaryInk, color: '#9af0c4',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, fontWeight: 700,
                }}>{c.name[0]}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '2px 6px', fontSize: 10, fontWeight: 600,
                      background: `${st.c}18`, color: st.c, borderRadius: 4,
                    }}>● {st.l}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: C.text3 }}>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{c.students}/{c.max}</span>
                    <span>·</span>
                    <span>{c.plan}</span>
                    {c.mrr > 0 && <><span>·</span><span style={{ fontFamily: 'var(--font-mono)' }}>${c.mrr}/oy</span></>}
                  </div>
                </div>
                <Icon name="chevronRight" size={14} color={C.text3} />
              </div>
            );
          })}
        </div>
      </div>

      <TabBar
        items={[
          { icon: 'home', label: 'Bosh' },
          { icon: 'shop', label: 'Markaz' },
          { icon: 'chart', label: 'Statistika' },
          { icon: 'coin', label: 'Tarif' },
          { icon: 'user', label: 'Profil' },
        ]}
        active="Markaz"
      />
    </Phone>
  );
};

/* ═════════════════ CENTER ADMIN MOBILE ═════════════════ */
const MobileAdmin = () => {
  return (
    <Phone>
      {/* Header */}
      <div style={{
        background: `linear-gradient(180deg, ${C.primaryInk} 0%, #0a4a3b 100%)`,
        color: '#fff', paddingBottom: 18, position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', right: -60, top: -40, width: 200, height: 200, borderRadius: '50%', border: '1px solid rgba(154,240,196,0.1)' }} />

        <StatusBar />
        <div style={{ padding: '4px 20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Avatar name="Aziza K." size={36} ring="#9af0c4" />
            <div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>Markaz Admin</div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Golden Education</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
            }}>
              <Icon name="bell" size={16} color="#fff" />
              <span style={{ position: 'absolute', top: 8, right: 9, width: 6, height: 6, background: '#ff5757', borderRadius: '50%' }} />
            </div>
          </div>
        </div>

        <div style={{ padding: '18px 20px 0', position: 'relative' }}>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Bugun · Dushanba, 19-may</div>
          <h2 style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 600, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
            Salom, Aziza 👋
          </h2>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>
            Bugun 14 ta dars · 248 o'quvchi kutilmoqda
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', background: C.bg, padding: '14px 16px 100px' }}>
        {/* Stat grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
          {[
            { l: 'Davomat', v: '94.6%', d: '+2.4%', i: 'check', c: C.success },
            { l: 'Bugungi coin', v: '2 458', d: '+18%', i: 'coin', c: C.gold },
            { l: 'Faol o\'quvchi', v: '247/500', d: '+12', i: 'users', c: C.primary },
            { l: 'Vazifa', v: '38', d: '+6', i: 'book', c: '#2c8aa8' },
          ].map((s, i) => (
            <div key={i} style={{
              padding: 14, background: '#fff', border: `1px solid ${C.border}`, borderRadius: 12,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <div style={{
                  width: 26, height: 26, borderRadius: 7,
                  background: `${s.c}18`, color: s.c,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}><Icon name={s.i} size={13} /></div>
                <span style={{ fontSize: 11, color: C.text3, fontWeight: 500 }}>{s.l}</span>
              </div>
              <div style={{ fontSize: 19, fontWeight: 600, fontFamily: 'var(--font-mono)', letterSpacing: '-0.02em' }}>{s.v}</div>
              <div style={{ fontSize: 10.5, color: C.success, fontFamily: 'var(--font-mono)', marginTop: 2 }}>{s.d}</div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 14 }}>
          {[
            { i: 'plus', l: 'O\'quvchi' },
            { i: 'qr', l: 'QR davomat' },
            { i: 'download', l: 'Hisobot' },
            { i: 'coin', l: "To'lov" },
          ].map((a, i) => (
            <div key={i} style={{
              padding: 12, background: '#fff', border: `1px solid ${C.border}`, borderRadius: 12,
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
            }}>
              <div style={{
                width: 38, height: 38, borderRadius: 10, background: C.primaryTint, color: C.primary,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}><Icon name={a.i} size={16} /></div>
              <span style={{ fontSize: 10.5, color: C.text2, fontWeight: 500, textAlign: 'center' }}>{a.l}</span>
            </div>
          ))}
        </div>

        {/* Top students */}
        <div style={{ background: '#fff', border: `1px solid ${C.border}`, borderRadius: 14, marginBottom: 14 }}>
          <div style={{ padding: '14px 16px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 13.5, fontWeight: 600 }}>Top o'quvchilar</div>
            <a style={{ fontSize: 11.5, color: C.primary, fontWeight: 500 }}>Hammasi →</a>
          </div>
          {[
            { rank: 1, name: 'Aziz Karimov', coins: 1842, group: 'English C1' },
            { rank: 2, name: 'Madina Toshkentova', coins: 1620, group: 'Math Olymp' },
            { rank: 3, name: 'Jasur Rahimov', coins: 1488, group: 'IT Junior' },
          ].map(s => (
            <div key={s.rank} style={{
              padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10,
              borderTop: `1px solid ${C.border}`,
              background: s.rank === 1 ? 'linear-gradient(90deg, var(--gold-soft) 0%, transparent 100%)' : 'transparent',
            }}>
              <div style={{
                width: 22, fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-mono)',
                color: s.rank === 1 ? C.gold : s.rank === 2 ? '#7d8a99' : '#b87333',
              }}>#{s.rank}</div>
              <Avatar name={s.name} size={28} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</div>
                <div style={{ fontSize: 10.5, color: C.text3 }}>{s.group}</div>
              </div>
              <CoinAmount value={s.coins} size={12} weight={600} />
            </div>
          ))}
        </div>

        {/* Alerts */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 4px 8px' }}>
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>E'tibor talab qiladi</div>
          <Pill tone="warn" size="sm">4</Pill>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { i: 'x', c: C.danger, t: '3 o\'quvchi 3+ kun darsda yo\'q', s: 'English B2' },
            { i: 'clock', c: C.warn, t: '12 ota-ona to\'lov muddati o\'tgan', s: '8.4M so\'m' },
          ].map((a, i) => (
            <div key={i} style={{
              padding: 12, background: '#fff', border: `1px solid ${C.border}`, borderRadius: 10,
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <div style={{
                width: 30, height: 30, borderRadius: 8,
                background: `${a.c}18`, color: a.c,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}><Icon name={a.i} size={13} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 500, lineHeight: 1.35 }}>{a.t}</div>
                <div style={{ fontSize: 10.5, color: C.text3, marginTop: 2 }}>{a.s}</div>
              </div>
              <Icon name="chevronRight" size={13} color={C.text3} />
            </div>
          ))}
        </div>
      </div>

      <TabBar
        items={[
          { icon: 'home', label: 'Bosh' },
          { icon: 'users', label: "O'quvchi" },
          { icon: 'coin', label: 'Coin' },
          { icon: 'chart', label: 'Hisobot' },
          { icon: 'user', label: 'Profil' },
        ]}
        active="Bosh"
      />
    </Phone>
  );
};

/* ═════════════════ TEACHER MOBILE ═════════════════ */
const MobileTeacher = () => {
  const students = [
    { name: 'Aziz Karimov', lvl: 'Gold', streak: 32, selected: true },
    { name: 'Madina T.', lvl: 'Gold', streak: 28, selected: true },
    { name: 'Jasur R.', lvl: 'Silver', streak: 24, selected: false },
    { name: 'Dilnoza K.', lvl: 'Silver', streak: 18, selected: true },
    { name: 'Sardor Y.', lvl: 'Gold', streak: 15, selected: false },
    { name: 'Aziza M.', lvl: 'Silver', streak: 12, selected: false },
  ];

  return (
    <Phone>
      {/* Header */}
      <div style={{
        background: `linear-gradient(180deg, ${C.primaryInk} 0%, #0d6e54 100%)`,
        color: '#fff', paddingBottom: 16, position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', right: -60, top: -40, width: 220, height: 220, borderRadius: '50%', border: '1px solid rgba(154,240,196,0.1)' }} />

        <StatusBar />
        <div style={{ padding: '4px 20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Avatar name="Sardor A." size={36} ring="#9af0c4" />
            <div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>O'qituvchi</div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Sardor Aliyev</div>
            </div>
          </div>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name="qr" size={16} color="#fff" />
          </div>
        </div>

        {/* Active class card */}
        <div style={{
          margin: '18px 16px 0', padding: 16,
          background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(154,240,196,0.2)',
          borderRadius: 14, position: 'relative',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 9, background: '#9af0c4', color: C.primaryInk,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700,
            }}>C1</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>English C1 · Hozir</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>14:00–15:30 · 4-xona</div>
            </div>
            <span style={{
              padding: '4px 8px', fontSize: 10, fontWeight: 600,
              background: 'rgba(34,197,94,0.2)', color: '#a7f3d0', borderRadius: 4,
            }}>● Faol</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 12 }}>
            {[
              { l: 'Keldi', v: '14/18', c: '#a7f3d0' },
              { l: 'Coin bugun', v: '248', c: '#9af0c4' },
              { l: 'Tugashga', v: '11:24', c: '#9af0c4' },
            ].map((s, i) => (
              <div key={i}>
                <div style={{ fontSize: 9.5, color: 'rgba(255,255,255,0.5)' }}>{s.l}</div>
                <div style={{ fontSize: 15, fontWeight: 600, fontFamily: 'var(--font-mono)', color: s.c, marginTop: 2 }}>{s.v}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button style={{
              flex: 1, padding: '8px', background: '#fff', color: C.primaryInk,
              border: 'none', borderRadius: 8, fontSize: 12.5, fontWeight: 600,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5,
              fontFamily: 'inherit',
            }}>
              <Icon name="qr" size={13} /> QR davomat
            </button>
            <button style={{
              flex: 1, padding: '8px', background: 'rgba(255,255,255,0.15)', color: '#fff',
              border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, fontSize: 12.5, fontWeight: 600,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5,
              fontFamily: 'inherit',
            }}>
              <Icon name="coin" size={13} /> Coin berish
            </button>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', background: C.bg, padding: '14px 16px 100px' }}>
        {/* Today's classes */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 4px 10px' }}>
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>Bugungi o'quvchilar · English C1</div>
          <span style={{ fontSize: 11, color: C.text3 }}>3 tanlangan</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {students.map((s, i) => {
            const lvl = LEVELS.find(l => l.name === s.lvl);
            return (
              <div key={i} style={{
                padding: 12, borderRadius: 12,
                background: s.selected ? C.primaryTint : '#fff',
                border: `1.5px solid ${s.selected ? C.primary : C.border}`,
                display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <Avatar name={s.name} size={36} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{s.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                    <LevelBadge level={lvl} size="sm" />
                    <span style={{ fontSize: 11, color: C.text3, fontFamily: 'var(--font-mono)' }}>🔥 {s.streak}</span>
                  </div>
                </div>
                {s.selected ? (
                  <div style={{
                    width: 24, height: 24, borderRadius: 7, background: C.primary,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}><Icon name="check" size={13} color="#fff" stroke={3.5} /></div>
                ) : (
                  <div style={{
                    width: 24, height: 24, borderRadius: 7, border: `1.5px solid ${C.borderStrong}`,
                  }} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* FAB */}
      <div style={{
        position: 'absolute', bottom: 92, left: 16, right: 16,
        padding: 12, background: C.primary, borderRadius: 14,
        boxShadow: '0 12px 28px rgba(13,110,84,0.4)',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 9, background: 'rgba(255,255,255,0.18)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon name="coin" size={16} color="#fff" />
        </div>
        <div style={{ flex: 1, color: '#fff' }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>3 o'quvchiga +15 coin</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>Jami 45 coin · Aziz, Madina, Dilnoza</div>
        </div>
        <button style={{
          padding: '8px 12px', background: '#fff', color: C.primary,
          border: 'none', borderRadius: 8, fontSize: 12.5, fontWeight: 600,
          display: 'inline-flex', alignItems: 'center', gap: 4, fontFamily: 'inherit',
        }}>Berish <Icon name="arrowRight" size={12} /></button>
      </div>

      <TabBar
        items={[
          { icon: 'home', label: 'Bugun' },
          { icon: 'group', label: 'Guruhlar' },
          { icon: 'coin', label: 'Coin' },
          { icon: 'book', label: 'Vazifa' },
          { icon: 'user', label: 'Profil' },
        ]}
        active="Bugun"
      />
    </Phone>
  );
};

/* ═════════════════ STUDENT MOBILE ═════════════════ */
const MobileStudent = () => {
  const total = 1842, balance = 524;
  const cur = levelFor(total);
  const next = nextLevel(total);
  const lvlPct = ((total - cur.min) / (next.min - cur.min)) * 100;

  return (
    <Phone>
      {/* Header */}
      <div style={{
        background: `linear-gradient(180deg, ${C.primaryInk} 0%, #0a4a3b 60%, #0d6e54 100%)`,
        color: '#fff', paddingBottom: 22, position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', right: -80, top: -50, width: 240, height: 240, borderRadius: '50%', border: '1px solid rgba(154,240,196,0.12)' }} />
        <div style={{ position: 'absolute', right: 60, bottom: -60, width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle, rgba(154,240,196,0.2) 0%, transparent 70%)' }} />

        <StatusBar />
        <div style={{ padding: '4px 20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
          <div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>Salom, 👋</div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>Aziz Karimov</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="bell" size={16} color="#fff" />
            </div>
          </div>
        </div>

        {/* Big balance */}
        <div style={{ textAlign: 'center', padding: '20px 20px 0', position: 'relative' }}>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)', marginBottom: 4 }}>Mening coin balans</div>
          <div style={{
            fontSize: 64, fontWeight: 600, letterSpacing: '-0.04em',
            fontFamily: 'var(--font-mono)', color: '#fff', lineHeight: 1,
          }}>{balance}</div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            padding: '4px 10px', marginTop: 10,
            background: 'rgba(34,197,94,0.18)', color: '#a7f3d0',
            borderRadius: 999, fontSize: 12, fontWeight: 500,
            fontFamily: 'var(--font-mono)',
          }}>
            <Icon name="arrowUp" size={11} stroke={2.4} /> +86 bugun
          </div>
        </div>

        {/* Level progress */}
        <div style={{ padding: '18px 20px 0', position: 'relative' }}>
          <div style={{
            background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: 14,
            border: '1px solid rgba(255,255,255,0.1)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  padding: '3px 9px', fontSize: 11, fontWeight: 600,
                  background: cur.bg, color: cur.color, borderRadius: 999,
                }}>● {cur.name}</span>
                <Icon name="arrowRight" size={11} color="rgba(255,255,255,0.5)" />
                <span style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.6)' }}>{next.name}</span>
              </div>
              <span style={{ fontSize: 11.5, color: '#9af0c4', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{Math.round(lvlPct)}%</span>
            </div>
            <div style={{ height: 7, background: 'rgba(255,255,255,0.1)', borderRadius: 999, overflow: 'hidden', marginBottom: 8 }}>
              <div style={{ width: `${lvlPct}%`, height: '100%', background: 'linear-gradient(90deg, #9af0c4 0%, #fff 100%)' }} />
            </div>
            <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.7)' }}>
              Yana <span className="mono" style={{ color: '#fff', fontWeight: 600 }}>{next.min - total}</span> coin → {next.name}
            </div>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', background: C.bg, padding: '14px 16px 100px' }}>
        {/* Stat row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
          {[
            { v: '32', l: 'Streak 🔥', c: C.warn },
            { v: '#1', l: 'Reyting 🏆', c: C.gold },
            { v: '9/14', l: 'Badge ⭐', c: C.primary },
          ].map((s, i) => (
            <div key={i} style={{
              padding: '14px 10px', background: '#fff', border: `1px solid ${C.border}`,
              borderRadius: 12, textAlign: 'center',
            }}>
              <div style={{ fontSize: 22, fontWeight: 600, fontFamily: 'var(--font-mono)', color: s.c, letterSpacing: '-0.02em' }}>{s.v}</div>
              <div style={{ fontSize: 10.5, color: C.text3, marginTop: 3 }}>{s.l}</div>
            </div>
          ))}
        </div>

        {/* Active challenge */}
        <div style={{
          padding: 14, background: 'linear-gradient(135deg, var(--gold-soft) 0%, #fff 100%)',
          border: `1px solid ${C.gold}30`, borderRadius: 14, marginBottom: 14,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <span style={{ fontSize: 22 }}>🏆</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>"May madhi" challenge</div>
              <div style={{ fontSize: 11, color: C.text3 }}>5 kun qoldi · +500 coin mukofot</div>
            </div>
            <Pill tone="gold" size="sm">72%</Pill>
          </div>
          <ProgressBar value={72} color={C.gold} height={6} />
        </div>

        {/* Badges row */}
        <div style={{ background: '#fff', border: `1px solid ${C.border}`, borderRadius: 14, padding: 14, marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Mening badge'larim</div>
            <a style={{ fontSize: 11, color: C.primary, fontWeight: 500 }}>Hammasi →</a>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
            {[
              { i: '🪙', e: true },
              { i: '💰', e: true },
              { i: '🤑', e: true },
              { i: '🔥', e: true },
              { i: '⭐', e: true },
              { i: '🎯', e: true },
              { i: '🌟', e: true },
              { i: '🏅', e: false },
              { i: '💪', e: false },
              { i: '🏆', e: false },
            ].map((b, i) => (
              <div key={i} style={{
                aspectRatio: '1', borderRadius: 10,
                background: b.e ? `linear-gradient(155deg, #fff 0%, ${C.primaryTint} 100%)` : C.surface2,
                border: `1px solid ${b.e ? C.primarySoft : C.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 20, filter: b.e ? 'none' : 'grayscale(1) opacity(0.4)',
              }}>{b.i}</div>
            ))}
          </div>
        </div>

        {/* Recent transactions */}
        <div style={{ background: '#fff', border: `1px solid ${C.border}`, borderRadius: 14 }}>
          <div style={{ padding: '14px 16px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>So'nggi tranzaksiyalar</div>
            <a style={{ fontSize: 11, color: C.primary, fontWeight: 500 }}>Tarix →</a>
          </div>
          {[
            { what: 'Faol ishtirok', who: 'Sardor A. · 14:24', amt: '+15', icon: 'teacher', c: C.success },
            { what: 'Streak bonus · 30 kun', who: 'Tizim · 09:00', amt: '+20', icon: 'flame', c: C.warn },
            { what: 'Essay: "My Future"', who: 'Vazifa · Kecha', amt: '+25', icon: 'book', c: C.success },
            { what: 'Eduphone naqshi', who: "Do'kon · Kecha", amt: '−40', icon: 'shop', c: C.danger },
          ].map((t, i) => (
            <div key={i} style={{
              padding: '11px 16px', display: 'flex', alignItems: 'center', gap: 11,
              borderTop: `1px solid ${C.border}`,
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                background: `${t.c}18`, color: t.c,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}><Icon name={t.icon} size={14} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.what}</div>
                <div style={{ fontSize: 10.5, color: C.text3 }}>{t.who}</div>
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-mono)', color: t.c }}>{t.amt}</div>
            </div>
          ))}
        </div>
      </div>

      <TabBar
        items={[
          { icon: 'home', label: 'Profil' },
          { icon: 'coin', label: 'Coin' },
          { icon: 'trophy', label: 'Reyting' },
          { icon: 'shop', label: "Do'kon" },
          { icon: 'book', label: 'Vazifa' },
        ]}
        active="Profil"
      />
    </Phone>
  );
};

Object.assign(window, { MobileSuperadmin, MobileAdmin, MobileTeacher, MobileStudent });
