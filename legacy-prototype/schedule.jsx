// Schedule page (Admin): weekly grid + list + create/edit + holidays

function AdminSchedule() {
  const [view, setView] = React.useState("grid"); // grid | list
  const [editLesson, setEditLesson] = React.useState(null);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [filterTeacher, setFilterTeacher] = React.useState("all");
  const [filterDay, setFilterDay] = React.useState("all");

  const DAYS = [
    { id: 1, short: "Dush", full: "Dushanba" },
    { id: 2, short: "Sesh", full: "Seshanba" },
    { id: 3, short: "Chor", full: "Chorshanba" },
    { id: 4, short: "Pay", full: "Payshanba" },
    { id: 5, short: "Jum", full: "Juma" },
    { id: 6, short: "Sha", full: "Shanba" },
  ];

  const TIMES = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];

  const filtered = SCHEDULE.filter(s => {
    if (filterTeacher !== "all" && s.teacher !== filterTeacher) return false;
    if (filterDay !== "all" && s.day !== Number(filterDay)) return false;
    return true;
  });

  return (
    <div className="content-narrow">
      <div className="page-head">
        <div>
          <div className="page-title">Dars jadvali</div>
          <div className="page-sub">{SCHEDULE.length} ta dars · {GROUPS.length} ta guruh · 6 kunlik hafta</div>
        </div>
        <div className="page-actions">
          <div className="seg">
            <button className={view === "grid" ? "on" : ""} onClick={() => setView("grid")}>Hafta</button>
            <button className={view === "list" ? "on" : ""} onClick={() => setView("list")}>Ro'yxat</button>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => setCreateOpen(true)}>
            <Icons.plus size={13} /> Yangi dars
          </button>
        </div>
      </div>

      <div className="toolbar">
        <select className="select" style={{ width: "auto", padding: "6px 12px" }} value={filterTeacher} onChange={e => setFilterTeacher(e.target.value)}>
          <option value="all">Barcha o'qituvchilar</option>
          {TEACHERS.filter(t => !t.pending).map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
        </select>
        <select className="select" style={{ width: "auto", padding: "6px 12px" }} value={filterDay} onChange={e => setFilterDay(e.target.value)}>
          <option value="all">Barcha kunlar</option>
          {DAYS.map(d => <option key={d.id} value={d.id}>{d.full}</option>)}
        </select>
        <button className="filter-chip" style={{ marginLeft: "auto" }}>
          <Icons.export size={12} /> Excel
        </button>
      </div>

      {view === "grid" ? (
        <div className="schedule-grid" style={{ marginBottom: 18 }}>
          <div className="schedule-cell-head"></div>
          {DAYS.map(d => <div key={d.id} className="schedule-cell-head">{d.short}</div>)}

          {TIMES.map(time => (
            <React.Fragment key={time}>
              <div className="schedule-cell-time">{time}</div>
              {DAYS.map(d => {
                const lesson = filtered.find(l => l.day === d.id && l.start === time);
                return (
                  <div key={d.id} className="schedule-cell" onClick={() => lesson && setEditLesson(lesson)}>
                    {lesson && (
                      <div className={`lesson lesson-${lesson.color}`}>
                        <div className="lesson-title">{lesson.groupName}</div>
                        <div className="lesson-meta">{lesson.teacher.split(" ")[0]} · {lesson.room}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      ) : (
        <div className="card" style={{ overflow: "hidden", marginBottom: 18 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Guruh</th>
                <th>O'qituvchi</th>
                <th>Kun</th>
                <th>Vaqt</th>
                <th>Xona</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id} style={{ cursor: "pointer" }} onClick={() => setEditLesson(s)}>
                  <td>
                    <span className={`badge lesson-${s.color}`} style={{ borderColor: "transparent" }}>{s.groupName}</span>
                  </td>
                  <td>
                    <div className="cell-name">
                      <Avatar name={s.teacher} size="sm" />
                      <span style={{ fontSize: 13, fontWeight: 550 }}>{s.teacher}</span>
                    </div>
                  </td>
                  <td>{DAYS.find(d => d.id === s.day)?.full}</td>
                  <td style={{ fontFeatureSettings: '"tnum"', fontWeight: 550 }}>{s.start} — {s.end}</td>
                  <td className="muted">Xona {s.room}</td>
                  <td>
                    <button className="btn btn-subtle btn-icon btn-sm" onClick={e => { e.stopPropagation(); setEditLesson(s); }}>
                      <Icons.edit size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Holidays section */}
      <ScheduleHolidays />

      <ScheduleLessonModal
        open={!!editLesson || createOpen}
        onClose={() => { setEditLesson(null); setCreateOpen(false); }}
        lesson={editLesson}
        isNew={createOpen}
        days={DAYS}
      />
    </div>
  );
}

function ScheduleHolidays() {
  const [showAdd, setShowAdd] = React.useState(false);
  const toast = useToast();
  return (
    <div className="card">
      <div className="card-head spread">
        <div>
          <div className="card-title">Dam olish kunlari</div>
          <div className="card-sub">{HOLIDAYS.length} ta belgilangan kun · darslar avtomatik bekor qilinadi</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>
          <Icons.plus size={13} /> Qo'shish
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 10, padding: 16 }}>
        {HOLIDAYS.map(h => (
          <div key={h.id} className="card" style={{ padding: 14, display: "flex", alignItems: "center", gap: 11 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: "var(--coin-soft)", color: "var(--coin-2)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Icons.flag size={16} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{h.name}</div>
              <div className="muted" style={{ fontSize: 11.5, marginTop: 2, fontFeatureSettings: '"tnum"' }}>{h.date}</div>
            </div>
            <button className="btn btn-subtle btn-icon btn-sm" onClick={() => toast({ message: "Bayram o'chirildi" })}>
              <Icons.trash size={12} />
            </button>
          </div>
        ))}
      </div>

      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Dam olish kuni qo'shish"
        sub="Bu kun uchun darslar avtomatik bekor bo'ladi"
        width={420}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>Bekor</button>
            <button className="btn btn-primary" onClick={() => { toast({ message: "Bayram qo'shildi" }); setShowAdd(false); }}>
              Qo'shish
            </button>
          </>
        }
      >
        <div className="field"><label className="field-label">Nomi</label><input className="input" placeholder="Mustaqillik kuni" /></div>
        <div className="field"><label className="field-label">Sana</label><input className="input" type="date" /></div>
      </Modal>
    </div>
  );
}

function ScheduleLessonModal({ open, onClose, lesson, isNew, days }) {
  if (!open) return null;
  const toast = useToast();
  const [conflict, setConflict] = React.useState(false);
  const [groupId, setGroupId] = React.useState(lesson?.groupId || GROUPS[0].id);
  const [teacher, setTeacher] = React.useState(lesson?.teacher || TEACHERS[0].name);
  const [day, setDay] = React.useState(lesson?.day || 1);
  const [start, setStart] = React.useState(lesson?.start || "14:00");

  // Detect conflict
  React.useEffect(() => {
    const conflictItem = SCHEDULE.find(s =>
      s.id !== lesson?.id && s.teacher === teacher && s.day === Number(day) && s.start === start
    );
    setConflict(conflictItem || false);
  }, [teacher, day, start, lesson]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isNew ? "Yangi dars" : "Darsni tahrirlash"}
      sub={lesson?.groupName || "Jadvalga qo'shing"}
      width={520}
      footer={
        <>
          {!isNew && (
            <button className="btn btn-danger-soft" onClick={() => { toast({ message: "Dars o'chirildi" }); onClose(); }}>
              <Icons.trash size={13} /> O'chirish
            </button>
          )}
          <button className="btn btn-ghost" onClick={onClose}>Bekor</button>
          <button className="btn btn-primary" disabled={!!conflict} onClick={() => { toast({ message: "Dars saqlandi" }); onClose(); }}>
            <Icons.check size={13} /> Saqlash
          </button>
        </>
      }
    >
      {conflict && (
        <div className="conflict-banner">
          <Icons.shield size={14} />
          <span>⚠ <strong>{conflict.teacher}</strong> {days.find(d => d.id === conflict.day)?.full} {conflict.start} da allaqachon band ({conflict.groupName})</span>
        </div>
      )}

      <div className="field">
        <label className="field-label">Guruh</label>
        <select className="select" value={groupId} onChange={e => setGroupId(e.target.value)}>
          {GROUPS.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>
      <div className="field">
        <label className="field-label">O'qituvchi</label>
        <select className="select" value={teacher} onChange={e => setTeacher(e.target.value)}>
          {TEACHERS.filter(t => !t.pending).map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
        </select>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        <div className="field">
          <label className="field-label">Kun</label>
          <select className="select" value={day} onChange={e => setDay(Number(e.target.value))}>
            {days.map(d => <option key={d.id} value={d.id}>{d.full}</option>)}
          </select>
        </div>
        <div className="field"><label className="field-label">Boshlanish</label><input className="input" type="time" value={start} onChange={e => setStart(e.target.value)} /></div>
        <div className="field"><label className="field-label">Tugash</label><input className="input" type="time" defaultValue={lesson?.end || "15:30"} /></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="field"><label className="field-label">Xona</label><input className="input" defaultValue={lesson?.room || ""} placeholder="101" /></div>
        <div className="field">
          <label className="field-label">Takrorlanish</label>
          <select className="select">
            <option>Har hafta</option>
            <option>Har 2 hafta</option>
            <option>Bir martalik</option>
          </select>
        </div>
      </div>
    </Modal>
  );
}

Object.assign(window, {
  AdminSchedule,
});
