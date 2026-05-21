// Gamification pages: Admin (levels, badges, challenges) + Student (my level, badges, challenges)

// ===================== ADMIN GAMIFICATION =====================

function AdminGamification() {
  const [tab, setTab] = React.useState("levels");

  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Gamification</div>
          <div className="page-sub">Levellar, badge'lar va challenge'larni boshqarish</div>
        </div>
      </div>

      <div className="seg" style={{ marginBottom: 16 }}>
        <button onClick={() => setTab("levels")}     className={tab === "levels" ? "on" : ""}>Levellar</button>
        <button onClick={() => setTab("badges")}     className={tab === "badges" ? "on" : ""}>Badge'lar</button>
        <button onClick={() => setTab("challenges")} className={tab === "challenges" ? "on" : ""}>Challenge'lar</button>
      </div>

      {tab === "levels"     && <AdminGamificationLevels />}
      {tab === "badges"     && <AdminGamificationBadges />}
      {tab === "challenges" && <AdminGamificationChallenges />}
    </div>
  );
}

function AdminGamificationLevels() {
  const [edit, setEdit] = React.useState(null);
  const toast = useToast();

  const distribution = LEVELS.map(L => {
    const count = STUDENTS.filter(s => {
      const { current } = getLevelFor(s.coins);
      return current.level === L.level;
    }).length;
    return { label: L.name, value: count, color: L.color };
  });

  return (
    <>
      <div className="card" style={{ marginBottom: 16, overflow: "hidden" }}>
        <div className="card-head spread">
          <div>
            <div className="card-title">Level konfiguratsiyasi</div>
            <div className="card-sub">{LEVELS.length} ta level · har birini tahrirlash mumkin</div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => setEdit({ level: LEVELS.length + 1, name: "", minCoins: 0, color: "#888", icon: "⭐", desc: "" })}>
            <Icons.plus size={13} /> Yangi level
          </button>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Nomi</th>
              <th>Min coin</th>
              <th>Tavsif</th>
              <th>Ikon</th>
              <th>O'quvchilar</th>
              <th style={{ width: 50 }}></th>
            </tr>
          </thead>
          <tbody>
            {LEVELS.map(L => {
              const studentsHere = STUDENTS.filter(s => getLevelFor(s.coins).current.level === L.level).length;
              return (
                <tr key={L.level} style={{ cursor: "pointer" }} onClick={() => setEdit({ ...L })}>
                  <td><span style={{ fontWeight: 600, fontFeatureSettings: '"tnum"' }}>{L.level}</span></td>
                  <td>
                    <span className="level-pill" style={{ background: L.color, color: "#1a1a1a" }}>
                      <span>{L.icon}</span> {L.name}
                    </span>
                  </td>
                  <td style={{ fontFeatureSettings: '"tnum"', fontWeight: 550 }}>{L.minCoins}</td>
                  <td className="muted">{L.desc}</td>
                  <td style={{ fontSize: 20 }}>{L.icon}</td>
                  <td>{studentsHere} ta</td>
                  <td><button className="btn btn-subtle btn-icon btn-sm" onClick={e => { e.stopPropagation(); setEdit({ ...L }); }}><Icons.edit size={13} /></button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="card-head"><div className="card-title">O'quvchilar taqsimoti</div><div className="card-sub">Joriy balansga ko'ra</div></div>
        <div style={{ padding: "22px 18px 16px" }}>
          <BarChart data={distribution} height={170} />
        </div>
      </div>

      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.name ? `Level: ${edit.name}` : "Yangi level"}
        sub="Min coin, nom va ikon"
        width={460}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setEdit(null)}>Bekor</button>
            <button className="btn btn-primary" onClick={() => { toast({ message: "Level saqlandi" }); setEdit(null); }}>
              <Icons.check size={13} /> Saqlash
            </button>
          </>
        }
      >
        {edit && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="field"><label className="field-label">Level raqami</label><input className="input" type="number" defaultValue={edit.level} /></div>
              <div className="field"><label className="field-label">Min coin</label><input className="input" type="number" defaultValue={edit.minCoins} /></div>
            </div>
            <div className="field"><label className="field-label">Nomi</label><input className="input" defaultValue={edit.name} placeholder="Gold" /></div>
            <div className="field"><label className="field-label">Tavsif</label><input className="input" defaultValue={edit.desc} placeholder="Yetuk talaba" /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="field"><label className="field-label">Ikon (emoji)</label><input className="input" defaultValue={edit.icon} maxLength={2} /></div>
              <div className="field"><label className="field-label">Rang</label><input className="input" type="color" defaultValue={edit.color} style={{ height: 38, padding: 4 }} /></div>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}

function AdminGamificationBadges() {
  const [edit, setEdit] = React.useState(null);
  const [showCreate, setShowCreate] = React.useState(false);
  const toast = useToast();

  const cats = [
    { id: "attendance", label: "Davomat",  color: "var(--success)" },
    { id: "coin",       label: "Coin",     color: "var(--coin-2)" },
    { id: "task",       label: "Vazifa",   color: "var(--primary-2)" },
    { id: "special",    label: "Maxsus",   color: "oklch(55% 0.14 290)" },
  ];
  const catLabel = id => cats.find(c => c.id === id)?.label || id;
  const catKind = id => ({ attendance: "success", coin: "coin", task: "primary", special: "info" })[id];

  return (
    <>
      <div className="row" style={{ marginBottom: 14, justifyContent: "flex-end" }}>
        <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>
          <Icons.plus size={13} /> Yangi badge yaratish
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
        {BADGES.map(b => (
          <div key={b.id} className="badge-card" onClick={() => setEdit({ ...b })}>
            <div className="badge-emoji">{b.icon}</div>
            <div className="badge-name">{b.name}</div>
            <div className="badge-cond">{b.condition}</div>
            <div className="row" style={{ justifyContent: "center", gap: 6, marginTop: 8 }}>
              <Badge kind={catKind(b.category)}>{catLabel(b.category)}</Badge>
            </div>
            <div className="badge-counter">{b.earned} / {b.total} o'quvchi</div>
            <div className="row" style={{ justifyContent: "center", gap: 4, marginTop: 10 }}>
              <button className="btn btn-subtle btn-icon btn-sm" onClick={e => { e.stopPropagation(); setEdit({ ...b }); }}>
                <Icons.edit size={13} />
              </button>
              <button className="btn btn-subtle btn-icon btn-sm" onClick={e => { e.stopPropagation(); toast({ message: "Badge o'chirildi" }); }}>
                <Icons.trash size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <BadgeEditModal
        badge={edit || (showCreate ? { name: "", icon: "🏅", category: "coin", condition: "", conditionType: "total_coins", threshold: 50 } : null)}
        onClose={() => { setEdit(null); setShowCreate(false); }}
        isNew={showCreate}
        toast={toast}
      />
    </>
  );
}

function BadgeEditModal({ badge, onClose, isNew, toast }) {
  if (!badge) return null;
  return (
    <Modal
      open={!!badge}
      onClose={onClose}
      title={isNew ? "Yangi badge" : `Badge: ${badge.name}`}
      sub="Shartlar va ko'rinish"
      width={480}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Bekor</button>
          <button className="btn btn-primary" onClick={() => { toast({ message: isNew ? "Badge yaratildi" : "Badge yangilandi" }); onClose(); }}>
            <Icons.check size={13} /> Saqlash
          </button>
        </>
      }
    >
      <div className="row" style={{ gap: 14, marginBottom: 14, padding: 16, background: "var(--bg-2)", borderRadius: 12 }}>
        <div style={{ fontSize: 56, lineHeight: 1 }}>{badge.icon}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{badge.name || "Badge nomi"}</div>
          <div className="muted" style={{ fontSize: 12, marginTop: 3 }}>{badge.condition || "Shart ko'rinishi"}</div>
        </div>
      </div>

      <div className="field"><label className="field-label">Nomi</label><input className="input" defaultValue={badge.name} placeholder="Ishchan" /></div>
      <div className="field"><label className="field-label">Tavsif / shart</label><input className="input" defaultValue={badge.condition} placeholder="10 kun ketma-ket keldi" /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="field">
          <label className="field-label">Kategoriya</label>
          <select className="select" defaultValue={badge.category}>
            <option value="attendance">Davomat</option>
            <option value="coin">Coin</option>
            <option value="task">Vazifa</option>
            <option value="special">Maxsus</option>
          </select>
        </div>
        <div className="field"><label className="field-label">Ikon (emoji)</label><input className="input" defaultValue={badge.icon} maxLength={2} /></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="field">
          <label className="field-label">Shart turi</label>
          <select className="select" defaultValue={badge.conditionType || "total_coins"}>
            <option value="streak">Ketma-ket kunlar (streak)</option>
            <option value="total_coins">Jami coin yig'ish</option>
            <option value="tasks_completed">Vazifa bajarish</option>
            <option value="rank">Reyting o'rni</option>
            <option value="manual">Qo'lda berish</option>
          </select>
        </div>
        <div className="field">
          <label className="field-label">Shart qiymati</label>
          <input className="input" type="number" defaultValue={badge.threshold} />
        </div>
      </div>
    </Modal>
  );
}

function AdminGamificationChallenges() {
  const [showCreate, setShowCreate] = React.useState(false);
  const [showPast, setShowPast] = React.useState(false);
  const toast = useToast();

  return (
    <>
      <div className="row" style={{ marginBottom: 14, justifyContent: "space-between" }}>
        <div className="row" style={{ gap: 8 }}>
          <span className="badge badge-success"><span className="badge-dot pulse-dot"></span>{CHALLENGES.length} ta faol</span>
          <span className="badge">{PAST_CHALLENGES.length} ta yakunlangan</span>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>
          <Icons.plus size={13} /> Yangi challenge
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14, marginBottom: 18 }}>
        {CHALLENGES.map(ch => {
          const top5 = [...STUDENTS].sort((a, b) => b.coins - a.coins).slice(0, 5);
          const rewardBadge = BADGES.find(b => b.id === ch.rewardBadge);
          return (
            <div key={ch.id} className="challenge-card">
              <div className="row" style={{ gap: 10, marginBottom: 10 }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 10,
                  background: "var(--primary-soft)", color: "var(--primary-2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Icons.trophy size={17} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{ch.name}</div>
                  <div className="muted" style={{ fontSize: 11.5, marginTop: 2 }}>{ch.description}</div>
                </div>
              </div>

              <div className="row" style={{ gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                <Badge kind={ch.type === "weekly" ? "info" : "primary"}>{ch.type === "weekly" ? "Haftalik" : "Oylik"}</Badge>
                <CoinPill amount={`+${ch.reward}`} />
                {rewardBadge && <span className="badge badge-coin">{rewardBadge.icon} {rewardBadge.name}</span>}
              </div>

              <div style={{ marginBottom: 10 }}>
                <div className="spread" style={{ fontSize: 11.5, color: "var(--text-3)", marginBottom: 5 }}>
                  <span>{ch.startDate} → {ch.endDate}</span>
                  <span style={{ fontWeight: 600, color: ch.daysLeft <= 3 ? "var(--danger)" : "var(--text-2)" }}>
                    {ch.daysLeft} kun qoldi
                  </span>
                </div>
                <div className="progress-thick"><div style={{ width: `${ch.progress}%` }} /></div>
              </div>

              <div style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600, marginBottom: 6 }}>
                Top-5 ishtirokchilar
              </div>
              <div style={{ display: "grid", gap: 4 }}>
                {top5.map((s, i) => (
                  <div key={s.id} className="row" style={{ gap: 8, fontSize: 12.5 }}>
                    <span style={{ width: 18, color: i === 0 ? "var(--coin-2)" : "var(--text-3)", fontWeight: 700, fontFeatureSettings: '"tnum"' }}>#{i + 1}</span>
                    <Avatar name={s.fullName} size="sm" />
                    <span style={{ flex: 1, fontWeight: 550 }}>{s.fullName}</span>
                    <CoinPill amount={s.coins} />
                  </div>
                ))}
              </div>

              <div className="row" style={{ gap: 6, marginTop: 12 }}>
                <button className="btn btn-ghost btn-sm" style={{ flex: 1 }}>
                  <Icons.edit size={12} /> Tahrirlash
                </button>
                <button className="btn btn-danger-soft btn-sm" onClick={() => toast({ message: "Challenge to'xtatildi" })}>
                  <Icons.x size={12} /> To'xtatish
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-head spread" style={{ cursor: "pointer" }} onClick={() => setShowPast(!showPast)}>
          <div>
            <div className="card-title">Yakunlangan challenge'lar</div>
            <div className="card-sub">{PAST_CHALLENGES.length} ta · oxirgi 3 oy</div>
          </div>
          <button className="btn btn-subtle btn-icon btn-sm">
            {showPast ? <Icons.arrowUp size={13} /> : <Icons.arrowDown size={13} />}
          </button>
        </div>
        {showPast && (
          <table className="table">
            <thead>
              <tr><th>Nomi</th><th>G'olib</th><th>Mukofot</th><th>Tugagan</th></tr>
            </thead>
            <tbody>
              {PAST_CHALLENGES.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 550 }}>{p.name}</td>
                  <td>
                    <div className="cell-name">
                      <Avatar name={p.winner} size="sm" />
                      <span style={{ fontSize: 13, fontWeight: 550 }}>{p.winner}</span>
                    </div>
                  </td>
                  <td><CoinPill amount={`+${p.reward}`} /></td>
                  <td className="muted">{p.endDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Yangi challenge"
        sub="Davriy musobaqa yarating"
        width={520}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Bekor</button>
            <button className="btn btn-primary" onClick={() => { toast({ message: "Challenge yaratildi" }); setShowCreate(false); }}>
              <Icons.check size={13} /> Yaratish
            </button>
          </>
        }
      >
        <div className="field"><label className="field-label">Challenge nomi</label><input className="input" placeholder="Haftalik sprint" /></div>
        <div className="field"><label className="field-label">Tavsif</label><textarea className="textarea" placeholder="Bir hafta ichida eng ko'p coin yig'gan o'quvchi" /></div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="field">
            <label className="field-label">Davr turi</label>
            <select className="select"><option>Haftalik</option><option>Oylik</option><option>Bir martalik</option></select>
          </div>
          <div className="field">
            <label className="field-label">Metrika</label>
            <select className="select">
              <option value="most_coins">Eng ko'p coin</option>
              <option value="perfect_attendance">100% davomat</option>
              <option value="tasks_completed">Eng ko'p vazifa</option>
              <option value="best_streak">Eng uzun seriya</option>
            </select>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="field"><label className="field-label">Boshlanish</label><input className="input" type="date" defaultValue="2025-01-15" /></div>
          <div className="field"><label className="field-label">Tugash</label><input className="input" type="date" defaultValue="2025-01-22" /></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="field"><label className="field-label">Coin mukofoti</label><input className="input" type="number" defaultValue="50" /></div>
          <div className="field">
            <label className="field-label">Badge mukofoti</label>
            <select className="select"><option value="">Yo'q</option>{BADGES.map(b => <option key={b.id} value={b.id}>{b.icon} {b.name}</option>)}</select>
          </div>
        </div>
      </Modal>
    </>
  );
}

// ===================== STUDENT GAMIFICATION =====================

function StudentGamification() {
  const me = STUDENTS[0];
  const { current, next } = getLevelFor(me.coins);
  const progress = next
    ? Math.round(((me.coins - current.minCoins) / (next.minCoins - current.minCoins)) * 100)
    : 100;
  const toGo = next ? next.minCoins - me.coins : 0;

  // Mock per-student earned badges (first 5 earned)
  const earnedBadgeIds = ["b1", "b3", "b4", "b6", "b8"];

  const cats = [
    { id: "attendance", label: "Davomat" },
    { id: "coin",       label: "Coin" },
    { id: "task",       label: "Vazifa" },
    { id: "special",    label: "Maxsus" },
  ];
  const [catFilter, setCatFilter] = React.useState("all");
  const visibleBadges = BADGES.filter(b => catFilter === "all" || b.category === catFilter);

  return (
    <div className="content-narrow" style={{ maxWidth: 980 }}>
      <div className="page-head">
        <div>
          <div className="page-title">Yutuqlarim</div>
          <div className="page-sub">Levellar, badge'lar va challenge'lar</div>
        </div>
      </div>

      {/* Hero level card */}
      <div className="glow-level" style={{ marginBottom: 16 }}>
        <div style={{ position: "relative", zIndex: 1, display: "grid", gridTemplateColumns: "1fr auto", gap: 22, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", opacity: 0.7 }}>
              Joriy level
            </div>
            <div className="row" style={{ gap: 14, marginTop: 8 }}>
              <div style={{ fontSize: 56, lineHeight: 1 }}>{current.icon}</div>
              <div>
                <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.05 }}>{current.name}</div>
                <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>{current.desc}</div>
              </div>
            </div>

            {next ? (
              <div style={{ marginTop: 18 }}>
                <div className="spread" style={{ fontSize: 12.5, marginBottom: 6, opacity: 0.9 }}>
                  <span style={{ fontFeatureSettings: '"tnum"' }}>{me.coins} / {next.minCoins} coin</span>
                  <span>{next.icon} {next.name} levelgacha <strong>{toGo}</strong> coin</span>
                </div>
                <div style={{ background: "rgba(255,255,255,0.18)", borderRadius: 999, height: 10, overflow: "hidden" }}>
                  <div style={{
                    width: `${progress}%`,
                    height: "100%",
                    background: "linear-gradient(90deg, var(--coin), var(--accent))",
                    borderRadius: 999,
                    transition: "width 0.6s ease-out",
                  }} />
                </div>
              </div>
            ) : (
              <div style={{ marginTop: 18, fontSize: 13, opacity: 0.9 }}>
                🎉 Eng yuqori levelga yetdingiz!
              </div>
            )}
          </div>

          <div style={{
            background: "rgba(255,255,255,0.15)",
            borderRadius: 18,
            padding: "16px 22px",
            textAlign: "center",
            backdropFilter: "blur(6px)",
          }}>
            <div style={{ fontSize: 42 }}>🔥</div>
            <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1, marginTop: 4, fontFeatureSettings: '"tnum"' }}>
              {me.streak}
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", opacity: 0.8, marginTop: 4 }}>
              kun seriya
            </div>
          </div>
        </div>
      </div>

      {/* Active challenges */}
      <div style={{ marginBottom: 16 }}>
        <div className="card-title" style={{ marginBottom: 10 }}>Faol challenge'lar</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
          {CHALLENGES.map(ch => {
            const rewardBadge = BADGES.find(b => b.id === ch.rewardBadge);
            return (
              <div key={ch.id} className="challenge-card">
                <div className="row" style={{ gap: 10, marginBottom: 8 }}>
                  <div style={{ fontSize: 24 }}>🏆</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600 }}>{ch.name}</div>
                    <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>{ch.daysLeft} kun qoldi</div>
                  </div>
                </div>
                <div className="row" style={{ gap: 5, flexWrap: "wrap", marginBottom: 10 }}>
                  <CoinPill amount={`+${ch.reward}`} />
                  {rewardBadge && <span className="badge badge-coin">{rewardBadge.icon} {rewardBadge.name}</span>}
                </div>
                <div className="progress-thick"><div style={{ width: `${ch.progress}%` }} /></div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Badges */}
      <div className="row" style={{ marginBottom: 12, gap: 6, flexWrap: "wrap" }}>
        <span className="card-title" style={{ marginRight: 8 }}>Badge'lar</span>
        <button className={`filter-chip ${catFilter === "all" ? "on" : ""}`} onClick={() => setCatFilter("all")}>Hammasi ({BADGES.length})</button>
        {cats.map(c => (
          <button key={c.id} className={`filter-chip ${catFilter === c.id ? "on" : ""}`} onClick={() => setCatFilter(c.id)}>
            {c.label} ({BADGES.filter(b => b.category === c.id).length})
          </button>
        ))}
        <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text-3)", fontWeight: 550 }}>
          {earnedBadgeIds.length} / {BADGES.length} olindi
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 }}>
        {visibleBadges.map(b => {
          const owned = earnedBadgeIds.includes(b.id);
          return (
            <div key={b.id} className={`badge-card ${owned ? "" : "locked"}`}>
              <div className="badge-emoji">{owned ? b.icon : "🔒"}</div>
              <div className="badge-name">{owned ? b.name : "???"}</div>
              <div className="badge-cond">{b.condition}</div>
              {owned && <div className="badge-counter">Olingan</div>}
            </div>
          );
        })}
      </div>

      {/* All levels reference */}
      <div className="card" style={{ marginTop: 18, overflow: "hidden" }}>
        <div className="card-head">
          <div className="card-title">Barcha levellar</div>
          <div className="muted" style={{ marginLeft: "auto", fontSize: 12 }}>Sizning yo'lingiz</div>
        </div>
        <div style={{ display: "flex", padding: 16, gap: 8, overflowX: "auto" }}>
          {LEVELS.map(L => {
            const passed = me.coins >= L.minCoins;
            const isCurrent = L.level === current.level;
            return (
              <div key={L.level} style={{
                flex: "0 0 130px",
                padding: 14,
                background: isCurrent ? "var(--primary-soft)" : passed ? "var(--bg-2)" : "var(--surface)",
                border: "1.5px solid",
                borderColor: isCurrent ? "var(--primary)" : passed ? "transparent" : "var(--border)",
                borderRadius: 12,
                textAlign: "center",
                opacity: passed ? 1 : 0.55,
              }}>
                <div style={{ fontSize: 28, lineHeight: 1 }}>{L.icon}</div>
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 6 }}>{L.name}</div>
                <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 3, fontFeatureSettings: '"tnum"' }}>
                  {L.minCoins}+ coin
                </div>
                {isCurrent && <Badge kind="primary" style={{ marginTop: 6 }}>Siz shu yerda</Badge>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, {
  AdminGamification, StudentGamification,
});
