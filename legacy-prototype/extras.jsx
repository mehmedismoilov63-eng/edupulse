// Additional pages: Student details, Parent sub-pages, Superadmin sub-pages
// + Shared modals: Student/Teacher/Group detail, Notifications, Profile

// ===================== STUDENT EXTRAS =====================

function StudentHistory() {
  const me = STUDENTS[0];
  const [filter, setFilter] = React.useState("all"); // all, earned, spent
  const all = [...RECENT_TX, ...RECENT_TX.map((t, i) => ({ ...t, id: t.id + "_b", time: "Kecha " + (10 + i) + ":15" }))]
    .filter(t => t.studentId === me.id || Math.random() > 0.5)
    .slice(0, 18);
  const filtered = all.filter(t => {
    if (filter === "earned") return t.amount > 0;
    if (filter === "spent") return t.amount < 0;
    return true;
  });

  const earned = all.filter(t => t.amount > 0).reduce((a, b) => a + b.amount, 0);
  const spent = all.filter(t => t.amount < 0).reduce((a, b) => a + Math.abs(b.amount), 0);

  return (
    <div className="content-narrow" style={{ maxWidth: 800 }}>
      <div className="page-head">
        <div>
          <div className="page-title">Coin tarixi</div>
          <div className="page-sub">Barcha tranzaksiyalar — kim berdi, qachon, qancha</div>
        </div>
      </div>

      <div className="stat-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <Stat label="Joriy balans" value={me.coins} icon={Icons.coin} />
        <Stat label="Jami olingan" value={`+${earned}`} icon={Icons.arrowUp} />
        <Stat label="Jami sarflangan" value={`-${spent}`} icon={Icons.arrowDown} />
      </div>

      <div className="toolbar">
        <div className="seg">
          <button className={filter === "all" ? "on" : ""} onClick={() => setFilter("all")}>Hammasi</button>
          <button className={filter === "earned" ? "on" : ""} onClick={() => setFilter("earned")}>Olingan</button>
          <button className={filter === "spent" ? "on" : ""} onClick={() => setFilter("spent")}>Sarflangan</button>
        </div>
        <button className="btn btn-ghost btn-sm" style={{ marginLeft: "auto" }}>
          <Icons.export size={13} /> Yuklash
        </button>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        {filtered.map((t, i, arr) => (
          <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: t.amount > 0 ? "var(--coin-soft)" : "var(--danger-soft)",
              color: t.amount > 0 ? "var(--coin-2)" : "var(--danger)",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              {t.amount > 0 ? <Icons.coin size={15} /> : <Icons.shop size={15} />}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 550 }}>{t.note}</div>
              <div style={{ fontSize: 11.5, color: "var(--text-3)" }}>{t.actor} · {t.time}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <CoinPill amount={t.amount} signed />
              <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 3 }}>balans: {t.balance}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StudentTasks() {
  const me = STUDENTS[0];
  const all = [...TASKS, ...TASKS.map((t, i) => ({ ...t, id: t.id + "_2", status: i % 2 ? "approved" : "pending" }))]
    .filter(t => t.studentId === me.id || true).slice(0, 8);
  const [tab, setTab] = React.useState("active");
  const active = all.filter(t => t.status === "pending");
  const done = all.filter(t => t.status === "approved");
  const view = tab === "active" ? active : done;

  return (
    <div className="content-narrow" style={{ maxWidth: 800 }}>
      <div className="page-head">
        <div>
          <div className="page-title">Vazifalarim</div>
          <div className="page-sub">{active.length} ta faol · {done.length} ta bajarilgan</div>
        </div>
      </div>

      <div className="seg" style={{ marginBottom: 14 }}>
        <button className={tab === "active" ? "on" : ""} onClick={() => setTab("active")}>
          Faol ({active.length})
        </button>
        <button className={tab === "done" ? "on" : ""} onClick={() => setTab("done")}>
          Bajarilgan ({done.length})
        </button>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {view.map(t => (
          <div key={t.id} className="card" style={{ padding: 16 }}>
            <div className="row" style={{ alignItems: "flex-start", gap: 14 }}>
              <div style={{
                width: 38, height: 38, borderRadius: 10,
                background: t.status === "approved" ? "var(--success-soft)" : "var(--primary-soft)",
                color: t.status === "approved" ? "var(--success)" : "var(--primary-2)",
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                {t.status === "approved" ? <Icons.check size={16} /> : <Icons.task size={16} />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{t.title}</div>
                <div style={{ fontSize: 12, color: "var(--text-3)", marginBottom: 10 }}>
                  {t.teacher} · {t.deadline || "muddat yo'q"}
                </div>
                <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
                  <CoinPill amount={`+${t.reward}`} />
                  {t.status === "pending" && <Badge kind="warning"><Icons.clock size={10} /> Kutilmoqda</Badge>}
                  {t.status === "approved" && <Badge kind="success"><Icons.check size={10} /> Bajarilgan</Badge>}
                  {t.deadline && t.status === "pending" && <span className="muted" style={{ fontSize: 11.5 }}>· {t.deadline}</span>}
                </div>
              </div>
              {t.status === "pending" && (
                <button className="btn btn-primary btn-sm">Bajardim</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ===================== PARENT EXTRAS =====================

function ParentCoinHistory() {
  return (
    <div className="content-narrow" style={{ maxWidth: 800 }}>
      <div className="page-head">
        <div>
          <div className="page-title">Aziz Karimovning coin tarixi</div>
          <div className="page-sub">Real-time · har bir tranzaksiyaning tafsiloti</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-sm"><Icons.export size={13} /> Yuklash</button>
        </div>
      </div>
      <StudentHistory />
    </div>
  );
}

function ParentAttendancePage() {
  const child = STUDENTS[0];
  const today = new Date();
  const [month, setMonth] = React.useState(today.getMonth());
  const days = buildCalendar(today.getFullYear(), month);
  const monthName = ["Yanvar","Fevral","Mart","Aprel","May","Iyun","Iyul","Avgust","Sentyabr","Oktyabr","Noyabr","Dekabr"][month];

  const present = days.filter(d => d?.status === "present").length;
  const late = days.filter(d => d?.status === "late").length;
  const absent = days.filter(d => d?.status === "absent").length;
  const total = present + late + absent;

  return (
    <div className="content-narrow" style={{ maxWidth: 880 }}>
      <div className="page-head">
        <div>
          <div className="page-title">Davomat</div>
          <div className="page-sub">{child.fullName} · oylik tafsilot</div>
        </div>
        <div className="page-actions">
          <div className="row" style={{ gap: 4 }}>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setMonth(Math.max(0, month - 1))}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>
            <span style={{ fontSize: 13, fontWeight: 550, minWidth: 100, textAlign: "center" }}>{monthName} 2025</span>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setMonth(Math.min(11, month + 1))}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
          </div>
        </div>
      </div>

      <div className="stat-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        <Stat label="Keldi" value={present} meta={`${Math.round(present/total*100)}% kunlar`} icon={Icons.check} />
        <Stat label="Kech keldi" value={late} icon={Icons.clock} />
        <Stat label="Kelmadi" value={absent} icon={Icons.x} />
        <Stat label="Davomat" value={`${Math.round((present+late*0.5)/total*100)}%`} icon={Icons.chart} />
      </div>

      <div className="card">
        <div className="card-head spread">
          <div>
            <div className="card-title">{monthName} kalendari</div>
            <div className="card-sub">Har kuni tafsilot uchun bosing</div>
          </div>
          <div className="row" style={{ gap: 12 }}>
            {[
              ["Keldi", "var(--success)"],
              ["Kech", "var(--coin)"],
              ["Kelmadi", "var(--danger)"],
            ].map(([l, c]) => (
              <div key={l} className="row" style={{ gap: 5, fontSize: 11.5, color: "var(--text-2)" }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: c }}></span> {l}
              </div>
            ))}
          </div>
        </div>
        <div style={{ padding: 18 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, marginBottom: 8 }}>
            {["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"].map(d => (
              <div key={d} style={{ textAlign: "center", fontSize: 10.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600, padding: "4px 0" }}>{d}</div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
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
                  borderRadius: 9,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 14, fontWeight: 550, color,
                  opacity: d.isFuture ? 0.4 : 1,
                  fontFeatureSettings: '"tnum"',
                  cursor: d.status ? "pointer" : "default",
                }}>
                  {d.day}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function ParentTasks() {
  return (
    <div className="content-narrow" style={{ maxWidth: 800 }}>
      <div className="page-head">
        <div>
          <div className="page-title">Vazifalar</div>
          <div className="page-sub">Aziz Karimovga berilgan vazifalar</div>
        </div>
      </div>
      <StudentTasks />
    </div>
  );
}

function ParentReports() {
  const reports = [
    { week: "20–26 Noyabr", coins: 52, attendance: 96, tasks: "3/4", sent: true },
    { week: "13–19 Noyabr", coins: 48, attendance: 91, tasks: "4/4", sent: true },
    { week: "6–12 Noyabr",  coins: 38, attendance: 88, tasks: "3/3", sent: true },
    { week: "30 Okt – 5 Noy", coins: 45, attendance: 94, tasks: "4/5", sent: true },
  ];
  return (
    <div className="content-narrow" style={{ maxWidth: 800 }}>
      <div className="page-head">
        <div>
          <div className="page-title">Haftalik hisobotlar</div>
          <div className="page-sub">Telegram orqali avtomatik yuboriladi</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-sm"><Icons.settings size={13} /> Sozlash</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 14, background: "var(--info-soft)", borderColor: "transparent" }}>
        <div className="card-pad row" style={{ gap: 12 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: "var(--info)", color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}><Icons.bell size={16} /></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "oklch(35% 0.1 240)" }}>Keyingi hisobot</div>
            <div style={{ fontSize: 12, color: "oklch(45% 0.07 240)", marginTop: 2 }}>
              Dushanba, 25 Noyabr · 09:00 · @bobur_karimov Telegram
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        {reports.map((r, i, arr) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: "var(--primary-soft)", color: "var(--primary-2)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}><Icons.chart size={16} /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>{r.week}</div>
              <div className="row" style={{ gap: 10, marginTop: 4 }}>
                <span className="muted" style={{ fontSize: 11.5 }}>+{r.coins} coin</span>
                <span className="muted" style={{ fontSize: 11.5 }}>· davomat {r.attendance}%</span>
                <span className="muted" style={{ fontSize: 11.5 }}>· vazifa {r.tasks}</span>
              </div>
            </div>
            <button className="btn btn-ghost btn-sm"><Icons.download size={12} /> PDF</button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ===================== SUPERADMIN EXTRAS =====================

function SuperadminTenants() {
  const [search, setSearch] = React.useState("");
  const [showDetail, setShowDetail] = React.useState(null);
  const [showCreate, setShowCreate] = React.useState(false);

  const filtered = ALL_TENANTS.filter(t => !search || t.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Markazlar</div>
          <div className="page-sub">{ALL_TENANTS.length} ta · multi-tenant izolyatsiya</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>
            <Icons.plus size={13} /> Yangi markaz
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-search">
          <Icons.search size={14} />
          <input placeholder="Markaz nomi..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Markaz</th>
              <th>O'quvchi</th>
              <th>O'qituvchi</th>
              <th>Tarif</th>
              <th>MRR</th>
              <th>Holat</th>
              <th style={{ width: 100 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(t => (
              <tr key={t.id}>
                <td>
                  <div className="cell-name">
                    <div className="avatar avatar-sm avatar-c1" style={{ borderRadius: 8 }}>
                      {t.name.split(" ")[0].slice(0, 2).toUpperCase()}
                    </div>
                    <div className="cell-name-text">
                      <div className="cell-name-primary">{t.name}</div>
                      <div className="cell-name-meta mono">{t.name.toLowerCase().replace(/[^a-z]/g, "-").slice(0, 18)}.edupulse.uz</div>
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
                  <button className="btn btn-ghost btn-sm" onClick={() => setShowDetail(t)}>
                    Batafsil
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <TenantDetailModal tenant={showDetail} onClose={() => setShowDetail(null)} />
      <CreateTenantModal open={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  );
}

function SuperadminBilling() {
  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Hisob-kitob</div>
          <div className="page-sub">MRR, ARR, tarif rejalari va to'lov tarixi</div>
        </div>
      </div>

      <div className="stat-grid">
        <Stat label="MRR" value="18.7 mln" delta="+12%" deltaDir="up" meta="so'm/oy" icon={Icons.card} />
        <Stat label="ARR" value="224 mln" delta="+18%" deltaDir="up" meta="so'm/yil" icon={Icons.chart} />
        <Stat label="ARPU" value="3.74 mln" delta="+5%" deltaDir="up" meta="o'rtacha markaz" icon={Icons.building} />
        <Stat label="Churn" value="2.1%" delta="-0.4%" deltaDir="down" meta="oylik" icon={Icons.arrowDown} />
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="card-head spread">
          <div>
            <div className="card-title">Tarif rejalari</div>
            <div className="card-sub">Aktiv obunalar bo'yicha taqsimlanish</div>
          </div>
        </div>
        <div style={{ padding: 18, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {[
            { name: "Standard",   price: "1.6 mln",  count: 2, color: "var(--text-3)",     features: ["100 ta o'quvchi", "5 ta o'qituvchi", "Asosiy hisobotlar"] },
            { name: "Premium",    price: "4.2 mln",  count: 2, color: "var(--coin-2)",     features: ["500 ta o'quvchi", "20 ta o'qituvchi", "Telegram bot", "API access"] },
            { name: "Enterprise", price: "9.8 mln+", count: 1, color: "var(--primary-2)", features: ["Cheksiz", "Cheksiz", "SLA 99.9%", "Dedicated support"] },
          ].map(p => (
            <div key={p.name} className="card" style={{ padding: 18, borderColor: p.color, borderWidth: 1 }}>
              <div className="spread" style={{ marginBottom: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{p.name}</span>
                <Badge>{p.count} markaz</Badge>
              </div>
              <div style={{ fontSize: 22, fontWeight: 600, color: p.color, fontFeatureSettings: '"tnum"' }}>{p.price}</div>
              <div style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 12 }}>so'm/oy</div>
              <div style={{ display: "grid", gap: 5 }}>
                {p.features.map((f, i) => (
                  <div key={i} className="row" style={{ gap: 6, fontSize: 12 }}>
                    <Icons.check size={12} />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <div className="card-head">
          <div className="card-title">So'nggi tushumlar</div>
        </div>
        <table className="table">
          <thead>
            <tr><th>Markaz</th><th>Tarif</th><th>Sana</th><th>Miqdor</th><th>Holat</th></tr>
          </thead>
          <tbody>
            {ALL_TENANTS.map((t, i) => (
              <tr key={t.id}>
                <td>{t.name}</td>
                <td><Badge>{t.plan}</Badge></td>
                <td className="muted">0{i+1}.11.2025</td>
                <td style={{ fontFeatureSettings: '"tnum"', fontWeight: 550 }}>{(t.mrr / 1_000_000).toFixed(2)} mln so'm</td>
                <td><Badge kind={i === 4 ? "warning" : "success"}><span className="badge-dot"></span>{i === 4 ? "Sinov" : "To'langan"}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SuperadminSettings() {
  return (
    <div className="content-narrow" style={{ maxWidth: 760 }}>
      <div className="page-head">
        <div>
          <div className="page-title">Platform sozlamalari</div>
          <div className="page-sub">Global parametrlar va integratsiyalar</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="card-head"><div className="card-title">Integratsiyalar</div></div>
        <div>
          {[
            { name: "Payme",          desc: "To'lov tizimi · merchant_id: 5fe3...", status: "active" },
            { name: "Click",          desc: "To'lov tizimi · service_id: 24681",   status: "active" },
            { name: "Telegram Bot",   desc: "@edupulse_bot · 47 ta chat",          status: "active" },
            { name: "Firebase FCM",   desc: "Push notifications",                  status: "active" },
            { name: "Sentry",         desc: "Error tracking · 12 ta xato/kun",     status: "active" },
            { name: "Cloudflare R2",  desc: "File storage · 24GB ishlatilgan",     status: "active" },
          ].map((s, i, arr) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
              <div style={{
                width: 8, height: 8, borderRadius: "50%",
                background: s.status === "active" ? "var(--success)" : "var(--danger)",
              }}></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 550 }}>{s.name}</div>
                <div style={{ fontSize: 11.5, color: "var(--text-3)", marginTop: 1 }}>{s.desc}</div>
              </div>
              <button className="btn btn-ghost btn-sm">Sozlash</button>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="card-head"><div className="card-title">Global sozlamalar</div></div>
        <div>
          {[
            ["Demo rejimga ruxsat", "Yangi markazlar 14 kun bepul foydalanadi", true],
            ["Auto-backup", "Har 6 soatda S3'ga", true],
            ["Rate limiting", "100 req/min har user", true],
            ["Sentry alerts", "Telegram'ga critical xatolar", true],
            ["IP whitelist", "Faqat O'zbekiston IP'lariga ruxsat", false],
          ].map(([t, d, on], i, arr) => (
            <div key={i} style={{ display: "flex", alignItems: "center", padding: "12px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 550 }}>{t}</div>
                <div style={{ fontSize: 11.5, color: "var(--text-3)", marginTop: 1 }}>{d}</div>
              </div>
              <Toggle defaultOn={on} />
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-head"><div className="card-title">Tizim ma'lumotlari</div></div>
        <div style={{ padding: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {[
            ["Versiya", "v2.0.0"],
            ["Build", "78a3f9c"],
            ["Region", "eu-central-1"],
            ["Database", "PostgreSQL 16.2"],
            ["Cache", "Redis 7.2"],
            ["Node", "20 LTS"],
          ].map(([k, v]) => (
            <div key={k} className="spread" style={{ fontSize: 12.5 }}>
              <span className="muted">{k}</span>
              <span className="mono">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ===================== MODALS =====================

function StudentDetailModal({ student, onClose }) {
  if (!student) return null;
  const g = GROUPS.find(g => g.id === student.group);
  const myTx = RECENT_TX.filter(t => t.studentId === student.id);
  return (
    <Modal
      open={!!student}
      onClose={onClose}
      title={student.fullName}
      sub={`${g?.name} · ${student.grade}`}
      width={620}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Yopish</button>
          <button className="btn btn-coin"><Icons.coin size={14} /> Coin berish</button>
          <button className="btn btn-primary"><Icons.edit size={14} /> Tahrirlash</button>
        </>
      }
    >
      <div className="row" style={{ gap: 14, marginBottom: 18 }}>
        <Avatar name={student.fullName} size="xl" />
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          <div>
            <div style={{ fontSize: 10.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>Balans</div>
            <div style={{ fontSize: 20, fontWeight: 600, color: "var(--coin-2)", marginTop: 4 }}>{student.coins}</div>
          </div>
          <div>
            <div style={{ fontSize: 10.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>Davomat</div>
            <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>{student.attendance}%</div>
          </div>
          <div>
            <div style={{ fontSize: 10.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>Reyting</div>
            <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>#{student.rank}</div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600, marginBottom: 6 }}>Ota-ona</div>
          <div className="row" style={{ gap: 9 }}>
            <Avatar name={student.parent} size="sm" />
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 550 }}>{student.parent}</div>
              <div style={{ fontSize: 11, color: "var(--text-3)" }}>@telegram bog'langan</div>
            </div>
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600, marginBottom: 6 }}>Seriya</div>
          <div className="row" style={{ gap: 6 }}>
            <Icons.flame size={15} fill /> <span style={{ fontSize: 14, fontWeight: 600 }}>{student.streak} kun ketma-ket</span>
          </div>
        </div>
      </div>

      <div className="divider" />
      <div style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600, marginBottom: 8 }}>Oxirgi tranzaksiyalar</div>
      <div style={{ display: "grid", gap: 6 }}>
        {(myTx.length ? myTx : RECENT_TX.slice(0, 3)).slice(0, 4).map(t => (
          <div key={t.id} className="row" style={{ gap: 10, padding: "8px 10px", background: "var(--bg-2)", borderRadius: 8 }}>
            <div style={{
              width: 26, height: 26, borderRadius: 7,
              background: t.amount > 0 ? "var(--coin-soft)" : "var(--danger-soft)",
              color: t.amount > 0 ? "var(--coin-2)" : "var(--danger)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}><Icons.coin size={12} /></div>
            <div style={{ flex: 1, fontSize: 12.5 }}>{t.note}</div>
            <CoinPill amount={t.amount} signed />
            <span className="muted" style={{ fontSize: 11 }}>{t.time}</span>
          </div>
        ))}
      </div>
    </Modal>
  );
}

function TeacherDetailModal({ teacher, onClose }) {
  if (!teacher) return null;
  return (
    <Modal
      open={!!teacher}
      onClose={onClose}
      title={teacher.name}
      sub={teacher.subject}
      width={520}
      footer={
        <>
          <button className="btn btn-danger-soft"><Icons.lock size={13} /> Bloklash</button>
          <button className="btn btn-ghost" onClick={onClose}>Yopish</button>
          <button className="btn btn-primary"><Icons.edit size={14} /> Tahrirlash</button>
        </>
      }
    >
      <div className="row" style={{ gap: 14, marginBottom: 18 }}>
        <Avatar name={teacher.name} size="xl" />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{teacher.name}</div>
          <div className="muted" style={{ fontSize: 12 }}>{teacher.subject} · {teacher.groups} ta guruh</div>
          <div className="row" style={{ gap: 5, marginTop: 6 }}>
            <Icons.star size={13} fill /> <span style={{ fontSize: 13, fontWeight: 600 }}>{teacher.rating}</span>
            <span className="muted" style={{ fontSize: 12 }}>· 142 ta sharh</span>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
        <div style={{ padding: 12, background: "var(--bg-2)", borderRadius: 10 }}>
          <div className="muted" style={{ fontSize: 11 }}>Guruhlar</div>
          <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>{teacher.groups}</div>
        </div>
        <div style={{ padding: 12, background: "var(--bg-2)", borderRadius: 10 }}>
          <div className="muted" style={{ fontSize: 11 }}>O'quvchilar</div>
          <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>{teacher.students}</div>
        </div>
        <div style={{ padding: 12, background: "var(--bg-2)", borderRadius: 10 }}>
          <div className="muted" style={{ fontSize: 11 }}>Coin bergan</div>
          <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4, color: "var(--coin-2)" }}>{teacher.coinsGiven.toLocaleString()}</div>
        </div>
      </div>

      <div className="divider" />
      <div style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600, marginBottom: 8 }}>Kontakt</div>
      <div style={{ display: "grid", gap: 8 }}>
        <div className="spread" style={{ fontSize: 13 }}>
          <span className="muted">Email</span><span className="mono">{teacher.name.toLowerCase().split(" ")[0]}@bilim-ziyo.uz</span>
        </div>
        <div className="spread" style={{ fontSize: 13 }}>
          <span className="muted">Telefon</span><span className="mono">+998 90 ••• ••• 47</span>
        </div>
        <div className="spread" style={{ fontSize: 13 }}>
          <span className="muted">Qo'shilgan</span><span>14 Sentyabr 2024</span>
        </div>
      </div>
    </Modal>
  );
}

function GroupDetailModal({ group, onClose }) {
  if (!group) return null;
  const students = STUDENTS.filter(s => s.group === group.id);
  return (
    <Modal
      open={!!group}
      onClose={onClose}
      title={group.name}
      sub={`${group.teacher} · ${students.length} ta o'quvchi`}
      width={580}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Yopish</button>
          <button className="btn btn-ghost"><Icons.edit size={13} /> Tahrirlash</button>
          <button className="btn btn-primary"><Icons.plus size={13} /> O'quvchi qo'shish</button>
        </>
      }
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
        <div style={{ padding: 12, background: "var(--bg-2)", borderRadius: 10 }}>
          <div className="muted" style={{ fontSize: 11 }}>O'quvchilar</div>
          <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>{students.length}</div>
        </div>
        <div style={{ padding: 12, background: "var(--bg-2)", borderRadius: 10 }}>
          <div className="muted" style={{ fontSize: 11 }}>Davomat</div>
          <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4, color: "var(--success)" }}>
            {Math.round(students.reduce((a, s) => a + s.attendance, 0) / students.length)}%
          </div>
        </div>
        <div style={{ padding: 12, background: "var(--bg-2)", borderRadius: 10 }}>
          <div className="muted" style={{ fontSize: 11 }}>Coin jami</div>
          <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4, color: "var(--coin-2)" }}>
            {students.reduce((a, s) => a + s.coins, 0).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="divider" />
      <div style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600, marginBottom: 8 }}>Jadval</div>
      <div className="row" style={{ gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        {["Du · 14:00", "Cho · 14:00", "Ju · 14:00"].map(d => (
          <span key={d} className="badge badge-primary">{d}</span>
        ))}
      </div>

      <div style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600, marginBottom: 8 }}>A'zolar</div>
      <div style={{ maxHeight: 200, overflowY: "auto", display: "grid", gap: 4 }}>
        {students.map(s => (
          <div key={s.id} className="row" style={{ gap: 9, padding: "7px 9px", borderRadius: 8 }}>
            <Avatar name={s.fullName} size="sm" />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12.5, fontWeight: 550 }}>{s.fullName}</div>
              <div className="muted" style={{ fontSize: 11 }}>{s.grade}</div>
            </div>
            <CoinPill amount={s.coins} />
          </div>
        ))}
      </div>
    </Modal>
  );
}

function TenantDetailModal({ tenant, onClose }) {
  if (!tenant) return null;
  return (
    <Modal
      open={!!tenant}
      onClose={onClose}
      title={tenant.name}
      sub={`${tenant.plan} · ID: ${tenant.id}`}
      width={620}
      footer={
        <>
          <button className="btn btn-danger-soft"><Icons.lock size={13} /> Suspend</button>
          <button className="btn btn-ghost" onClick={onClose}>Yopish</button>
          <button className="btn btn-primary"><Icons.link size={14} /> Markazga kirish</button>
        </>
      }
    >
      <div className="row" style={{ gap: 14, marginBottom: 18 }}>
        <div className="avatar avatar-xl avatar-c1" style={{ borderRadius: 14 }}>
          {tenant.name.split(" ")[0].slice(0, 2).toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>{tenant.name}</div>
          <div className="muted mono" style={{ fontSize: 12, marginTop: 2 }}>
            {tenant.name.toLowerCase().replace(/[^a-z]/g, "-").slice(0, 18)}.edupulse.uz
          </div>
          <div className="row" style={{ gap: 6, marginTop: 8 }}>
            <Badge kind={tenant.plan === "Enterprise" ? "primary" : "coin"}>{tenant.plan}</Badge>
            <Badge kind="success"><span className="badge-dot"></span>Faol</Badge>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
        {[
          ["O'quvchilar", tenant.students],
          ["O'qituvchilar", tenant.teachers],
          ["Joriy MRR", `${(tenant.mrr / 1_000_000).toFixed(2)} mln so'm`],
          ["Boshlangan", "14 Sentyabr 2024"],
          ["Oxirgi to'lov", "01.11.2025"],
          ["DB size", "12.4 MB"],
        ].map(([k, v], i) => (
          <div key={i} className="spread" style={{ padding: 10, background: "var(--bg-2)", borderRadius: 9, fontSize: 12.5 }}>
            <span className="muted">{k}</span>
            <span style={{ fontWeight: 550 }}>{v}</span>
          </div>
        ))}
      </div>

      <div style={{ background: "var(--warning-soft)", padding: 12, borderRadius: 10, fontSize: 12, color: "oklch(45% 0.1 65)" }}>
        <Icons.shield size={12} /> Markazga kirish audit log'ga yoziladi va Sentry'ga xabar yuboriladi
      </div>
    </Modal>
  );
}

function CreateTenantModal({ open, onClose }) {
  const toast = useToast();
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Yangi markaz qo'shish"
      sub="Markaz boshlang'ich sozlamalari"
      width={520}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Bekor</button>
          <button className="btn btn-primary" onClick={() => { toast({ message: "Markaz yaratildi · admin'ga email yuborildi" }); onClose(); }}>
            Yaratish
          </button>
        </>
      }
    >
      <div className="field"><label className="field-label">Markaz nomi</label><input className="input" placeholder="Bilim Ziyo O'quv Markazi" /></div>
      <div className="field">
        <label className="field-label">Slug (URL)</label>
        <input className="input" placeholder="bilim-ziyo" />
        <span className="field-hint">https://bilim-ziyo.edupulse.uz</span>
      </div>
      <div className="field">
        <label className="field-label">Tarif</label>
        <select className="select">
          <option>Standard — 1.6 mln so'm/oy</option>
          <option>Premium — 4.2 mln so'm/oy</option>
          <option>Enterprise — kelishuv asosida</option>
        </select>
      </div>
      <div className="field"><label className="field-label">Admin email</label><input className="input" placeholder="admin@bilim-ziyo.uz" /></div>
      <div style={{ background: "var(--info-soft)", padding: 11, borderRadius: 9, fontSize: 12, color: "oklch(40% 0.08 240)" }}>
        <Icons.bell size={12} /> Admin email'iga boshlang'ich parol va sozlash linki yuboriladi (14 kun demo)
      </div>
    </Modal>
  );
}

function NotificationsModal({ open, onClose }) {
  const notifs = [
    { icon: "coin", kind: "coin-soft", title: "Aziz Karimov +15 coin oldi", desc: "Aziza Karimova · 5 daqiqa", unread: true },
    { icon: "task", kind: "primary-soft", title: "Yangi vazifa: Reading Section 6", desc: "Aziza Karimova · 12 daqiqa", unread: true },
    { icon: "check", kind: "success-soft", title: "Davomat saqlandi · IELTS A1", desc: "Siz · 1 soat", unread: false },
    { icon: "card", kind: "warning-soft", title: "27 ta o'quvchi to'lov muddati o'tdi", desc: "Tizim · 2 soat", unread: false },
    { icon: "user", kind: "info-soft", title: "Yangi o'quvchi qo'shildi: Karim Sodiqov", desc: "Sardor Hakimov · 3 soat", unread: false },
    { icon: "chart", kind: "primary-soft", title: "Haftalik hisobot yuborildi · 247 ota-ona", desc: "Tizim · 1 kun", unread: false },
  ];
  const colorMap = {
    "coin-soft": ["var(--coin-soft)", "var(--coin-2)"],
    "primary-soft": ["var(--primary-soft)", "var(--primary-2)"],
    "success-soft": ["var(--success-soft)", "var(--success)"],
    "warning-soft": ["var(--warning-soft)", "oklch(50% 0.13 65)"],
    "info-soft": ["var(--info-soft)", "var(--info)"],
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Bildirishnomalar"
      sub={`${notifs.filter(n => n.unread).length} ta yangi`}
      width={460}
      footer={
        <>
          <button className="btn btn-subtle" onClick={onClose}>Yopish</button>
          <button className="btn btn-ghost">Hammasi o'qildi</button>
        </>
      }
    >
      <div style={{ display: "grid", gap: 4, margin: "-6px -8px" }}>
        {notifs.map((n, i) => {
          const IconC = Icons[n.icon];
          const [bg, fg] = colorMap[n.kind];
          return (
            <div key={i} style={{
              display: "flex", gap: 11, padding: "11px 12px",
              background: n.unread ? "var(--bg-2)" : "transparent",
              borderRadius: 10,
              alignItems: "flex-start",
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: 9,
                background: bg, color: fg,
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}><IconC size={14} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 550, lineHeight: 1.4 }}>{n.title}</div>
                <div style={{ fontSize: 11.5, color: "var(--text-3)", marginTop: 3 }}>{n.desc}</div>
              </div>
              {n.unread && <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--primary)", marginTop: 12, flexShrink: 0 }}></span>}
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

function ProfileMenuModal({ open, onClose, user, role, onSwitch, onLogout }) {
  const [darkMode, setDarkMode] = React.useState(false);
  const [lang, setLang] = React.useState("uz");
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose} style={{ alignItems: "flex-start", justifyContent: "flex-end", padding: "70px 24px" }}>
      <div style={{
        background: "var(--surface-2)",
        borderRadius: 14,
        boxShadow: "var(--sh-pop)",
        width: 300,
        overflow: "hidden",
        animation: "pop 0.18s cubic-bezier(0.2, 0.9, 0.3, 1.2)",
      }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: 16, borderBottom: "1px solid var(--line)" }}>
          <div className="row" style={{ gap: 11 }}>
            <Avatar name={user.name} size="lg" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>{user.name}</div>
              <div className="muted" style={{ fontSize: 11.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</div>
              <Badge style={{ marginTop: 6 }} kind="primary">{ROLE_DEFS[role].label}</Badge>
            </div>
          </div>
        </div>

        {/* Language switcher */}
        <div style={{ padding: "12px 14px 8px", borderBottom: "1px solid var(--line)" }}>
          <div style={{ fontSize: 10.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600, marginBottom: 6 }}>Til</div>
          <div className="seg" style={{ width: "100%" }}>
            {[
              { id: "uz", flag: "🇺🇿", label: "UZ" },
              { id: "ru", flag: "🇷🇺", label: "RU" },
              { id: "en", flag: "🇬🇧", label: "EN" },
            ].map(L => (
              <button key={L.id} onClick={() => setLang(L.id)} className={lang === L.id ? "on" : ""} style={{ flex: 1, justifyContent: "center" }}>
                <span style={{ marginRight: 4 }}>{L.flag}</span>{L.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dark mode toggle */}
        <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 18 }}>{darkMode ? "🌙" : "☀️"}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 550 }}>Qorong'u rejim</div>
            <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 1 }}>Tez orada</div>
          </div>
          <Toggle defaultOn={darkMode} />
        </div>

        <div style={{ padding: 6 }}>
          {[
            { icon: Icons.user, label: "Mening profilim" },
            { icon: Icons.settings, label: "Sozlamalar" },
            { icon: Icons.bell, label: "Bildirishnomalar" },
            { icon: Icons.lock, label: "Xavfsizlik · 2FA" },
            { icon: Icons.link, label: "Rolni almashtirish", onClick: onSwitch },
          ].map((it, i) => (
            <button key={i} onClick={() => { it.onClick?.(); onClose(); }} style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%",
              padding: "9px 12px", borderRadius: 8, fontSize: 13, color: "var(--text-2)",
            }} className="user-chip">
              <it.icon size={14} /> {it.label}
            </button>
          ))}
        </div>
        <div style={{ borderTop: "1px solid var(--line)", padding: 6 }}>
          <button onClick={() => { onLogout?.(); onClose(); }} style={{
            display: "flex", alignItems: "center", gap: 10, width: "100%",
            padding: "9px 12px", borderRadius: 8, fontSize: 13, color: "var(--danger)",
            fontWeight: 550,
          }} className="user-chip">
            <Icons.logout size={14} /> Chiqish
          </button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, {
  StudentHistory, StudentTasks,
  ParentCoinHistory, ParentAttendancePage, ParentTasks, ParentReports,
  SuperadminTenants, SuperadminBilling, SuperadminSettings,
  StudentDetailModal, TeacherDetailModal, GroupDetailModal,
  TenantDetailModal, CreateTenantModal, NotificationsModal, ProfileMenuModal,
});
