// Student, Parent, Superadmin pages

// =================== STUDENT ===================
function StudentDashboard() {
  const me = STUDENTS[0]; // Aziz Karimov
  const myTx = RECENT_TX.filter(t => t.studentId === me.id).slice(0, 5);
  const myTasks = TASKS.filter(t => t.studentId === me.id);
  const g = GROUPS.find(g => g.id === me.group);

  return (
    <div className="content-narrow" style={{ maxWidth: 920 }}>
      <div className="page-head">
        <div>
          <div className="page-title">Salom, {me.firstName} 👋</div>
          <div className="page-sub">{g?.name}</div>
        </div>
      </div>

      {/* Big balance card */}
      <div className="glow-coin" style={{ marginBottom: 16 }}>
        <div className="spread" style={{ position: "relative", zIndex: 1 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", opacity: 0.7 }}>
              Sizning balansingiz
            </div>
            <div style={{ fontSize: 48, fontWeight: 600, letterSpacing: "-0.03em", marginTop: 6, lineHeight: 1, fontFeatureSettings: '"tnum"' }}>
              {me.coins}
            </div>
            <div className="row" style={{ gap: 8, marginTop: 12 }}>
              <span style={{ fontSize: 12, fontWeight: 550, padding: "4px 10px", background: "rgba(255,255,255,0.25)", borderRadius: 999 }}>
                Bu hafta +52
              </span>
              <span style={{ fontSize: 12, fontWeight: 550, padding: "4px 10px", background: "rgba(255,255,255,0.25)", borderRadius: 999 }}>
                <Icons.flame size={11} /> {me.streak} kun seriya
              </span>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", opacity: 0.7 }}>
              Reyting
            </div>
            <div style={{ fontSize: 36, fontWeight: 600, marginTop: 6, lineHeight: 1, fontFeatureSettings: '"tnum"' }}>
              #{me.rank}
            </div>
            <div style={{ fontSize: 12, opacity: 0.7, marginTop: 8 }}>
              Markaz bo'yicha
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 16 }}>
        <div className="card card-pad" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>Davomat</div>
          <div style={{ fontSize: 22, fontWeight: 600, marginTop: 6, color: "var(--success)" }}>{me.attendance}%</div>
        </div>
        <div className="card card-pad" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>Vazifa</div>
          <div style={{ fontSize: 22, fontWeight: 600, marginTop: 6 }}>{myTasks.filter(t => t.status === "approved").length}/{myTasks.length}</div>
        </div>
        <div className="card card-pad" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>Bu oy coin</div>
          <div style={{ fontSize: 22, fontWeight: 600, marginTop: 6, color: "var(--coin-2)" }}>+184</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 16 }}>
        <div className="card">
          <div className="card-head spread">
            <div>
              <div className="card-title">Coin tarixi</div>
              <div className="card-sub">Oxirgi tranzaksiyalar</div>
            </div>
            <button className="btn btn-subtle btn-sm">Hammasi</button>
          </div>
          <div>
            {myTx.map((t, i, arr) => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: t.amount > 0 ? "var(--coin-soft)" : "var(--danger-soft)",
                  color: t.amount > 0 ? "var(--coin-2)" : "var(--danger)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  {t.amount > 0 ? <Icons.coin size={14} /> : <Icons.shop size={14} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 550 }}>{t.note}</div>
                  <div style={{ fontSize: 11.5, color: "var(--text-3)" }}>{t.actor} · {t.time}</div>
                </div>
                <CoinPill amount={t.amount} signed />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-head"><div className="card-title">Vazifalarim</div></div>
          <div>
            {myTasks.map((t, i, arr) => (
              <div key={t.id} style={{ padding: "12px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
                <div className="spread" style={{ marginBottom: 6 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 550 }}>{t.title}</span>
                </div>
                <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
                  <CoinPill amount={`+${t.reward}`} />
                  {t.status === "pending" && <Badge kind="warning"><Icons.clock size={10} /> Kutilmoqda</Badge>}
                  {t.status === "approved" && <Badge kind="success"><Icons.check size={10} /> Qabul</Badge>}
                  {t.status === "rejected" && <Badge kind="danger"><Icons.x size={10} /> Rad</Badge>}
                  {t.deadline && <span className="muted" style={{ fontSize: 11 }}>· {t.deadline}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StudentLeaderboard() {
  const [scope, setScope] = React.useState("center");
  const [period, setPeriod] = React.useState("month");

  const sorted = [...STUDENTS].sort((a, b) => b.coins - a.coins);
  const me = STUDENTS[0];

  return (
    <div className="content-narrow" style={{ maxWidth: 760 }}>
      <div className="page-head">
        <div>
          <div className="page-title">Reyting</div>
          <div className="page-sub">Eng faol o'quvchilar</div>
        </div>
      </div>

      <div className="toolbar">
        <div className="seg">
          <button className={scope === "group" ? "on" : ""} onClick={() => setScope("group")}>Mening guruhim</button>
          <button className={scope === "center" ? "on" : ""} onClick={() => setScope("center")}>Markaz</button>
        </div>
        <div className="seg" style={{ marginLeft: "auto" }}>
          <button className={period === "week" ? "on" : ""} onClick={() => setPeriod("week")}>Hafta</button>
          <button className={period === "month" ? "on" : ""} onClick={() => setPeriod("month")}>Oy</button>
          <button className={period === "all" ? "on" : ""} onClick={() => setPeriod("all")}>Hammasi</button>
        </div>
      </div>

      {/* Top 3 podium */}
      <div className="card" style={{ marginBottom: 14 }}>
        <div style={{ padding: "22px 18px 26px" }}>
          <div className="row" style={{ alignItems: "flex-end", justifyContent: "center", gap: 18 }}>
            {[
              { s: sorted[1], h: 80, rank: 2,  medal: "🥈" },
              { s: sorted[0], h: 110, rank: 1, medal: "🥇" },
              { s: sorted[2], h: 65, rank: 3,  medal: "🥉" },
            ].map(({ s, h, rank, medal }) => (
              <div key={s.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, flex: 1, maxWidth: 130 }}>
                <Avatar name={s.fullName} size="lg" />
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>{s.fullName}</div>
                  <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 2 }}>{s.coins} coin</div>
                </div>
                <div style={{
                  width: "100%",
                  height: h,
                  borderRadius: "10px 10px 0 0",
                  background: rank === 1
                    ? "linear-gradient(180deg, var(--coin) 0%, var(--coin-2) 100%)"
                    : rank === 2
                    ? "linear-gradient(180deg, oklch(80% 0.02 90), oklch(70% 0.02 90))"
                    : "linear-gradient(180deg, oklch(75% 0.08 35), oklch(60% 0.1 35))",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#fff",
                  fontSize: 22, fontWeight: 700,
                  position: "relative",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)",
                }}>
                  <div style={{ position: "absolute", top: -22, fontSize: 22 }}>{medal}</div>
                  #{rank}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rest of list */}
      <div className="card" style={{ overflow: "hidden" }}>
        {sorted.slice(3).map((s, i) => {
          const isMe = s.id === me.id;
          return (
            <div key={s.id} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "11px 18px",
              borderBottom: i < sorted.length - 4 ? "1px solid var(--line)" : "none",
              background: isMe ? "var(--primary-soft)" : "transparent",
            }}>
              <div style={{
                width: 26, textAlign: "center",
                fontWeight: 600, color: "var(--text-3)",
                fontSize: 13, fontFeatureSettings: '"tnum"',
              }}>#{i + 4}</div>
              <Avatar name={s.fullName} size="sm" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: isMe ? 600 : 550 }}>
                  {s.fullName} {isMe && <span className="badge badge-primary" style={{ marginLeft: 6 }}>Siz</span>}
                </div>
                <div style={{ fontSize: 11.5, color: "var(--text-3)" }}>
                  {GROUPS.find(g => g.id === s.group)?.name}
                </div>
              </div>
              <CoinPill amount={s.coins} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StudentShop() {
  const me = STUDENTS[0];
  const [cat, setCat] = React.useState("all");
  const filtered = SHOP_ITEMS.filter(i => cat === "all" || i.category === cat);
  const cats = ["all", ...new Set(SHOP_ITEMS.map(i => i.category))];

  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Do'kon</div>
          <div className="page-sub">Coinlaringizni almashtiring</div>
        </div>
        <div style={{ marginLeft: "auto" }}>
          <CoinPill amount={me.coins} />
        </div>
      </div>

      <div className="row" style={{ marginBottom: 14, gap: 6, flexWrap: "wrap" }}>
        {cats.map(c => (
          <button
            key={c}
            className={`filter-chip ${cat === c ? "on" : ""}`}
            onClick={() => setCat(c)}
          >
            {c === "all" ? "Hammasi" : c}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
        {filtered.map(item => {
          const canBuy = me.coins >= item.price;
          return (
            <div key={item.id} className="card" style={{ padding: 0, overflow: "hidden", opacity: canBuy ? 1 : 0.6 }}>
              <div style={{
                aspectRatio: "1",
                background: `repeating-linear-gradient(45deg, var(--bg-2) 0 6px, var(--surface) 6px 12px)`,
                borderBottom: "1px solid var(--line)",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "var(--text-4)", fontSize: 10, fontFamily: "var(--font-mono)",
              }}>
                [ rasm ]
              </div>
              <div style={{ padding: 12 }}>
                <div style={{ fontSize: 12.5, fontWeight: 550, marginBottom: 3, minHeight: 32 }}>{item.name}</div>
                <div className="row" style={{ marginTop: 8, gap: 8 }}>
                  <CoinPill amount={item.price} />
                  <button className="btn btn-coin btn-sm" disabled={!canBuy} style={{ marginLeft: "auto" }}>
                    Olish
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// =================== PARENT ===================
function ParentDashboard() {
  const child = STUDENTS[0]; // Aziz
  const g = GROUPS.find(g => g.id === child.group);
  const myTx = RECENT_TX.filter(t => t.studentId === child.id);
  const today = new Date();
  const days = buildCalendar(today.getFullYear(), today.getMonth());
  const presentDays = days.filter(d => d?.status === "present").length;
  const totalDays = days.filter(d => d?.status && !d.isWeekend).length;

  return (
    <div className="content-narrow" style={{ maxWidth: 980 }}>
      <div className="page-head">
        <div>
          <div className="page-title">{child.fullName}</div>
          <div className="page-sub">{g?.name} · {child.grade}</div>
        </div>
        <div className="page-actions">
          <div className="seg">
            <button className="on">Aziz Karimov</button>
            <button>+ Farzand</button>
          </div>
        </div>
      </div>

      <div className="stat-grid">
        <Stat label="Joriy balans" value={child.coins} delta="+52" deltaDir="up" meta="bu hafta" icon={Icons.coin} />
        <Stat label="Davomat" value={`${child.attendance}%`} delta="+2%" deltaDir="up" meta={`${presentDays}/${totalDays} kun`} icon={Icons.check} />
        <Stat label="Reyting" value={`#${child.rank}`} meta="markaz bo'yicha" icon={Icons.trophy} />
        <Stat label="Seriya" value={`${child.streak} kun`} meta="ketma-ket" icon={Icons.flame} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16, marginBottom: 16 }}>
        <div className="card">
          <div className="card-head spread">
            <div>
              <div className="card-title">Coin tarixi</div>
              <div className="card-sub">Real-time · kim berdi, qachon, qancha</div>
            </div>
            <span className="badge badge-success"><span className="badge-dot"></span>Live</span>
          </div>
          <div>
            {myTx.map((t, i, arr) => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: t.amount > 0 ? "var(--coin-soft)" : "var(--danger-soft)",
                  color: t.amount > 0 ? "var(--coin-2)" : "var(--danger)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {t.amount > 0 ? <Icons.coin size={14} /> : <Icons.shop size={14} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 550 }}>{t.note}</div>
                  <div style={{ fontSize: 11.5, color: "var(--text-3)" }}>
                    {t.actor} · {t.time}
                  </div>
                </div>
                <CoinPill amount={t.amount} signed />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-head"><div className="card-title">Balans dinamikasi</div></div>
          <div style={{ padding: 18 }}>
            <LineChart data={STUDENT_BALANCE_HISTORY} height={150} color="oklch(62% 0.14 65)" />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-head spread">
          <div>
            <div className="card-title">Davomat — Noyabr 2025</div>
            <div className="card-sub">Vizual kalendar</div>
          </div>
          <div className="row" style={{ gap: 12 }}>
            <div className="row" style={{ gap: 5, fontSize: 11.5, color: "var(--text-2)" }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--success)" }}></span> Keldi
            </div>
            <div className="row" style={{ gap: 5, fontSize: 11.5, color: "var(--text-2)" }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--coin)" }}></span> Kech
            </div>
            <div className="row" style={{ gap: 5, fontSize: 11.5, color: "var(--text-2)" }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--danger)" }}></span> Kelmadi
            </div>
          </div>
        </div>
        <div style={{ padding: 18 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 5, marginBottom: 8 }}>
            {["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"].map(d => (
              <div key={d} style={{ textAlign: "center", fontSize: 10.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600, padding: "4px 0" }}>{d}</div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 5 }}>
            {days.map((d, i) => {
              if (!d) return <div key={i}></div>;
              const bg = d.status === "present" ? "var(--success-soft)"
                : d.status === "late" ? "var(--coin-soft)"
                : d.status === "absent" ? "var(--danger-soft)"
                : "var(--surface)";
              const color = d.status === "present" ? "var(--success)"
                : d.status === "late" ? "var(--coin-2)"
                : d.status === "absent" ? "var(--danger)"
                : "var(--text-3)";
              return (
                <div key={i} style={{
                  aspectRatio: "1",
                  background: bg,
                  border: d.isToday ? "2px solid var(--text)" : "1px solid transparent",
                  borderRadius: 8,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 12, fontWeight: 550,
                  color: color,
                  opacity: d.isFuture ? 0.4 : 1,
                  fontFeatureSettings: '"tnum"',
                }}>
                  {d.day}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head spread">
          <div>
            <div className="card-title">Haftalik hisobot</div>
            <div className="card-sub">Har dushanba ertalab Telegram orqali yuboriladi</div>
          </div>
          <Toggle defaultOn={true} />
        </div>
        <div className="card-pad">
          <div style={{ background: "var(--info-soft)", padding: 12, borderRadius: 10, fontSize: 12.5, color: "oklch(40% 0.08 240)", lineHeight: 1.6 }}>
            <strong>Keyingi hisobot:</strong> Dushanba, 25 Noyabr 09:00 · @yusupov_telegram'ga
          </div>
        </div>
      </div>
    </div>
  );
}

// =================== SUPERADMIN ===================
function SuperadminDashboard() {
  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Platforma boshqaruvi</div>
          <div className="page-sub">EduPulse · {ALL_TENANTS.length} ta faol markaz</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-sm"><Icons.export size={13} /> Hisobot</button>
          <button className="btn btn-primary btn-sm"><Icons.plus size={13} /> Yangi markaz</button>
        </div>
      </div>

      <div className="stat-grid">
        <Stat label="Jami markazlar" value={ALL_TENANTS.length} delta="+1" deltaDir="up" meta="bu oy" icon={Icons.building} />
        <Stat label="Jami o'quvchilar" value="1,028" delta="+47" deltaDir="up" meta="bu oy" icon={Icons.users} />
        <Stat label="MRR" value="18.7 mln" delta="+12%" deltaDir="up" meta="so'm/oy" icon={Icons.card} />
        <Stat label="Uptime" value="99.97%" meta="SLA: 99.9%" icon={Icons.shield} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16, marginBottom: 16 }}>
        <div className="card">
          <div className="card-head spread">
            <div>
              <div className="card-title">Platform aktivligi</div>
              <div className="card-sub">API requests / kun</div>
            </div>
            <span className="badge badge-success"><span className="badge-dot"></span>Healthy</span>
          </div>
          <div style={{ padding: 18 }}>
            <LineChart
              data={[
                { label: "Du", value: 142_000 },
                { label: "Se", value: 178_000 },
                { label: "Cho", value: 162_000 },
                { label: "Pa", value: 198_000 },
                { label: "Ju", value: 224_000 },
                { label: "Sha", value: 95_000 },
                { label: "Ya", value: 48_000 },
              ]}
              height={180}
              color="oklch(52% 0.08 195)"
            />
          </div>
        </div>

        <div className="card">
          <div className="card-head"><div className="card-title">Tizim holati</div></div>
          <div>
            {[
              { name: "API Gateway",   status: "operational", value: "47ms" },
              { name: "PostgreSQL",     status: "operational", value: "12ms" },
              { name: "Redis Cache",    status: "operational", value: "1ms" },
              { name: "WebSocket",      status: "operational", value: "623 ulanish" },
              { name: "BullMQ Queue",   status: "operational", value: "0 retry" },
              { name: "Telegram Bot",   status: "degraded",    value: "yuborish sekin" },
            ].map((s, i, arr) => (
              <div key={i} style={{ display: "flex", alignItems: "center", padding: "11px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
                <span style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: s.status === "operational" ? "var(--success)" : "var(--coin)",
                  marginRight: 10,
                }}></span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 550 }}>{s.name}</div>
                </div>
                <span className="mono muted" style={{ fontSize: 11 }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <div className="card-head spread">
          <div>
            <div className="card-title">Barcha markazlar</div>
            <div className="card-sub">Multi-tenant — RLS izolyatsiya</div>
          </div>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Markaz</th>
              <th>O'quvchi</th>
              <th>O'qituvchi</th>
              <th>Tarif</th>
              <th>MRR</th>
              <th>Holat</th>
              <th style={{ width: 80 }}></th>
            </tr>
          </thead>
          <tbody>
            {ALL_TENANTS.map(t => (
              <tr key={t.id}>
                <td>
                  <div className="cell-name">
                    <div className="avatar avatar-sm avatar-c1" style={{ borderRadius: 8 }}>
                      {t.name.split(" ")[0].slice(0, 2).toUpperCase()}
                    </div>
                    <div className="cell-name-text">
                      <div className="cell-name-primary">{t.name}</div>
                      <div className="cell-name-meta">{t.name.toLowerCase().replace(/[^a-z]/g, "-").slice(0, 18)}.edupulse.uz</div>
                    </div>
                  </div>
                </td>
                <td>{t.students}</td>
                <td>{t.teachers}</td>
                <td>
                  <Badge kind={t.plan === "Enterprise" ? "primary" : t.plan === "Premium" ? "coin" : ""}>
                    {t.plan}
                  </Badge>
                </td>
                <td style={{ fontFeatureSettings: '"tnum"', fontWeight: 550 }}>
                  {(t.mrr / 1_000_000).toFixed(1)} mln
                </td>
                <td>
                  <Badge kind={t.status === "active" ? "success" : "warning"}>
                    <span className="badge-dot"></span>
                    {t.status === "active" ? "Faol" : "Sinov"}
                  </Badge>
                </td>
                <td>
                  <button className="btn btn-ghost btn-sm">Kirish</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SuperadminAudit() {
  const logs = [
    { actor: "Aziza Karimova", role: "teacher", action: "coin.give",   entity: "Aziz Karimov +15 coin",     ip: "84.54.106.12", time: "5 min" },
    { actor: "Bilim Ziyo Admin", role: "admin", action: "user.create",  entity: "Yangi o'quvchi: Karim S.",  ip: "84.54.106.18", time: "12 min" },
    { actor: "Sherzod Tolipov", role: "teacher", action: "task.approve", entity: "Test 95/100 → +20 coin",   ip: "213.230.74.5",  time: "1 soat" },
    { actor: "Aziza Karimova", role: "teacher", action: "attendance.mark", entity: "IELTS A1 (14 ta)",       ip: "84.54.106.12", time: "2 soat" },
    { actor: "System", role: "system", action: "notification.send",     entity: "Haftalik hisobot · 247 ta", ip: "—",            time: "1 kun" },
    { actor: "Superadmin", role: "superadmin", action: "tenant.access", entity: "Bilim Ziyo (support)",    ip: "176.221.110.4", time: "2 kun" },
  ];
  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Audit Log</div>
          <div className="page-sub">Append-only · hech qachon o'chirilmaydi</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-sm"><Icons.filter size={13} /> Filtr</button>
          <button className="btn btn-ghost btn-sm"><Icons.export size={13} /> Eksport</button>
        </div>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Kim</th>
              <th>Amal</th>
              <th>Tafsilot</th>
              <th>IP</th>
              <th>Vaqt</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l, i) => (
              <tr key={i}>
                <td>
                  <div className="cell-name">
                    <Avatar name={l.actor} size="sm" />
                    <div className="cell-name-text">
                      <div className="cell-name-primary">{l.actor}</div>
                      <div className="cell-name-meta">{l.role}</div>
                    </div>
                  </div>
                </td>
                <td><span className="mono" style={{ color: "var(--primary-2)" }}>{l.action}</span></td>
                <td>{l.entity}</td>
                <td><span className="mono muted">{l.ip}</span></td>
                <td className="muted">{l.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

Object.assign(window, {
  StudentDashboard, StudentLeaderboard, StudentShop,
  ParentDashboard,
  SuperadminDashboard, SuperadminAudit,
});
