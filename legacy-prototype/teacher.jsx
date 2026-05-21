// Teacher pages: Dashboard, Coin give panel, Attendance, Tasks, My Groups

function TeacherDashboard({ onNav }) {
  const teacher = TEACHERS[0]; // Aziza
  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Salom, {teacher.name.split(" ")[0]} 👋</div>
          <div className="page-sub">Bugun · {formatUzDate()}</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-coin" onClick={() => onNav("coin-give")}>
            <Icons.coin size={14} /> Coin berish
          </button>
        </div>
      </div>

      <div className="stat-grid">
        <Stat label="Mening guruhlarim" value="2" meta="26 o'quvchi" icon={Icons.group} />
        <Stat label="Bugungi dars" value="3" meta="14:00 dan boshlanadi" icon={Icons.clock} />
        <Stat label="Bu hafta bergan coin" value="245" delta="+12%" deltaDir="up" icon={Icons.coin} />
        <Stat label="Kutilayotgan vazifa" value="7" meta="tekshirilishi kerak" icon={Icons.task} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16, marginBottom: 16 }}>
        <div className="card">
          <div className="card-head spread">
            <div>
              <div className="card-title">Bugungi jadval</div>
              <div className="card-sub">3 ta dars · 14:00 — 19:00</div>
            </div>
          </div>
          <div>
            {[
              { time: "14:00 — 15:30", group: "IELTS Boshlang'ich · A1",  room: "Xona 3",  status: "upcoming" },
              { time: "16:00 — 17:30", group: "IELTS Intermediate · B1", room: "Xona 5",  status: "upcoming" },
              { time: "17:45 — 19:15", group: "IELTS Advanced · C1",      room: "Xona 5",  status: "upcoming" },
            ].map((l, i, arr) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
                <div style={{ width: 4, alignSelf: "stretch", background: "var(--primary)", borderRadius: 2 }} />
                <div style={{ flex: 1 }}>
                  <div className="row" style={{ gap: 10 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text-2)", fontFeatureSettings: '"tnum"' }}>{l.time}</span>
                    <span className="badge"><span className="badge-dot"></span>{l.room}</span>
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 550, marginTop: 4 }}>{l.group}</div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => onNav("attendance")}>
                  Davomat
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-head spread">
            <div>
              <div className="card-title">Tezkor amallar</div>
            </div>
          </div>
          <div className="card-pad" style={{ display: "grid", gap: 8 }}>
            <QuickAction icon={Icons.coin} title="Coin berish" desc="O'quvchiga rag'bat" onClick={() => onNav("coin-give")} accent="coin" />
            <QuickAction icon={Icons.check} title="Davomat belgilash" desc="Bugungi guruh uchun" onClick={() => onNav("attendance")} />
            <QuickAction icon={Icons.task} title="Vazifa berish" desc="Yangi vazifa kiritish" onClick={() => onNav("tasks")} />
            <QuickAction icon={Icons.chart} title="Statistika" desc="Mening guruhlarim" onClick={() => onNav("my-groups")} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head spread">
          <div>
            <div className="card-title">Oxirgi bergan coinlar</div>
            <div className="card-sub">Bugun</div>
          </div>
          <button className="btn btn-subtle btn-sm">Hammasi <Icons.arrowRight size={12} /></button>
        </div>
        <div>
          {RECENT_TX.filter(t => t.actor === teacher.name).slice(0, 5).map((t, i, arr) => {
            const s = STUDENTS.find(s => s.id === t.studentId);
            return (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
                <Avatar name={s?.fullName} size="sm" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 550 }}>{s?.fullName}</div>
                  <div style={{ fontSize: 11.5, color: "var(--text-3)" }}>{t.note}</div>
                </div>
                <CoinPill amount={t.amount} signed />
                <span className="muted" style={{ fontSize: 11.5, minWidth: 80, textAlign: "right" }}>{t.time}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function QuickAction({ icon: IconC, title, desc, onClick, accent }) {
  return (
    <button onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: 12,
      background: accent === "coin" ? "var(--coin-soft)" : "var(--surface)",
      border: "1px solid",
      borderColor: accent === "coin" ? "transparent" : "var(--border)",
      borderRadius: 11,
      textAlign: "left",
      transition: "transform 0.08s, border-color 0.15s",
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: 9,
        background: accent === "coin" ? "var(--coin)" : "var(--primary-soft)",
        color: accent === "coin" ? "var(--coin-fg)" : "var(--primary-2)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <IconC size={15} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 1 }}>{desc}</div>
      </div>
      <Icons.arrowRight size={13} />
    </button>
  );
}

// Coin Give Panel — the centerpiece interaction
function CoinGive() {
  const toast = useToast();
  const [selectedGroup, setSelectedGroup] = React.useState("g1");
  const [selectedIds, setSelectedIds] = React.useState([]);
  const [amount, setAmount] = React.useState(10);
  const [note, setNote] = React.useState("");
  const [confirming, setConfirming] = React.useState(false);

  const groupStudents = STUDENTS.filter(s => s.group === selectedGroup);

  const toggle = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const selectAll = () => {
    if (selectedIds.length === groupStudents.length) setSelectedIds([]);
    else setSelectedIds(groupStudents.map(s => s.id));
  };

  const submit = () => {
    if (selectedIds.length === 0 || amount <= 0) return;
    setConfirming(false);
    selectedIds.forEach(id => {
      const s = STUDENTS.find(ss => ss.id === id);
      if (s) s.coins += amount;
    });
    toast({
      kind: "coin",
      message: `${selectedIds.length} o'quvchiga +${amount} coin berildi`,
    });
    setSelectedIds([]);
    setNote("");
  };

  const quickNotes = [
    "Darsda aktiv qatnashgani uchun",
    "To'g'ri javob berdi",
    "Doskaga chiqdi",
    "Uy vazifasi a'lo",
    "Boshqalarga yordam berdi",
    "Yaxshi xulq",
  ];

  return (
    <div className="content-narrow" style={{ maxWidth: 1100 }}>
      <div className="page-head">
        <div>
          <div className="page-title">Coin berish</div>
          <div className="page-sub">O'quvchilarni rag'batlantirish · darhol ota-onaga xabar boradi</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 16 }}>
        {/* Left: student picker */}
        <div className="card" style={{ overflow: "hidden" }}>
          <div className="card-head spread">
            <div>
              <div className="card-title">O'quvchilarni tanlang</div>
              <div className="card-sub">{selectedIds.length} ta tanlangan · {groupStudents.length} ta jami</div>
            </div>
            <button className="btn btn-subtle btn-sm" onClick={selectAll}>
              {selectedIds.length === groupStudents.length ? "Bekor qilish" : "Hammasi"}
            </button>
          </div>

          <div style={{ padding: "12px 14px 8px", display: "flex", gap: 6, flexWrap: "wrap", borderBottom: "1px solid var(--line)" }}>
            {GROUPS.slice(0, 4).map(g => (
              <button
                key={g.id}
                className={`filter-chip ${selectedGroup === g.id ? "on" : ""}`}
                onClick={() => { setSelectedGroup(g.id); setSelectedIds([]); }}
              >
                {g.name.split("·")[0].trim()}
              </button>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, padding: 10 }}>
            {groupStudents.map(s => {
              const selected = selectedIds.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => toggle(s.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: 11,
                    background: selected ? "var(--primary-soft)" : "var(--surface)",
                    border: "1.5px solid",
                    borderColor: selected ? "var(--primary)" : "var(--border)",
                    borderRadius: 11,
                    textAlign: "left",
                    transition: "all 0.12s",
                  }}
                >
                  <Avatar name={s.fullName} size="sm" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 550, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {s.fullName}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--text-3)" }}>
                      {s.coins} coin
                    </div>
                  </div>
                  <div style={{
                    width: 18, height: 18,
                    borderRadius: 5,
                    border: "1.5px solid",
                    borderColor: selected ? "var(--primary)" : "var(--border-2)",
                    background: selected ? "var(--primary)" : "transparent",
                    color: "#fff",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}>
                    {selected && <Icons.check size={11} strokeWidth={3} />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: amount + note */}
        <div>
          <div className="card" style={{ marginBottom: 14 }}>
            <div className="card-head"><div className="card-title">Coin miqdori</div></div>
            <div className="card-pad">
              <div className="row" style={{ gap: 8, justifyContent: "center", padding: "8px 0 14px" }}>
                <button className="btn btn-ghost btn-icon" onClick={() => setAmount(Math.max(1, amount - 5))}>
                  <Icons.arrowDown size={14} />
                </button>
                <div style={{
                  flex: 1,
                  textAlign: "center",
                  background: "var(--coin-soft)",
                  border: "1.5px solid var(--coin)",
                  borderRadius: 12,
                  padding: "14px 10px",
                }}>
                  <div style={{ fontSize: 30, fontWeight: 600, color: "var(--coin-fg)", lineHeight: 1, fontFeatureSettings: '"tnum"' }}>
                    +{amount}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--coin-2)", marginTop: 3, fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                    coin
                  </div>
                </div>
                <button className="btn btn-ghost btn-icon" onClick={() => setAmount(amount + 5)}>
                  <Icons.arrowUp size={14} />
                </button>
              </div>
              <div className="row" style={{ gap: 5, justifyContent: "center", flexWrap: "wrap" }}>
                {[5, 10, 15, 20, 25, 50].map(v => (
                  <button
                    key={v}
                    onClick={() => setAmount(v)}
                    className={`filter-chip ${amount === v ? "on" : ""}`}
                    style={{ minWidth: 38, justifyContent: "center" }}
                  >
                    +{v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 14 }}>
            <div className="card-head"><div className="card-title">Sabab (ixtiyoriy)</div></div>
            <div className="card-pad">
              <textarea
                className="textarea"
                placeholder="Nima uchun coin berasiz?..."
                value={note}
                onChange={e => setNote(e.target.value)}
              />
              <div className="row" style={{ flexWrap: "wrap", gap: 5, marginTop: 10 }}>
                {quickNotes.map(q => (
                  <button
                    key={q}
                    onClick={() => setNote(q)}
                    className="filter-chip"
                    style={{ fontSize: 11 }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            className="btn btn-coin btn-lg"
            style={{ width: "100%" }}
            disabled={selectedIds.length === 0}
            onClick={() => setConfirming(true)}
          >
            <Icons.coin size={15} />
            {selectedIds.length === 0
              ? "O'quvchi tanlang"
              : `${selectedIds.length} o'quvchiga +${amount} coin berish`}
          </button>
        </div>
      </div>

      <Modal
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Coin berishni tasdiqlang"
        sub="Bu amal qaytarib bo'lmaydi. Audit log'ga yoziladi."
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setConfirming(false)}>Bekor</button>
            <button className="btn btn-coin" onClick={submit}>
              <Icons.check size={14} /> Tasdiqlash
            </button>
          </>
        }
      >
        <div style={{ display: "grid", gap: 14 }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span className="muted">O'quvchilar</span>
            <span style={{ fontWeight: 550 }}>{selectedIds.length} ta</span>
          </div>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span className="muted">Har biriga</span>
            <CoinPill amount={`+${amount}`} />
          </div>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span className="muted">Jami</span>
            <CoinPill amount={`+${amount * selectedIds.length}`} />
          </div>
          {note && (
            <>
              <div className="divider" style={{ margin: 0 }} />
              <div>
                <div className="muted" style={{ marginBottom: 4 }}>Sabab</div>
                <div style={{ fontSize: 13 }}>"{note}"</div>
              </div>
            </>
          )}
          <div style={{ background: "var(--info-soft)", padding: 11, borderRadius: 9, fontSize: 12, color: "oklch(40% 0.08 240)" }}>
            <Icons.bell size={12} /> O'quvchi va ota-onaga darhol Telegram orqali xabar yuboriladi
          </div>
        </div>
      </Modal>
    </div>
  );
}

// Attendance
function TeacherAttendance() {
  const toast = useToast();
  const [selectedGroup, setSelectedGroup] = React.useState("g1");
  const [attendance, setAttendance] = React.useState({});
  const [qrOpen, setQrOpen] = React.useState(false);

  const groupStudents = STUDENTS.filter(s => s.group === selectedGroup);

  const setStatus = (id, status) => {
    setAttendance(prev => ({ ...prev, [id]: status }));
  };

  const stats = {
    present: groupStudents.filter(s => attendance[s.id] === "present").length,
    absent:  groupStudents.filter(s => attendance[s.id] === "absent").length,
    late:    groupStudents.filter(s => attendance[s.id] === "late").length,
  };
  const marked = stats.present + stats.absent + stats.late;
  const today = formatUzDate();

  const save = () => {
    toast({ message: `Davomat saqlandi · ${marked} o'quvchi belgilandi` });
    setAttendance({});
  };

  const presetAllPresent = () => {
    const all = {};
    groupStudents.forEach(s => all[s.id] = "present");
    setAttendance(all);
  };

  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Davomat</div>
          <div className="page-sub">{today}</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-coin btn-sm" onClick={() => setQrOpen(true)}>
            <Icons.zap size={13} /> QR Davomat
          </button>
          <button className="btn btn-ghost btn-sm" onClick={presetAllPresent}>Hammasi keldi</button>
          <button className="btn btn-primary btn-sm" disabled={marked === 0} onClick={save}>
            <Icons.check size={13} /> Saqlash ({marked})
          </button>
        </div>
      </div>

      <QRAttendanceModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        groupName={GROUPS.find(g => g.id === selectedGroup)?.name}
        students={groupStudents}
      />

      <div className="row" style={{ marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        {GROUPS.slice(0, 3).map(g => (
          <button
            key={g.id}
            className={`filter-chip ${selectedGroup === g.id ? "on" : ""}`}
            onClick={() => { setSelectedGroup(g.id); setAttendance({}); }}
          >
            {g.name}
          </button>
        ))}
      </div>

      <div className="stat-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <div className="stat">
          <div className="stat-label"><Icons.check size={13} /> Keldi</div>
          <div className="stat-value" style={{ color: "var(--success)" }}>{stats.present}</div>
        </div>
        <div className="stat">
          <div className="stat-label"><Icons.clock size={13} /> Kech keldi</div>
          <div className="stat-value" style={{ color: "oklch(60% 0.13 65)" }}>{stats.late}</div>
        </div>
        <div className="stat">
          <div className="stat-label"><Icons.x size={13} /> Kelmadi</div>
          <div className="stat-value" style={{ color: "var(--danger)" }}>{stats.absent}</div>
        </div>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <div className="card-head">
          <div className="card-title">{GROUPS.find(g => g.id === selectedGroup)?.name}</div>
          <div className="muted" style={{ marginLeft: "auto", fontSize: 12 }}>
            {groupStudents.length} ta o'quvchi
          </div>
        </div>
        <div>
          {groupStudents.map((s, i, arr) => {
            const status = attendance[s.id];
            return (
              <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
                <Avatar name={s.fullName} size="sm" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 550 }}>{s.fullName}</div>
                  <div style={{ fontSize: 11.5, color: "var(--text-3)" }}>{s.grade} · davomat {s.attendance}%</div>
                </div>
                <div className="seg">
                  {[
                    { v: "present", label: "Keldi",  color: "var(--success)" },
                    { v: "late",    label: "Kech",   color: "oklch(60% 0.13 65)" },
                    { v: "absent",  label: "Yo'q",  color: "var(--danger)" },
                  ].map(opt => (
                    <button
                      key={opt.v}
                      onClick={() => setStatus(s.id, opt.v)}
                      className={status === opt.v ? "on" : ""}
                      style={status === opt.v ? { background: opt.color, color: "#fff" } : {}}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TeacherTasks() {
  const toast = useToast();
  const [tab, setTab] = React.useState("pending");
  const [tasks, setTasks] = React.useState(TASKS);

  const filtered = tasks.filter(t => t.status === tab);

  const decide = (id, decision) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: decision } : t));
    toast({
      kind: decision === "approved" ? "coin" : "",
      message: decision === "approved" ? "Vazifa qabul qilindi · coin berildi" : "Vazifa rad etildi",
    });
  };

  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Vazifalar</div>
          <div className="page-sub">Berilgan vazifalarni boshqarish</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary btn-sm"><Icons.plus size={13} /> Yangi vazifa</button>
        </div>
      </div>

      <div className="seg" style={{ marginBottom: 14 }}>
        <button onClick={() => setTab("pending")} className={tab === "pending" ? "on" : ""}>
          Kutilmoqda ({tasks.filter(t => t.status === "pending").length})
        </button>
        <button onClick={() => setTab("approved")} className={tab === "approved" ? "on" : ""}>
          Qabul qilingan ({tasks.filter(t => t.status === "approved").length})
        </button>
        <button onClick={() => setTab("rejected")} className={tab === "rejected" ? "on" : ""}>
          Rad etilgan ({tasks.filter(t => t.status === "rejected").length})
        </button>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 50, textAlign: "center", color: "var(--text-3)" }}>
            Bu yerda hech narsa yo'q
          </div>
        ) : filtered.map((t, i, arr) => {
          const s = STUDENTS.find(s => s.id === t.studentId);
          return (
            <div key={t.id} style={{ padding: "14px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
              <div className="row" style={{ alignItems: "flex-start" }}>
                <Avatar name={s?.fullName} size="sm" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="row" style={{ gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 550 }}>{s?.fullName}</span>
                    <span className="muted" style={{ fontSize: 11.5 }}>
                      {GROUPS.find(g => g.id === s?.group)?.name}
                    </span>
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 550, marginBottom: 6, color: "var(--text)" }}>
                    {t.title}
                  </div>
                  <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                    <CoinPill amount={`+${t.reward}`} />
                    {t.deadline && (
                      <span className="badge"><Icons.clock size={11} /> {t.deadline}</span>
                    )}
                  </div>
                </div>
                {t.status === "pending" ? (
                  <div className="row" style={{ gap: 6 }}>
                    <button className="btn btn-danger-soft btn-sm" onClick={() => decide(t.id, "rejected")}>
                      <Icons.x size={13} /> Qilmadi
                    </button>
                    <button className="btn btn-coin btn-sm" onClick={() => decide(t.id, "approved")}>
                      <Icons.check size={13} /> Qildi
                    </button>
                  </div>
                ) : t.status === "approved" ? (
                  <Badge kind="success"><Icons.check size={11} /> Qabul qilingan</Badge>
                ) : (
                  <Badge kind="danger"><Icons.x size={11} /> Rad etilgan</Badge>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TeacherMyGroups() {
  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Mening guruhlarim</div>
          <div className="page-sub">2 ta faol guruh · 26 o'quvchi</div>
        </div>
      </div>

      {GROUPS.slice(0, 2).map(g => {
        const groupStudents = STUDENTS.filter(s => s.group === g.id);
        return (
          <div key={g.id} className="card" style={{ marginBottom: 14, overflow: "hidden" }}>
            <div className="card-head spread">
              <div className="row" style={{ gap: 12 }}>
                <div className={`avatar avatar-${g.color}`} style={{ width: 36, height: 36, borderRadius: 10 }}>
                  {g.name.split(" ")[0].slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="card-title">{g.name}</div>
                  <div className="card-sub">{groupStudents.length} o'quvchi · Du, Cho, Ju · 14:00</div>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm">Batafsil</button>
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>O'quvchi</th>
                  <th>Coin</th>
                  <th>Davomat</th>
                  <th>Bugun</th>
                  <th style={{ width: 50 }}></th>
                </tr>
              </thead>
              <tbody>
                {groupStudents.map(s => {
                  const att = TODAY_ATT[s.id];
                  return (
                    <tr key={s.id}>
                      <td>
                        <div className="cell-name">
                          <Avatar name={s.fullName} size="sm" />
                          <div className="cell-name-text">
                            <div className="cell-name-primary">{s.fullName}</div>
                          </div>
                        </div>
                      </td>
                      <td><CoinPill amount={s.coins} /></td>
                      <td>
                        <div className="row" style={{ gap: 8, minWidth: 110 }}>
                          <div className="progress" style={{ flex: 1, height: 5 }}>
                            <div style={{ width: `${s.attendance}%`, background: s.attendance > 90 ? "var(--success)" : "var(--coin-2)" }} />
                          </div>
                          <span style={{ fontSize: 11.5, color: "var(--text-2)", fontWeight: 550 }}>{s.attendance}%</span>
                        </div>
                      </td>
                      <td>
                        {att === "present" && <Badge kind="success">Keldi</Badge>}
                        {att === "late" && <Badge kind="warning">Kech</Badge>}
                        {att === "absent" && <Badge kind="danger">Kelmadi</Badge>}
                        {!att && <span className="muted">—</span>}
                      </td>
                      <td><button className="btn btn-subtle btn-icon btn-sm"><Icons.more size={14} /></button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}

// QR Attendance modal — fullscreen-style with live scan feed
function QRAttendanceModal({ open, onClose, groupName, students }) {
  const [secondsLeft, setSecondsLeft] = React.useState(300);
  const [scanned, setScanned] = React.useState([]);

  React.useEffect(() => {
    if (!open) {
      setSecondsLeft(300);
      setScanned([]);
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft(s => Math.max(0, s - 1));
    }, 1000);
    // Mock scanned arrivals (every 4 seconds, up to 4 students)
    const arrival = setInterval(() => {
      setScanned(prev => {
        if (prev.length >= Math.min(4, students.length)) return prev;
        const next = students[prev.length];
        if (!next) return prev;
        return [...prev, { ...next, time: new Date().toLocaleTimeString("uz", { hour: "2-digit", minute: "2-digit" }) }];
      });
    }, 4000);
    return () => { clearInterval(timer); clearInterval(arrival); };
  }, [open, students]);

  if (!open) return null;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 720 }} onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div style={{ flex: 1 }}>
            <div className="modal-title">QR Davomat — {groupName}</div>
            <div className="modal-sub">O'quvchilar telefondan skanerlasin</div>
          </div>
          <button className="btn btn-subtle btn-icon" onClick={onClose}>
            <Icons.x size={15} />
          </button>
        </div>
        <div className="modal-body" style={{ padding: 24 }}>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 24, alignItems: "start" }}>
            <div style={{ textAlign: "center" }}>
              <div className="qr-frame" style={{ marginBottom: 14 }}>
                <MiniQR size={240} />
              </div>
              <div style={{
                fontSize: 14, fontWeight: 600, color: secondsLeft <= 30 ? "var(--danger)" : "var(--text-2)",
                fontFeatureSettings: '"tnum"',
              }}>
                <Icons.clock size={13} /> {mm}:{ss} qoldi
              </div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 10 }} onClick={() => setSecondsLeft(300)}>
                Yangilash
              </button>
            </div>

            <div>
              <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
                <span className="card-title">Skanerlaganlar</span>
                <span className="badge badge-success">
                  <span className="badge-dot pulse-dot"></span>
                  {scanned.length} / {students.length}
                </span>
              </div>
              <div style={{ maxHeight: 320, overflowY: "auto", display: "grid", gap: 6 }}>
                {scanned.length === 0 ? (
                  <div style={{ padding: 30, textAlign: "center", color: "var(--text-3)", fontSize: 12.5, background: "var(--bg-2)", borderRadius: 12 }}>
                    Hali hech kim skanerlamadi
                  </div>
                ) : scanned.map((s, i) => (
                  <div key={s.id} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "8px 12px", background: "var(--success-soft)",
                    borderRadius: 10, animation: "toastIn 0.3s",
                  }}>
                    <Avatar name={s.fullName} size="sm" />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 550 }}>{s.fullName}</div>
                      <div style={{ fontSize: 11, color: "var(--text-3)" }}>belgilangan: {s.time}</div>
                    </div>
                    <Icons.check size={14} />
                  </div>
                ))}
                {/* Pending placeholder */}
                {students.slice(scanned.length, scanned.length + 3).map(s => (
                  <div key={s.id} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "8px 12px", borderRadius: 10, opacity: 0.45,
                  }}>
                    <Avatar name={s.fullName} size="sm" />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 550 }}>{s.fullName}</div>
                      <div style={{ fontSize: 11, color: "var(--text-3)" }}>kutilmoqda...</div>
                    </div>
                    <Icons.clock size={14} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>Yopish</button>
          <button className="btn btn-primary" onClick={onClose}>
            <Icons.check size={13} /> Davomatni saqlash ({scanned.length})
          </button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, {
  TeacherDashboard, CoinGive, TeacherAttendance, TeacherTasks, TeacherMyGroups,
  QRAttendanceModal,
});
