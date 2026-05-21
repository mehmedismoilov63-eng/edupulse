// Admin pages: Dashboard, Students, Groups, Teachers, Reports, Settings, Shop, Payments

function AdminDashboard() {
  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Bosh sahifa</div>
          <div className="page-sub">Bugun · {formatUzDate()}</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-sm"><Icons.export size={13} /> Eksport</button>
          <button className="btn btn-primary btn-sm"><Icons.plus size={13} /> Yangi o'quvchi</button>
        </div>
      </div>

      <div className="stat-grid">
        <Stat label="Faol o'quvchilar" value="247" delta="+12" deltaDir="up" meta="oxirgi 30 kunda" icon={Icons.users} />
        <Stat label="Bugungi davomat" value="92%" delta="+3%" deltaDir="up" meta="o'rtacha 89%" icon={Icons.check} />
        <Stat label="Berilgan coin (oy)" value="14,820" delta="+18%" deltaDir="up" meta="o'tgan oyga nisbatan" icon={Icons.coin} />
        <Stat label="To'lov holati" value="89%" delta="-2%" deltaDir="down" meta="27 ta kechiktirildi" icon={Icons.card} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16, marginBottom: 16 }}>
        <div className="card">
          <div className="card-head spread">
            <div>
              <div className="card-title">Coin harakati</div>
              <div className="card-sub">Oxirgi 7 kun · 1,014 ta tranzaksiya</div>
            </div>
            <div className="seg">
              <button className="on">Hafta</button>
              <button>Oy</button>
              <button>Yil</button>
            </div>
          </div>
          <div style={{ padding: 18 }}>
            <LineChart data={COINS_DAILY} height={180} color="oklch(52% 0.08 195)" />
          </div>
        </div>

        <div className="card">
          <div className="card-head spread">
            <div>
              <div className="card-title">Real-time aktivlik</div>
              <div className="card-sub">Hozir sodir bo'lmoqda</div>
            </div>
            <span className="badge badge-success"><span className="badge-dot"></span>Live</span>
          </div>
          <div style={{ padding: 6 }}>
            {NOTIF_FEED.map(n => {
              const IconC = Icons[n.icon];
              return (
                <div key={n.id} style={{ display: "flex", gap: 11, padding: "11px 14px", alignItems: "flex-start", borderRadius: 9 }}>
                  <div style={{
                    width: 30, height: 30, borderRadius: 8,
                    background: n.icon === "coin" ? "var(--coin-soft)" : "var(--primary-soft)",
                    color: n.icon === "coin" ? "var(--coin-2)" : "var(--primary-2)",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    <IconC size={14} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, color: "var(--text)", fontWeight: 500 }}>{n.message}</div>
                    <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 2 }}>{n.actor} · {n.time}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div className="card">
          <div className="card-head spread">
            <div>
              <div className="card-title">Top o'quvchilar</div>
              <div className="card-sub">Oylik reyting</div>
            </div>
            <button className="btn btn-subtle btn-sm">Hammasi <Icons.arrowRight size={12} /></button>
          </div>
          <div>
            {STUDENTS.slice(0, 5).map((s, i) => (
              <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 18px", borderBottom: i < 4 ? "1px solid var(--line)" : "none" }}>
                <div style={{ fontSize: 13, fontWeight: 700, width: 22, color: i < 3 ? "var(--coin-2)" : "var(--text-3)", textAlign: "center" }}>
                  {i + 1}
                </div>
                <Avatar name={s.fullName} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 550 }}>{s.fullName}</div>
                  <div style={{ fontSize: 11.5, color: "var(--text-3)" }}>{GROUPS.find(g => g.id === s.group)?.name}</div>
                </div>
                <CoinPill amount={s.coins} />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-head spread">
            <div>
              <div className="card-title">Guruhlar bo'yicha davomat</div>
              <div className="card-sub">Joriy oy</div>
            </div>
          </div>
          <div style={{ padding: "22px 18px 16px" }}>
            <BarChart data={GROUP_PERF} height={170} color="oklch(72% 0.13 78)" />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head spread">
          <div>
            <div className="card-title">O'qituvchilar faolligi</div>
            <div className="card-sub">Joriy oy davomida berilgan coinlar</div>
          </div>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>O'qituvchi</th>
              <th>Fan</th>
              <th>Guruhlar</th>
              <th>O'quvchilar</th>
              <th>Berilgan coin</th>
              <th>Reyting</th>
              <th style={{ width: 50 }}></th>
            </tr>
          </thead>
          <tbody>
            {TEACHERS.filter(t => !t.pending).map(t => (
              <tr key={t.id}>
                <td>
                  <div className="cell-name">
                    <Avatar name={t.name} size="sm" />
                    <div className="cell-name-text">
                      <div className="cell-name-primary">{t.name}</div>
                    </div>
                  </div>
                </td>
                <td><span className="muted">{t.subject}</span></td>
                <td>{t.groups}</td>
                <td>{t.students}</td>
                <td><CoinPill amount={t.coinsGiven.toLocaleString()} /></td>
                <td>
                  <div className="row" style={{ gap: 5 }}>
                    <Icons.star size={12} fill={true} />
                    <span style={{ fontFeatureSettings: '"tnum"' }}>{t.rating}</span>
                  </div>
                </td>
                <td>
                  <button className="btn btn-subtle btn-icon btn-sm"><Icons.more size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminStudents() {
  const [search, setSearch] = React.useState("");
  const [groupFilter, setGroupFilter] = React.useState("all");
  const [showAdd, setShowAdd] = React.useState(false);
  const [showImport, setShowImport] = React.useState(false);
  const [detail, setDetail] = React.useState(null);

  const filtered = STUDENTS.filter(s => {
    if (groupFilter !== "all" && s.group !== groupFilter) return false;
    if (search && !s.fullName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">O'quvchilar</div>
          <div className="page-sub">{STUDENTS.length} ta faol · {GROUPS.length} ta guruhda</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => setShowImport(true)}><Icons.download size={13} /> CSV import</button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}><Icons.plus size={13} /> Yangi o'quvchi</button>
        </div>
      </div>

      <CSVImportModal open={showImport} onClose={() => setShowImport(false)} />

      <div className="toolbar">
        <div className="toolbar-search">
          <Icons.search size={14} />
          <input placeholder="Ism, familiya yoki ota-ona..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="seg">
          <button className={groupFilter === "all" ? "on" : ""} onClick={() => setGroupFilter("all")}>Hammasi</button>
          {GROUPS.slice(0, 3).map(g => (
            <button key={g.id} className={groupFilter === g.id ? "on" : ""} onClick={() => setGroupFilter(g.id)}>
              {g.name.split("·")[0].trim()}
            </button>
          ))}
        </div>
        <button className="filter-chip"><Icons.filter size={12} /> Filtr</button>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <table className="table">
          <thead>
            <tr>
              <th>O'quvchi</th>
              <th>Guruh</th>
              <th>Coin</th>
              <th>Davomat</th>
              <th>Streak</th>
              <th>Ota-ona</th>
              <th style={{ width: 50 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => {
              const g = GROUPS.find(gg => gg.id === s.group);
              return (
                <tr key={s.id} onClick={() => setDetail(s)} style={{ cursor: "pointer" }}>
                  <td>
                    <div className="cell-name">
                      <Avatar name={s.fullName} size="sm" />
                      <div className="cell-name-text">
                        <div className="cell-name-primary">{s.fullName}</div>
                        <div className="cell-name-meta">{s.grade}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge">{g?.name}</span></td>
                  <td><CoinPill amount={s.coins} /></td>
                  <td>
                    <div className="row" style={{ gap: 8, minWidth: 110 }}>
                      <div className="progress" style={{ flex: 1, height: 5 }}>
                        <div style={{ width: `${s.attendance}%`, background: s.attendance > 90 ? "var(--success)" : s.attendance > 80 ? "var(--coin-2)" : "var(--danger)" }} />
                      </div>
                      <span style={{ fontSize: 11.5, fontFeatureSettings: '"tnum"', color: "var(--text-2)", fontWeight: 550, minWidth: 26 }}>{s.attendance}%</span>
                    </div>
                  </td>
                  <td>
                    {s.streak > 0 ? (
                      <span className="row" style={{ gap: 4, fontSize: 12, fontWeight: 550 }}>
                        <Icons.flame size={13} fill={true} /> {s.streak} kun
                      </span>
                    ) : <span className="muted">—</span>}
                  </td>
                  <td><span className="muted" style={{ fontSize: 12 }}>{s.parent}</span></td>
                  <td>
                    <button className="btn btn-subtle btn-icon btn-sm" onClick={e => { e.stopPropagation(); setDetail(s); }}><Icons.more size={14} /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Yangi o'quvchi"
        sub="Asosiy ma'lumotlarni kiriting"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>Bekor qilish</button>
            <button className="btn btn-primary" onClick={() => setShowAdd(false)}>Saqlash</button>
          </>
        }
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="field"><label className="field-label">Ism</label><input className="input" placeholder="Aziz" /></div>
          <div className="field"><label className="field-label">Familiya</label><input className="input" placeholder="Karimov" /></div>
        </div>
        <div className="field"><label className="field-label">Sinf / yosh</label><input className="input" placeholder="9-sinf" /></div>
        <div className="field">
          <label className="field-label">Guruh</label>
          <select className="select">
            {GROUPS.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>
        <div className="field"><label className="field-label">Ota-ona ismi</label><input className="input" placeholder="Bobur Karimov" /></div>
        <div className="field">
          <label className="field-label">Ota-ona telefoni</label>
          <input className="input" placeholder="+998 90 123 45 67" />
          <span className="field-hint">Telegram orqali hisobini bog'lash uchun kerak</span>
        </div>
      </Modal>

      <StudentDetailModal student={detail} onClose={() => setDetail(null)} />
    </div>
  );
}

function AdminGroups() {
  const [detail, setDetail] = React.useState(null);
  const [showCreate, setShowCreate] = React.useState(false);
  const toast = useToast();
  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Guruhlar</div>
          <div className="page-sub">{GROUPS.length} ta faol guruh · {STUDENTS.length} o'quvchi</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}><Icons.plus size={13} /> Yangi guruh</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
        {GROUPS.map(g => {
          const groupStudents = STUDENTS.filter(s => s.group === g.id);
          const avgAtt = Math.round(groupStudents.reduce((a, s) => a + s.attendance, 0) / (groupStudents.length || 1));
          const totalCoins = groupStudents.reduce((a, s) => a + s.coins, 0);
          return (
            <div key={g.id} className="card" style={{ padding: 0, overflow: "hidden", cursor: "pointer" }} onClick={() => setDetail(g)}>
              <div style={{ padding: "16px 18px", borderBottom: "1px solid var(--line)" }}>
                <div className="row" style={{ marginBottom: 10 }}>
                  <div className={`avatar avatar-${g.color}`} style={{ width: 38, height: 38, borderRadius: 10, fontSize: 13 }}>
                    {g.name.split(" ")[0].slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5, lineHeight: 1.3 }}>{g.name}</div>
                    <div style={{ fontSize: 11.5, color: "var(--text-3)", marginTop: 2 }}>{g.teacher}</div>
                  </div>
                  <button className="btn btn-subtle btn-icon btn-sm" onClick={e => { e.stopPropagation(); setDetail(g); }}><Icons.more size={14} /></button>
                </div>
                <div className="row" style={{ gap: 16, marginTop: 12 }}>
                  <div>
                    <div style={{ fontSize: 10.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>O'quvchi</div>
                    <div style={{ fontSize: 17, fontWeight: 600, marginTop: 2 }}>{g.students}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>Davomat</div>
                    <div style={{ fontSize: 17, fontWeight: 600, marginTop: 2 }}>{avgAtt}%</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>Coin</div>
                    <div style={{ fontSize: 17, fontWeight: 600, marginTop: 2, color: "var(--coin-2)" }}>{totalCoins.toLocaleString()}</div>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", padding: 14, gap: 4 }}>
                {groupStudents.slice(0, 6).map((s, i) => (
                  <div key={s.id} style={{ marginLeft: i > 0 ? -8 : 0 }}>
                    <Avatar name={s.fullName} size="sm" />
                  </div>
                ))}
                {groupStudents.length > 6 && (
                  <div className="avatar avatar-sm" style={{ marginLeft: -8, background: "var(--surface)" }}>
                    +{groupStudents.length - 6}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <GroupDetailModal group={detail} onClose={() => setDetail(null)} />

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Yangi guruh"
        sub="Asosiy ma'lumotlarni kiriting"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Bekor</button>
            <button className="btn btn-primary" onClick={() => { toast({ message: "Guruh yaratildi" }); setShowCreate(false); }}>Yaratish</button>
          </>
        }
      >
        <div className="field"><label className="field-label">Guruh nomi</label><input className="input" placeholder="IELTS Boshlang'ich · A1" /></div>
        <div className="field">
          <label className="field-label">O'qituvchi</label>
          <select className="select">
            {TEACHERS.filter(t => !t.pending).map(t => <option key={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div className="field"><label className="field-label">Boshlanish vaqti</label><input className="input" type="time" defaultValue="14:00" /></div>
          <div className="field"><label className="field-label">Dars davomiyligi</label><select className="select"><option>1.5 soat</option><option>2 soat</option></select></div>
        </div>
        <div className="field">
          <label className="field-label">Kunlar</label>
          <div className="row" style={{ gap: 5, flexWrap: "wrap" }}>
            {["Du", "Se", "Cho", "Pa", "Ju", "Sha"].map((d, i) => (
              <span key={d} className={`filter-chip ${[0, 2, 4].includes(i) ? "on" : ""}`}>{d}</span>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}

function AdminTeachers() {
  const [detail, setDetail] = React.useState(null);
  const [showInvite, setShowInvite] = React.useState(false);
  const toast = useToast();
  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">O'qituvchilar</div>
          <div className="page-sub">{TEACHERS.filter(t => !t.pending).length} ta faol · 1 ta kutilmoqda</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary btn-sm" onClick={() => setShowInvite(true)}><Icons.plus size={13} /> Taklif yuborish</button>
        </div>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <table className="table">
          <thead>
            <tr>
              <th>O'qituvchi</th>
              <th>Fan</th>
              <th>Guruhlar</th>
              <th>O'quvchilar</th>
              <th>Coin bergan</th>
              <th>Reyting</th>
              <th>Holat</th>
              <th style={{ width: 50 }}></th>
            </tr>
          </thead>
          <tbody>
            {TEACHERS.map(t => (
              <tr key={t.id} style={{ cursor: t.pending ? "default" : "pointer" }} onClick={() => !t.pending && setDetail(t)}>
                <td>
                  <div className="cell-name">
                    <Avatar name={t.name} size="sm" />
                    <div className="cell-name-text">
                      <div className="cell-name-primary">{t.name}</div>
                      <div className="cell-name-meta">{t.pending ? "taklif yuborildi" : "joined.uz"}</div>
                    </div>
                  </div>
                </td>
                <td>{t.subject}</td>
                <td>{t.groups || "—"}</td>
                <td>{t.students || "—"}</td>
                <td>{t.coinsGiven > 0 ? <CoinPill amount={t.coinsGiven.toLocaleString()} /> : <span className="muted">—</span>}</td>
                <td>
                  {t.rating > 0 ? (
                    <div className="row" style={{ gap: 5 }}>
                      <Icons.star size={12} fill={true} />
                      <span style={{ fontFeatureSettings: '"tnum"' }}>{t.rating}</span>
                    </div>
                  ) : <span className="muted">—</span>}
                </td>
                <td>
                  {t.pending
                    ? <Badge kind="warning"><span className="badge-dot"></span>Kutilmoqda</Badge>
                    : <Badge kind="success"><span className="badge-dot"></span>Faol</Badge>}
                </td>
                <td><button className="btn btn-subtle btn-icon btn-sm" onClick={e => { e.stopPropagation(); !t.pending && setDetail(t); }}><Icons.more size={14} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <TeacherDetailModal teacher={detail} onClose={() => setDetail(null)} />

      <Modal
        open={showInvite}
        onClose={() => setShowInvite(false)}
        title="O'qituvchi taklif qilish"
        sub="Email orqali taklif yuboriladi"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowInvite(false)}>Bekor</button>
            <button className="btn btn-primary" onClick={() => { toast({ message: "Taklif yuborildi", icon: <Icons.send size={15} /> }); setShowInvite(false); }}>
              <Icons.send size={13} /> Yuborish
            </button>
          </>
        }
      >
        <div className="field"><label className="field-label">Email</label><input className="input" placeholder="otabek@example.com" /></div>
        <div className="field"><label className="field-label">Ism familiya</label><input className="input" placeholder="Otabek Rasulov" /></div>
        <div className="field">
          <label className="field-label">Fan</label>
          <select className="select">
            <option>Ingliz tili</option>
            <option>Matematika</option>
            <option>Fizika</option>
            <option>Informatika</option>
            <option>Ona tili</option>
          </select>
        </div>
        <div className="field">
          <label className="field-label">Boshlang'ich guruhlar</label>
          <div className="row" style={{ gap: 5, flexWrap: "wrap" }}>
            {GROUPS.slice(0, 4).map(g => (
              <span key={g.id} className="filter-chip">{g.name.split("·")[0].trim()}</span>
            ))}
          </div>
        </div>
        <div style={{ background: "var(--info-soft)", padding: 11, borderRadius: 9, fontSize: 12, color: "oklch(40% 0.08 240)" }}>
          <Icons.bell size={12} /> Email orqali link va vaqtinchalik parol yuboriladi. 24 soatda javob bermasa eslatma boradi.
        </div>
      </Modal>
    </div>
  );
}

function AdminReports() {
  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Hisobotlar</div>
          <div className="page-sub">Excel / PDF formatida yuklab oling</div>
        </div>
        <div className="page-actions">
          <div className="seg">
            <button className="on">Bu oy</button>
            <button>O'tgan oy</button>
            <button>Yil</button>
          </div>
        </div>
      </div>

      <div className="stat-grid">
        <Stat label="Jami coin berilgan" value="14,820" delta="+18%" deltaDir="up" icon={Icons.coin} />
        <Stat label="O'rtacha davomat" value="91%" delta="+3%" deltaDir="up" icon={Icons.check} />
        <Stat label="Bajarilgan vazifa" value="412" delta="+27" deltaDir="up" icon={Icons.task} />
        <Stat label="Yangi o'quvchi" value="23" delta="+8" deltaDir="up" icon={Icons.users} />
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-head spread">
          <div>
            <div className="card-title">Davomat dinamikasi</div>
            <div className="card-sub">Oxirgi 6 oy</div>
          </div>
          <button className="btn btn-ghost btn-sm"><Icons.download size={12} /> Excel</button>
        </div>
        <div style={{ padding: 18 }}>
          <LineChart data={ATT_MONTHLY} height={180} color="oklch(58% 0.09 155)" />
        </div>
      </div>

      <div className="card">
        <div className="card-head"><div className="card-title">Tayyor hisobotlar</div></div>
        <div style={{ padding: 6 }}>
          {[
            { name: "Davomat hisoboti", desc: "Har bir o'quvchi bo'yicha kunlik tafsilot", format: "XLSX · PDF" },
            { name: "Coin tranzaksiyalari", desc: "Berilgan, sarflangan, balans", format: "XLSX" },
            { name: "O'quvchi profil hisoboti", desc: "Ota-onaga yuborish uchun", format: "PDF" },
            { name: "O'qituvchi faollik", desc: "Berilgan coin, baholar", format: "XLSX" },
            { name: "Guruh statistikasi", desc: "Har guruh bo'yicha qiyosiy tahlil", format: "XLSX" },
            { name: "Yillik umumiy hisobot", desc: "Yillik yakuniy hujjat", format: "PDF" },
          ].map((r, i, arr) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
              <div style={{
                width: 36, height: 36, borderRadius: 9, background: "var(--primary-soft)",
                color: "var(--primary-2)", display: "flex", alignItems: "center", justifyContent: "center",
              }}><Icons.chart size={16} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 550 }}>{r.name}</div>
                <div style={{ fontSize: 11.5, color: "var(--text-3)", marginTop: 1 }}>{r.desc}</div>
              </div>
              <span className="badge">{r.format}</span>
              <button className="btn btn-ghost btn-sm"><Icons.download size={13} /> Yuklash</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdminShop() {
  const [showAdd, setShowAdd] = React.useState(false);
  const [detail, setDetail] = React.useState(null);
  const toast = useToast();
  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Do'kon</div>
          <div className="page-sub">O'quvchilar coinlarni almashtirish uchun mahsulotlar</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-sm"><Icons.settings size={13} /> Sozlash</button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}><Icons.plus size={13} /> Yangi mahsulot</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
        {SHOP_ITEMS.map(item => (
          <div key={item.id} className="card" style={{ padding: 0, overflow: "hidden", cursor: "pointer" }} onClick={() => setDetail(item)}>
            <div style={{
              aspectRatio: "4/3",
              background: `repeating-linear-gradient(45deg, var(--bg-2) 0 8px, var(--surface) 8px 16px)`,
              borderBottom: "1px solid var(--line)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "var(--text-4)", fontSize: 11, fontFamily: "var(--font-mono)",
            }}>
              [ mahsulot rasmi ]
            </div>
            <div style={{ padding: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 550, marginBottom: 4 }}>{item.name}</div>
              <div style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 10 }}>{item.category}</div>
              <div className="spread">
                <CoinPill amount={item.price} />
                <span className="muted" style={{ fontSize: 11.5 }}>
                  {item.stock > 999 ? "∞" : `${item.stock} ta qoldi`}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Yangi mahsulot"
        sub="Coin almashtirish uchun"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>Bekor</button>
            <button className="btn btn-primary" onClick={() => { toast({ message: "Mahsulot qo'shildi" }); setShowAdd(false); }}>Qo'shish</button>
          </>
        }
      >
        <div className="field"><label className="field-label">Mahsulot nomi</label><input className="input" placeholder="Bluetooth quloqchin" /></div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div className="field">
            <label className="field-label">Coin narxi</label>
            <input className="input" type="number" placeholder="350" />
          </div>
          <div className="field">
            <label className="field-label">Zaxira</label>
            <input className="input" type="number" placeholder="10" />
          </div>
        </div>
        <div className="field">
          <label className="field-label">Kategoriya</label>
          <select className="select">
            <option>Elektronika</option>
            <option>Kitoblar</option>
            <option>O'yinlar</option>
            <option>Kiyim</option>
            <option>Imtiyozlar</option>
          </select>
        </div>
        <div className="field">
          <label className="field-label">Tavsif</label>
          <textarea className="textarea" placeholder="Qisqacha tavsif..." />
        </div>
      </Modal>

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={detail?.name}
        sub={detail?.category}
        width={460}
        footer={
          <>
            <button className="btn btn-danger-soft"><Icons.trash size={13} /> O'chirish</button>
            <button className="btn btn-ghost" onClick={() => setDetail(null)}>Yopish</button>
            <button className="btn btn-primary"><Icons.edit size={13} /> Tahrirlash</button>
          </>
        }
      >
        {detail && (
          <>
            <div style={{
              aspectRatio: "16/9",
              background: `repeating-linear-gradient(45deg, var(--bg-2) 0 8px, var(--surface) 8px 16px)`,
              borderRadius: 10, marginBottom: 14,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "var(--text-4)", fontSize: 11, fontFamily: "var(--font-mono)",
            }}>[ mahsulot rasmi ]</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ padding: 12, background: "var(--bg-2)", borderRadius: 9 }}>
                <div className="muted" style={{ fontSize: 11 }}>Narx</div>
                <div style={{ fontSize: 18, fontWeight: 600, color: "var(--coin-2)", marginTop: 4 }}>{detail.price} coin</div>
              </div>
              <div style={{ padding: 12, background: "var(--bg-2)", borderRadius: 9 }}>
                <div className="muted" style={{ fontSize: 11 }}>Zaxira</div>
                <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>{detail.stock > 999 ? "∞" : detail.stock}</div>
              </div>
            </div>
            <div className="divider" />
            <div style={{ fontSize: 12, color: "var(--text-2)" }}>
              Bu mahsulot {detail.category === "Imtiyozlar" ? "imtiyoz turidagi" : "jismoniy"} mahsulot. O'quvchilar sotib olganda ularning balansidan avtomatik yechiladi.
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

function AdminPayments() {
  const toast = useToast();
  const [reminder, setReminder] = React.useState(null);
  const data = [
    { name: "Aziz Karimov",    amount: 500_000, status: "PAID", date: "01.11.2025" },
    { name: "Madina Yusupova", amount: 500_000, status: "PAID", date: "02.11.2025" },
    { name: "Sardor Toshmatov",amount: 500_000, status: "PENDING", date: "—" },
    { name: "Dilshoda Nazarova",amount: 500_000, status: "PAID", date: "03.11.2025" },
    { name: "Jasur Olimov",    amount: 500_000, status: "OVERDUE", date: "Muddat: 05.11" },
    { name: "Kamola Rasulova", amount: 500_000, status: "EXEMPTED", date: "Stipendiya" },
    { name: "Akmal Hamidov",   amount: 500_000, status: "PAID", date: "05.11.2025" },
  ];
  const statusMap = {
    PAID: { kind: "success", label: "To'langan" },
    PENDING: { kind: "warning", label: "Kutilmoqda" },
    OVERDUE: { kind: "danger", label: "Muddati o'tgan" },
    EXEMPTED: { kind: "info", label: "Ozod qilingan" },
    CANCELLED: { kind: "", label: "Bekor qilingan" },
  };
  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">To'lovlar</div>
          <div className="page-sub">Noyabr 2025 · Payme & Click</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-sm"><Icons.send size={13} /> Eslatma yuborish</button>
          <button className="btn btn-primary btn-sm"><Icons.plus size={13} /> Yangi invoice</button>
        </div>
      </div>

      <div className="stat-grid">
        <Stat label="Yig'ilgan" value="98.5 mln" meta="oydan jami" icon={Icons.card} />
        <Stat label="To'langan" value="221" delta="89%" deltaDir="up" meta="247 dan" icon={Icons.check} />
        <Stat label="Kechiktirilgan" value="27" deltaDir="down" delta="-3" icon={Icons.clock} />
        <Stat label="Bekor qilingan" value="4" meta="oxirgi 30 kun" icon={Icons.x} />
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <table className="table">
          <thead>
            <tr>
              <th>O'quvchi</th>
              <th>Miqdor</th>
              <th>Holat</th>
              <th>Sana</th>
              <th>Kanal</th>
              <th style={{ width: 80 }}></th>
            </tr>
          </thead>
          <tbody>
            {data.map((p, i) => (
              <tr key={i}>
                <td>
                  <div className="cell-name">
                    <Avatar name={p.name} size="sm" />
                    <div className="cell-name-primary">{p.name}</div>
                  </div>
                </td>
                <td style={{ fontWeight: 550, fontFeatureSettings: '"tnum"' }}>{p.amount.toLocaleString()} so'm</td>
                <td><Badge kind={statusMap[p.status].kind}><span className="badge-dot"></span>{statusMap[p.status].label}</Badge></td>
                <td className="muted">{p.date}</td>
                <td>
                  <span className="badge">{i % 2 === 0 ? "Payme" : "Click"}</span>
                </td>
                <td>
                  {p.status === "PENDING" || p.status === "OVERDUE" ? (
                    <button className="btn btn-ghost btn-sm" onClick={() => setReminder(p)}>Eslatma</button>
                  ) : (
                    <button className="btn btn-subtle btn-icon btn-sm"><Icons.more size={14} /></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={!!reminder}
        onClose={() => setReminder(null)}
        title="Eslatma yuborish"
        sub={reminder ? `${reminder.name} ota-onasiga` : ""}
        width={460}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setReminder(null)}>Bekor</button>
            <button className="btn btn-primary" onClick={() => { toast({ message: "Eslatma yuborildi · Telegram + SMS", icon: <Icons.send size={15} /> }); setReminder(null); }}>
              <Icons.send size={13} /> Yuborish
            </button>
          </>
        }
      >
        {reminder && (
          <>
            <div className="row" style={{ gap: 14, padding: 14, background: "var(--bg-2)", borderRadius: 10, marginBottom: 14 }}>
              <Avatar name={reminder.name} size="lg" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{reminder.name}</div>
                <div className="muted" style={{ fontSize: 11.5, marginTop: 2 }}>Ota-ona: Bobur Karimov · @bobur_karimov</div>
                <div className="row" style={{ gap: 8, marginTop: 6 }}>
                  <Badge kind="danger">{reminder.status === "OVERDUE" ? "Muddati o'tgan" : "Kutilmoqda"}</Badge>
                  <span style={{ fontSize: 12, fontWeight: 550, fontFeatureSettings: '"tnum"' }}>{reminder.amount.toLocaleString()} so'm</span>
                </div>
              </div>
            </div>
            <div className="field">
              <label className="field-label">Xabar matni</label>
              <textarea
                className="textarea"
                rows="4"
                defaultValue={`Hurmatli ota-ona,\n\n${reminder.name}ning Noyabr oyi uchun ${reminder.amount.toLocaleString()} so'mlik o'qish to'lovi ${reminder.status === "OVERDUE" ? "muddati o'tgan" : "kutilmoqda"}.\n\nIltimos, imkon qadar tezroq to'lovni amalga oshiring.`}
              />
            </div>
            <div className="field">
              <label className="field-label">Kanal</label>
              <div className="row" style={{ gap: 6 }}>
                <span className="filter-chip on"><Icons.send size={11} /> Telegram</span>
                <span className="filter-chip on">SMS</span>
                <span className="filter-chip">Email</span>
              </div>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

function AdminSettings() {
  return (
    <div className="content-narrow" style={{ maxWidth: 760 }}>
      <div className="page-head">
        <div>
          <div className="page-title">Sozlamalar</div>
          <div className="page-sub">Markaz va platforma sozlamalari</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="card-head"><div className="card-title">Markaz ma'lumotlari</div></div>
        <div className="card-pad">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="field"><label className="field-label">Markaz nomi</label><input className="input" defaultValue={TENANT.name} /></div>
            <div className="field"><label className="field-label">Slug (URL)</label><input className="input" defaultValue={TENANT.slug} /></div>
          </div>
          <div className="field"><label className="field-label">Manzil</label><input className="input" defaultValue="Toshkent sh., Yunusobod, Amir Temur 108" /></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="field"><label className="field-label">Telefon</label><input className="input" defaultValue="+998 71 200 33 44" /></div>
            <div className="field"><label className="field-label">Email</label><input className="input" defaultValue="info@bilim-ziyo.uz" /></div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="card-head"><div className="card-title">Bildirishnomalar</div></div>
        <div>
          {[
            ["Coin berilganda", "O'quvchi va ota-onaga", true],
            ["Vazifa berildi/tasdiqlandi", "O'quvchiga", true],
            ["Davomat: kelmagan o'quvchi", "Ota-onaga avtomatik", true],
            ["Haftalik hisobot", "Ota-onaga, har dushanba 09:00", true],
            ["To'lov eslatmasi", "3 kun oldin va muddati o'tganda", true],
            ["SMS dublikat", "Faqat muhim hollarda", false],
          ].map(([title, desc, on], i, arr) => (
            <div key={i} style={{ display: "flex", alignItems: "center", padding: "12px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 550 }}>{title}</div>
                <div style={{ fontSize: 11.5, color: "var(--text-3)", marginTop: 1 }}>{desc}</div>
              </div>
              <Toggle defaultOn={on} />
            </div>
          ))}
        </div>
      </div>

      <TelegramLinkCard />
      <TwoFactorCard />

      <div className="card">
        <div className="card-head"><div className="card-title">Xavfsizlik</div></div>
        <div>
          {[
            ["Brute-force himoyasi", "5 ta urinishdan keyin blok", true],
            ["Audit log", "Har bir harakat saqlanadi", true],
            ["IP whitelist", "Faqat ishonchli IP'lardan kirish", false],
          ].map(([title, desc, on], i, arr) => (
            <div key={i} style={{ display: "flex", alignItems: "center", padding: "12px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 550 }}>{title}</div>
                <div style={{ fontSize: 11.5, color: "var(--text-3)", marginTop: 1 }}>{desc}</div>
              </div>
              <Toggle defaultOn={on} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ===================== TELEGRAM LINK =====================
function TelegramLinkCard() {
  const [linked, setLinked] = React.useState(false);
  const [showLink, setShowLink] = React.useState(false);
  const [code, setCode] = React.useState("847293");
  const [secondsLeft, setSecondsLeft] = React.useState(600);
  const toast = useToast();

  React.useEffect(() => {
    if (!showLink) return;
    const timer = setInterval(() => setSecondsLeft(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [showLink]);

  const regenerate = () => {
    setCode(String(Math.floor(100000 + Math.random() * 900000)));
    setSecondsLeft(600);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="card-head spread">
        <div>
          <div className="card-title">Telegram bog'lash</div>
          <div className="card-sub">Bildirishnomalar va tezkor amallar uchun</div>
        </div>
        {linked && <Badge kind="success"><span className="badge-dot"></span>Ulangan</Badge>}
      </div>
      <div className="card-pad">
        {linked ? (
          <div className="row" style={{ gap: 14 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: "var(--info-soft)", color: "var(--info)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Icons.send size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>@sardor_hakimov</div>
              <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>Ulangan: 14 Yanvar 2025 · @EduPulseBot</div>
            </div>
            <button className="btn btn-danger-soft btn-sm" onClick={() => { setLinked(false); toast({ message: "Telegram uzildi" }); }}>
              Uzish
            </button>
          </div>
        ) : (
          <div className="row" style={{ gap: 14 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: "var(--bg-2)", color: "var(--text-3)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Icons.send size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>Telegram ulanmagan</div>
              <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                Coin berish, davomat, to'lov xabarlari Telegram'ga yuboriladi
              </div>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowLink(true)}>
              <Icons.link size={13} /> Ulash
            </button>
          </div>
        )}
      </div>

      <Modal
        open={showLink}
        onClose={() => setShowLink(false)}
        title="Telegram bog'lash"
        sub="3 oddiy qadam"
        width={460}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowLink(false)}>Bekor</button>
            <button className="btn btn-primary" onClick={() => { setLinked(true); setShowLink(false); toast({ message: "Telegram muvaffaqiyatli ulandi" }); }}>
              Tasdiqlangan
            </button>
          </>
        }
      >
        <div style={{ display: "grid", gap: 12 }}>
          <div className="row" style={{ gap: 11 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--primary-soft)", color: "var(--primary-2)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 }}>1</div>
            <div style={{ fontSize: 13 }}>Telegram da <strong>@EduPulseBot</strong> ni oching</div>
          </div>
          <div className="row" style={{ gap: 11 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--primary-soft)", color: "var(--primary-2)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 }}>2</div>
            <div style={{ fontSize: 13 }}><span className="mono" style={{ background: "var(--bg-2)", padding: "2px 6px", borderRadius: 4 }}>/start</span> buyrug'ini yuboring</div>
          </div>
          <div className="row" style={{ gap: 11, alignItems: "flex-start" }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--primary-soft)", color: "var(--primary-2)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 }}>3</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, marginBottom: 8 }}>Shu kodni kiriting:</div>
              <div className="code-box">{code}</div>
              <div className="row" style={{ justifyContent: "space-between", marginTop: 10 }}>
                <span style={{ fontSize: 12, color: secondsLeft < 60 ? "var(--danger)" : "var(--text-3)", fontFeatureSettings: '"tnum"', fontWeight: 600 }}>
                  <Icons.clock size={12} /> {mm}:{ss} qoldi
                </span>
                <button className="btn btn-subtle btn-sm" onClick={regenerate}>
                  Yangilash
                </button>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ===================== 2FA SETUP =====================
function TwoFactorCard() {
  const [enabled, setEnabled] = React.useState(false);
  const [showSetup, setShowSetup] = React.useState(false);
  const toast = useToast();

  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="card-head spread">
        <div>
          <div className="card-title">Ikki bosqichli tekshiruv (2FA)</div>
          <div className="card-sub">TOTP autentifikator orqali qo'shimcha himoya</div>
        </div>
        {enabled && <Badge kind="success"><span className="badge-dot"></span>Yoqilgan</Badge>}
      </div>
      <div className="card-pad">
        {enabled ? (
          <div className="row" style={{ gap: 14 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: "var(--success-soft)", color: "var(--success)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Icons.shield size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>2FA faol</div>
              <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>Google Authenticator · 10 ta backup kod yaratilgan</div>
            </div>
            <button className="btn btn-ghost btn-sm">Backup kodlar</button>
            <button className="btn btn-danger-soft btn-sm" onClick={() => { setEnabled(false); toast({ message: "2FA o'chirildi" }); }}>
              O'chirish
            </button>
          </div>
        ) : (
          <div className="row" style={{ gap: 14 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: "var(--bg-2)", color: "var(--text-3)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Icons.shield size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>2FA o'chirilgan</div>
              <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                Hisobingizni Google Authenticator yoki Authy bilan himoyalang
              </div>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowSetup(true)}>
              <Icons.lock size={13} /> Yoqish
            </button>
          </div>
        )}
      </div>

      <Modal
        open={showSetup}
        onClose={() => setShowSetup(false)}
        title="2FA sozlash"
        sub="Google Authenticator yoki Authy"
        width={460}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowSetup(false)}>Bekor</button>
            <button className="btn btn-primary" onClick={() => { setEnabled(true); setShowSetup(false); toast({ message: "2FA yoqildi" }); }}>
              <Icons.check size={13} /> Yoqish
            </button>
          </>
        }
      >
        <div className="stepper">
          <div className="step done"></div>
          <div className="step active"></div>
          <div className="step"></div>
        </div>

        <div style={{ textAlign: "center", marginBottom: 18 }}>
          <div className="qr-frame" style={{ marginBottom: 12 }}>
            <MiniQR size={180} />
          </div>
          <div className="muted" style={{ fontSize: 12 }}>
            QR kodni avtentifikator ilovasi orqali skanerlang
          </div>
        </div>

        <div className="field">
          <label className="field-label">Yoki qo'lda kiriting</label>
          <input className="input mono" readOnly value="JBSWY3DPEHPK3PXP" />
        </div>

        <div className="field">
          <label className="field-label">Ilovadan 6 raqamli kodni kiriting</label>
          <input className="input mono" placeholder="000000" maxLength={6} style={{ fontSize: 18, letterSpacing: "0.3em", textAlign: "center" }} />
        </div>

        <div style={{ background: "var(--info-soft)", padding: 12, borderRadius: 10, fontSize: 12, color: "oklch(40% 0.08 240)", marginBottom: 8 }}>
          <Icons.shield size={12} /> Yoqilgandan keyin 10 ta zaxira kod yaratiladi — ularni xavfsiz joyda saqlang
        </div>
      </Modal>
    </div>
  );
}

// ===================== CSV IMPORT =====================
function CSVImportModal({ open, onClose }) {
  const [step, setStep] = React.useState(1);
  const [fileName, setFileName] = React.useState("");
  const toast = useToast();

  const preview = [
    ["Karim", "Sodiqov", "9-sinf", "IELTS A1", "Olim Sodiqov", "+998 90 111 22 33"],
    ["Sevara", "Tursunova", "8-sinf", "Mat 8", "Dilshoda Tursunova", "+998 90 222 33 44"],
    ["Anvar", "Yo'ldoshev", "10-sinf", "IELTS B1", "Bahodir Yo'ldoshev", "+998 90 333 44 55"],
    ["Munavvar", "Rasulova", "8-sinf", "Mat 8", "Akmal Rasulov", "+998 90 444 55 66"],
    ["Jasur", "Holmurodov", "11-sinf", "Web Senior", "Ozod Holmurodov", "+998 90 555 66 77"],
  ];

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (f) {
      setFileName(f.name);
      setStep(2);
    }
  };

  const reset = () => { setStep(1); setFileName(""); };

  return (
    <Modal
      open={open}
      onClose={() => { onClose(); setTimeout(reset, 300); }}
      title="CSV import"
      sub="O'quvchilar ro'yxatini fayldan yuklang"
      width={620}
      footer={
        step === 1 ? (
          <button className="btn btn-ghost" onClick={onClose}>Yopish</button>
        ) : step === 2 ? (
          <>
            <button className="btn btn-ghost" onClick={() => setStep(1)}>Orqaga</button>
            <button className="btn btn-primary" onClick={() => setStep(3)}>
              <Icons.check size={13} /> Tasdiqlash
            </button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={() => { toast({ message: "Import yakunlandi" }); onClose(); reset(); }}>
            Yopish
          </button>
        )
      }
    >
      <div className="stepper">
        <div className={`step ${step >= 1 ? "done" : ""}`}></div>
        <div className={`step ${step >= 2 ? (step === 2 ? "active" : "done") : ""}`}></div>
        <div className={`step ${step >= 3 ? "done" : ""}`}></div>
      </div>

      {step === 1 && (
        <>
          <label className="dropzone">
            <div className="dz-icon"><Icons.download size={20} /></div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>CSV faylni shu yerga tashlang</div>
            <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>yoki bosib tanlang · max 5MB</div>
            <input type="file" accept=".csv" style={{ display: "none" }} onChange={handleFile} />
          </label>
          <div className="row" style={{ justifyContent: "space-between", marginTop: 14, padding: "10px 14px", background: "var(--info-soft)", borderRadius: 9, fontSize: 12.5, color: "oklch(40% 0.08 240)" }}>
            <span><Icons.bell size={12} /> CSV format: ism, familiya, sinf, guruh, ota-ona, telefon</span>
            <button className="btn btn-subtle btn-sm" style={{ color: "var(--info)" }}>Shablon yuklab olish</button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 12, padding: "10px 14px", background: "var(--bg-2)", borderRadius: 9 }}>
            <span style={{ fontSize: 13, fontWeight: 550 }}><Icons.download size={13} /> {fileName || "students.csv"}</span>
            <span className="muted" style={{ fontSize: 12 }}>{preview.length} ta qator topildi · 5 tasi ko'rsatilgan</span>
          </div>
          <div className="card" style={{ overflow: "hidden", maxHeight: 320, overflowY: "auto" }}>
            <table className="table">
              <thead>
                <tr><th>Ism</th><th>Familiya</th><th>Sinf</th><th>Guruh</th><th>Ota-ona</th><th>Telefon</th></tr>
              </thead>
              <tbody>
                {preview.map((row, i) => (
                  <tr key={i}>
                    {row.map((c, j) => <td key={j} style={{ fontSize: 12.5 }}>{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {step === 3 && (
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: "var(--success-soft)", color: "var(--success)",
            display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14,
          }}>
            <Icons.check size={32} strokeWidth={2.5} />
          </div>
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>Import yakunlandi</div>
          <div className="muted" style={{ fontSize: 13, marginBottom: 18 }}>5 ta o'quvchi muvaffaqiyatli qo'shildi</div>
          <div className="row" style={{ gap: 12, justifyContent: "center" }}>
            <Badge kind="success">5 ta muvaffaqiyatli</Badge>
            <Badge kind="warning">0 ta xato</Badge>
          </div>
        </div>
      )}
    </Modal>
  );
}

function Toggle({ defaultOn = false }) {
  const [on, setOn] = React.useState(defaultOn);
  return (
    <button
      onClick={() => setOn(!on)}
      style={{
        width: 36, height: 20,
        background: on ? "var(--primary)" : "var(--bg-2)",
        border: "1px solid",
        borderColor: on ? "var(--primary)" : "var(--border)",
        borderRadius: 999,
        position: "relative",
        transition: "background 0.18s, border-color 0.18s",
        cursor: "pointer",
      }}
    >
      <span style={{
        position: "absolute",
        top: 1, left: on ? 17 : 1,
        width: 16, height: 16,
        background: "#fff",
        borderRadius: "50%",
        transition: "left 0.18s",
        boxShadow: "0 1px 2px rgba(0,0,0,0.15)",
      }} />
    </button>
  );
}

Object.assign(window, {
  AdminDashboard, AdminStudents, AdminGroups, AdminTeachers,
  AdminReports, AdminShop, AdminPayments, AdminSettings, Toggle,
  TelegramLinkCard, TwoFactorCard, CSVImportModal,
});
