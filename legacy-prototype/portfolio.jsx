// Portfolio pages: Admin (manage), Student (my portfolio), Parent (child portfolio), Public (shareable)

// Mock decorative QR code (SVG) — same look as a real QR
function MiniQR({ size = 120 }) {
  // Pseudo-random pattern, deterministic
  const cells = 21;
  const cell = size / cells;
  const pattern = [];
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const v = (r * 31 + c * 17 + r * c * 7) % 5;
      if (v < 2) pattern.push({ r, c });
    }
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ background: "#fff" }}>
      {pattern.map(({ r, c }, i) => (
        <rect key={i} x={c * cell} y={r * cell} width={cell} height={cell} fill="#14211a" />
      ))}
      {/* Corner finders */}
      {[[0, 0], [cells - 7, 0], [0, cells - 7]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x * cell} y={y * cell} width={7 * cell} height={7 * cell} fill="#fff" />
          <rect x={x * cell} y={y * cell} width={7 * cell} height={7 * cell} fill="none" stroke="#14211a" strokeWidth={cell} />
          <rect x={(x + 2) * cell} y={(y + 2) * cell} width={3 * cell} height={3 * cell} fill="#14211a" />
        </g>
      ))}
    </svg>
  );
}

// ===================== ADMIN PORTFOLIO =====================

function AdminPortfolio() {
  const [studentId, setStudentId] = React.useState(STUDENTS[0].id);
  const student = STUDENTS.find(s => s.id === studentId);
  const [shareModal, setShareModal] = React.useState(false);
  const [settings, setSettings] = React.useState({
    isPublic: true,
    showStats: true,
    showBadges: true,
    showHistory: true,
    showComments: false,
  });
  const toast = useToast();
  const slug = student.fullName.toLowerCase().replace(/[^a-z]/g, "-");
  const url = `https://edupulse.uz/portfolio/${slug}`;

  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Portfolio boshqaruvi</div>
          <div className="page-sub">O'quvchi profili ulashuvi va ko'rinishini boshqaring</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => setShareModal(true)}>
            <Icons.link size={13} /> Ulashish
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => toast({ message: "PDF tayyorlanmoqda..." })}>
            <Icons.download size={13} /> PDF eksport
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 16 }}>
        {/* Left: portfolio preview */}
        <div>
          <div className="field">
            <label className="field-label">O'quvchini tanlang</label>
            <select className="select" value={studentId} onChange={e => setStudentId(e.target.value)}>
              {STUDENTS.map(s => <option key={s.id} value={s.id}>{s.fullName}</option>)}
            </select>
          </div>

          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ padding: "8px 14px", background: "var(--bg-2)", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8, fontSize: 11.5, color: "var(--text-3)" }}>
              <Icons.globe size={12} />
              <span className="mono" style={{ flex: 1 }}>{url}</span>
              <span className="badge badge-success"><span className="badge-dot"></span>Ochiq</span>
            </div>
            <div style={{ padding: 18, maxHeight: 600, overflowY: "auto" }}>
              <StudentPortfolioContent student={student} settings={settings} compact />
            </div>
          </div>
        </div>

        {/* Right: settings panel */}
        <div>
          <div className="card" style={{ marginBottom: 14 }}>
            <div className="card-head"><div className="card-title">Sozlamalar</div></div>
            <div>
              {[
                { key: "isPublic",     label: "Portfolio ochiq",       desc: "Link orqali kim ko'rishi mumkin" },
                { key: "showStats",    label: "Statistika ko'rinadi",  desc: "Coin, davomat, vazifa" },
                { key: "showBadges",   label: "Badge'lar ko'rinadi",   desc: "Yutuqlar kolleksiyasi" },
                { key: "showHistory",  label: "Coin tarixi ko'rinadi", desc: "Grafik dinamikasi" },
                { key: "showComments", label: "Izohlar ko'rinadi",     desc: "O'qituvchi sharhlari" },
              ].map((opt, i, arr) => (
                <div key={opt.key} style={{
                  padding: "12px 18px",
                  borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none",
                  display: "flex", alignItems: "center", gap: 10,
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 550 }}>{opt.label}</div>
                    <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 1 }}>{opt.desc}</div>
                  </div>
                  <Toggle defaultOn={settings[opt.key]} />
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head"><div className="card-title">QR ulashish</div></div>
            <div className="card-pad" style={{ textAlign: "center" }}>
              <div className="qr-frame" style={{ marginBottom: 14 }}>
                <MiniQR size={150} />
              </div>
              <div className="muted" style={{ fontSize: 11.5, marginBottom: 12 }}>
                Telefon kamerasi bilan oching
              </div>
              <button className="btn btn-ghost btn-sm" style={{ width: "100%" }} onClick={() => { navigator.clipboard?.writeText(url); toast({ message: "Link nusxalandi" }); }}>
                <Icons.link size={13} /> Linkni nusxalash
              </button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={shareModal}
        onClose={() => setShareModal(false)}
        title="Portfolio ulashish"
        sub={student.fullName}
        width={460}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShareModal(false)}>Yopish</button>
            <button className="btn btn-primary" onClick={() => { navigator.clipboard?.writeText(url); toast({ message: "Link nusxalandi" }); setShareModal(false); }}>
              <Icons.link size={13} /> Nusxalash
            </button>
          </>
        }
      >
        <div style={{ textAlign: "center", marginBottom: 14 }}>
          <div className="qr-frame" style={{ marginBottom: 14 }}>
            <MiniQR size={180} />
          </div>
        </div>
        <div className="field">
          <label className="field-label">Ulashish linki</label>
          <input className="input mono" readOnly value={url} />
          <span className="field-hint">Login talab qilinmaydi · faqat ochiq ma'lumotlar ko'rinadi</span>
        </div>
        <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
          <button className="filter-chip"><Icons.send size={11} /> Telegram</button>
          <button className="filter-chip">WhatsApp</button>
          <button className="filter-chip">Email</button>
          <button className="filter-chip">SMS</button>
        </div>
      </Modal>
    </div>
  );
}

// ===================== STUDENT PORTFOLIO =====================

function StudentPortfolio() {
  const me = STUDENTS[0];
  const toast = useToast();
  const slug = me.fullName.toLowerCase().replace(/[^a-z]/g, "-");
  const url = `https://edupulse.uz/portfolio/${slug}`;

  return (
    <div className="content-narrow" style={{ maxWidth: 920 }}>
      <div className="page-head">
        <div>
          <div className="page-title">Mening portfoliyom</div>
          <div className="page-sub">Yutuqlaringizni butun dunyo bilan ulashing</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => { navigator.clipboard?.writeText(url); toast({ message: "Link nusxalandi" }); }}>
            <Icons.link size={13} /> Link nusxalash
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => toast({ message: "PDF tayyorlanmoqda..." })}>
            <Icons.download size={13} /> PDF yuklash
          </button>
        </div>
      </div>

      <StudentPortfolioContent student={me} settings={{
        showStats: true, showBadges: true, showHistory: true, showComments: true,
      }} />
    </div>
  );
}

function ParentPortfolio() {
  const child = STUDENTS[0];
  const toast = useToast();
  const slug = child.fullName.toLowerCase().replace(/[^a-z]/g, "-");
  const url = `https://edupulse.uz/portfolio/${slug}`;

  return (
    <div className="content-narrow" style={{ maxWidth: 920 }}>
      <div className="page-head">
        <div>
          <div className="page-title">{child.fullName} · Portfolio</div>
          <div className="page-sub">Farzandingizning rasmiy profili</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => { navigator.clipboard?.writeText(url); toast({ message: "Link nusxalandi" }); }}>
            <Icons.link size={13} /> Link nusxalash
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => toast({ message: "PDF tayyorlanmoqda..." })}>
            <Icons.download size={13} /> PDF yuklash
          </button>
        </div>
      </div>

      <StudentPortfolioContent student={child} settings={{
        showStats: true, showBadges: true, showHistory: true, showComments: true,
      }} />
    </div>
  );
}

// Public (no auth needed) — for sharing
function PublicPortfolio({ studentId }) {
  const student = STUDENTS.find(s => s.id === studentId) || STUDENTS[0];
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", padding: "40px 24px" }}>
      <div style={{ maxWidth: 920, margin: "0 auto" }}>
        <StudentPortfolioContent student={student} settings={{
          showStats: true, showBadges: true, showHistory: true, showComments: false,
        }} />
        <div style={{ textAlign: "center", marginTop: 32, padding: 20, color: "var(--text-3)", fontSize: 12 }}>
          <div className="row" style={{ justifyContent: "center", gap: 8 }}>
            <div className="brand-mark" style={{ width: 24, height: 24, fontSize: 10 }}>EP</div>
            <span>EduPulse platformasida yaratilgan</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Shared portfolio content
function StudentPortfolioContent({ student, settings, compact = false }) {
  const g = GROUPS.find(g => g.id === student.group);
  const { current: currentLevel } = getLevelFor(student.coins);
  const earnedBadgeIds = ["b1", "b3", "b4", "b6", "b8"];
  const earned = BADGES.filter(b => earnedBadgeIds.includes(b.id));
  const tasksOk = TASKS.filter(t => t.studentId === student.id && t.status === "approved").length;
  const longestStreak = student.streak + 4; // mock

  const comments = [
    { from: "Aziza Karimova", role: "Ingliz tili o'qituvchisi", text: "Aziz juda tirishqoq talaba. Reading ko'nikmasi sezilarli darajada o'sdi. Test natijalari yuqori.", date: "12 Yanvar 2025" },
    { from: "Sherzod Tolipov", role: "Matematika o'qituvchisi", text: "Olimpiada masalalarini mustaqil yechmoqda. Mantiqiy fikrlash darajasi yoshiga nisbatan baland.", date: "8 Yanvar 2025" },
  ];

  return (
    <>
      <div className="portfolio-hero" style={{ marginBottom: 16, padding: compact ? 22 : 32 }}>
        <div style={{ position: "relative", zIndex: 1 }}>
          <div className="row" style={{ gap: 18, marginBottom: 18 }}>
            <Avatar name={student.fullName} size="xl" />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: compact ? 22 : 28, fontWeight: 600, letterSpacing: "-0.02em" }}>{student.fullName}</div>
              <div style={{ fontSize: 13, opacity: 0.85, marginTop: 4 }}>
                {g?.name} · {student.grade}
              </div>
              <div className="row" style={{ gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                <span className="level-pill" style={{ background: currentLevel.color, color: "#1a1a1a" }}>
                  {currentLevel.icon} {currentLevel.name}
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", background: "rgba(255,255,255,0.18)", borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
                  🔥 {student.streak} kun seriya
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", background: "rgba(255,255,255,0.18)", borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
                  🏆 #{student.rank}
                </span>
              </div>
            </div>
          </div>
          <div style={{ fontSize: 12, opacity: 0.75, letterSpacing: "0.05em", textTransform: "uppercase", fontWeight: 600 }}>
            {TENANT.name}
          </div>
        </div>
      </div>

      {settings.showStats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
          <div className="portfolio-stat">
            <div className="label">Jami coin</div>
            <div className="value" style={{ color: "var(--coin-2)" }}>{student.coins}</div>
          </div>
          <div className="portfolio-stat">
            <div className="label">Davomat</div>
            <div className="value" style={{ color: "var(--success)" }}>{student.attendance}%</div>
          </div>
          <div className="portfolio-stat">
            <div className="label">Bajarilgan vazifa</div>
            <div className="value">{tasksOk}</div>
          </div>
          <div className="portfolio-stat">
            <div className="label">Eng uzun seriya</div>
            <div className="value">{longestStreak} kun</div>
          </div>
        </div>
      )}

      {settings.showBadges && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-head">
            <div className="card-title">Badge kolleksiyasi</div>
            <span className="muted" style={{ marginLeft: "auto", fontSize: 12 }}>{earned.length} / {BADGES.length}</span>
          </div>
          <div style={{ padding: 16, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10 }}>
            {BADGES.map(b => {
              const owned = earnedBadgeIds.includes(b.id);
              return (
                <div key={b.id} className={`badge-card ${owned ? "" : "locked"}`} style={{ padding: "14px 10px" }}>
                  <div style={{ fontSize: 28 }}>{owned ? b.icon : "🔒"}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, marginTop: 6 }}>{owned ? b.name : "???"}</div>
                  <div style={{ fontSize: 10.5, color: "var(--text-3)", marginTop: 3 }}>{owned ? b.condition : "Yopiq"}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {settings.showHistory && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-head">
            <div className="card-title">Coin tarixi</div>
            <div className="card-sub">Oxirgi 5 hafta</div>
          </div>
          <div style={{ padding: 18 }}>
            <LineChart data={STUDENT_BALANCE_HISTORY} height={180} color="oklch(62% 0.14 65)" />
          </div>
        </div>
      )}

      {settings.showComments && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-head">
            <div className="card-title">O'qituvchilar izohi</div>
          </div>
          <div>
            {comments.map((c, i, arr) => (
              <div key={i} style={{ padding: "16px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
                <div className="row" style={{ gap: 11, marginBottom: 8 }}>
                  <Avatar name={c.from} size="sm" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{c.from}</div>
                    <div className="muted" style={{ fontSize: 11.5 }}>{c.role} · {c.date}</div>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: "var(--text-2)", lineHeight: 1.55, paddingLeft: 36 }}>
                  "{c.text}"
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-head">
          <div className="card-title">Challenge yutuqlari</div>
        </div>
        <div>
          {PAST_CHALLENGES.slice(0, 2).map((p, i, arr) => (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none" }}>
              <div style={{ fontSize: 26 }}>🏆</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                <div className="muted" style={{ fontSize: 11.5, marginTop: 2 }}>{p.endDate}</div>
              </div>
              <CoinPill amount={`+${p.reward}`} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

Object.assign(window, {
  AdminPortfolio, StudentPortfolio, ParentPortfolio, PublicPortfolio,
  StudentPortfolioContent, MiniQR,
});
