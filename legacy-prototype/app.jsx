// EduPulse — Main app shell
// Handles role switching, navigation, layout (sidebar + topbar + content)

const ROLE_DEFS = {
  superadmin: {
    label: "Superadmin",
    short: "Platforma",
    sections: [
      {
        label: "Asosiy",
        items: [
          { id: "dashboard", label: "Bosh sahifa",       icon: Icons.dashboard },
          { id: "tenants",   label: "Markazlar",         icon: Icons.building },
          { id: "audit",     label: "Audit log",         icon: Icons.shield },
          { id: "billing",   label: "Hisob-kitob",       icon: Icons.card },
          { id: "settings",  label: "Platform sozlama",  icon: Icons.settings },
        ],
      },
    ],
  },
  admin: {
    label: "Markaz Admin",
    short: "Admin",
    sections: [
      {
        label: "Asosiy",
        items: [
          { id: "dashboard",   label: "Bosh sahifa",  icon: Icons.dashboard },
          { id: "students",    label: "O'quvchilar",  icon: Icons.users, count: STUDENTS.length },
          { id: "groups",      label: "Guruhlar",     icon: Icons.layers, count: GROUPS.length },
          { id: "teachers",    label: "O'qituvchilar",icon: Icons.user,  count: TEACHERS.length },
        ],
      },
      {
        label: "Boshqaruv",
        items: [
          { id: "schedule",    label: "Dars jadvali", icon: Icons.cal },
          { id: "attendance",  label: "Davomat",      icon: Icons.check },
          { id: "tasks",       label: "Vazifalar",    icon: Icons.task },
          { id: "gamification",label: "Gamification", icon: Icons.trophy },
          { id: "shop",        label: "Do'kon",       icon: Icons.shop },
          { id: "payments",    label: "To'lovlar",    icon: Icons.card },
        ],
      },
      {
        label: "Hisobot",
        items: [
          { id: "reports",   label: "Hisobotlar",   icon: Icons.chart },
          { id: "portfolio", label: "Portfolio",    icon: Icons.user },
          { id: "settings",  label: "Sozlamalar",   icon: Icons.settings },
        ],
      },
    ],
  },
  teacher: {
    label: "O'qituvchi",
    short: "O'qituvchi",
    sections: [
      {
        label: "Bugun",
        items: [
          { id: "dashboard",  label: "Bosh sahifa",       icon: Icons.dashboard },
          { id: "coin-give",  label: "Coin berish",       icon: Icons.coin },
          { id: "attendance", label: "Davomat",            icon: Icons.check },
        ],
      },
      {
        label: "Guruhlar",
        items: [
          { id: "my-groups",  label: "Mening guruhlarim", icon: Icons.group },
          { id: "tasks",      label: "Vazifalar",          icon: Icons.task, count: 7 },
          { id: "leaderboard",label: "Reyting",            icon: Icons.trophy },
        ],
      },
    ],
  },
  student: {
    label: "O'quvchi",
    short: "Men",
    sections: [
      {
        items: [
          { id: "dashboard",    label: "Bosh sahifa",  icon: Icons.dashboard },
          { id: "history",      label: "Coin tarixi",  icon: Icons.coin },
          { id: "tasks",        label: "Vazifalarim",  icon: Icons.task },
          { id: "gamification", label: "Yutuqlarim",   icon: Icons.trophy },
          { id: "leaderboard",  label: "Reyting",      icon: Icons.star },
          { id: "shop",         label: "Do'kon",       icon: Icons.shop },
          { id: "portfolio",    label: "Portfoliyom",  icon: Icons.user },
        ],
      },
    ],
  },
  parent: {
    label: "Ota-ona",
    short: "Farzand",
    sections: [
      {
        items: [
          { id: "dashboard",  label: "Bosh sahifa",     icon: Icons.dashboard },
          { id: "coin",       label: "Coin tarixi",     icon: Icons.coin },
          { id: "attendance", label: "Davomat",          icon: Icons.cal },
          { id: "tasks",      label: "Vazifalar",        icon: Icons.task },
          { id: "reports",    label: "Hisobotlar",       icon: Icons.chart },
          { id: "portfolio",  label: "Portfolio",        icon: Icons.user },
        ],
      },
    ],
  },
};

const USERS = {
  superadmin: { name: "Platform Admin", email: "platform@edupulse.uz" },
  admin:      { name: "Sardor Hakimov", email: "sardor@bilim-ziyo.uz" },
  teacher:    { name: "Aziza Karimova", email: "aziza@bilim-ziyo.uz" },
  student:    { name: "Aziz Karimov",   email: "aziz.karimov@bilim-ziyo.uz" },
  parent:     { name: "Bobur Karimov",  email: "bobur.karimov@gmail.com" },
};

// page renderer
function renderPage(role, pageId, setPageId) {
  if (role === "superadmin") {
    switch (pageId) {
      case "tenants":  return <SuperadminTenants />;
      case "audit":    return <SuperadminAudit />;
      case "billing":  return <SuperadminBilling />;
      case "settings": return <SuperadminSettings />;
      default:         return <SuperadminDashboard />;
    }
  }
  if (role === "admin") {
    switch (pageId) {
      case "students":     return <AdminStudents />;
      case "groups":       return <AdminGroups />;
      case "teachers":     return <AdminTeachers />;
      case "schedule":     return <AdminSchedule />;
      case "gamification": return <AdminGamification />;
      case "portfolio":    return <AdminPortfolio />;
      case "reports":      return <AdminReports />;
      case "shop":         return <AdminShop />;
      case "payments":     return <AdminPayments />;
      case "settings":     return <AdminSettings />;
      case "attendance":   return <TeacherAttendance />;
      case "tasks":        return <TeacherTasks />;
      default:             return <AdminDashboard />;
    }
  }
  if (role === "teacher") {
    switch (pageId) {
      case "coin-give":   return <CoinGive />;
      case "attendance":  return <TeacherAttendance />;
      case "tasks":       return <TeacherTasks />;
      case "my-groups":   return <TeacherMyGroups />;
      case "leaderboard": return <StudentLeaderboard />;
      default:            return <TeacherDashboard onNav={setPageId} />;
    }
  }
  if (role === "student") {
    switch (pageId) {
      case "history":      return <StudentHistory />;
      case "tasks":        return <StudentTasks />;
      case "leaderboard":  return <StudentLeaderboard />;
      case "shop":         return <StudentShop />;
      case "gamification": return <StudentGamification />;
      case "portfolio":    return <StudentPortfolio />;
      default:             return <StudentDashboard />;
    }
  }
  if (role === "parent") {
    switch (pageId) {
      case "coin":       return <ParentCoinHistory />;
      case "attendance": return <ParentAttendancePage />;
      case "tasks":      return <ParentTasks />;
      case "reports":    return <ParentReports />;
      case "portfolio":  return <ParentPortfolio />;
      default:           return <ParentDashboard />;
    }
  }
  return null;
}

function Sidebar({ role, pageId, setPageId, switchRole }) {
  const def = ROLE_DEFS[role];
  const user = USERS[role];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">EP</div>
        <div>
          <div className="brand-name">EduPulse</div>
          <div className="brand-sub">Enterprise</div>
        </div>
      </div>

      {role !== "superadmin" && role !== "student" && (
        <div className="tenant-switch">
          <div className="tenant-avatar">BZ</div>
          <div className="tenant-info">
            <div className="tenant-name">{TENANT.name}</div>
            <div className="tenant-plan">{TENANT.plan} · {STUDENTS.length} o'quvchi</div>
          </div>
          <Icons.arrowRight size={12} />
        </div>
      )}

      <nav className="nav">
        {def.sections.map((section, i) => (
          <div key={i}>
            {section.label && <div className="nav-section-label">{section.label}</div>}
            {section.items.map(it => (
              <div
                key={it.id}
                className={`nav-item ${pageId === it.id ? "active" : ""}`}
                onClick={() => setPageId(it.id)}
              >
                <span className="nav-icon"><it.icon size={15} /></span>
                {it.label}
                {it.count !== undefined && <span className="nav-count">{it.count}</span>}
              </div>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-foot">
        <div className="user-chip" onClick={switchRole}>
          <Avatar name={user.name} size="sm" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="user-chip-name">{user.name}</div>
            <div className="user-chip-role">{def.label}</div>
          </div>
          <Icons.logout size={13} />
        </div>
      </div>
    </aside>
  );
}

function Topbar({ role, pageId, switchRole, openMobileMenu, openNotifs, openProfile }) {
  const def = ROLE_DEFS[role];
  const allItems = def.sections.flatMap(s => s.items);
  const current = allItems.find(i => i.id === pageId) || allItems[0];
  const user = USERS[role];

  return (
    <header className="topbar">
      <button className="topbar-action only-mobile" onClick={openMobileMenu}>
        <Icons.menu size={18} />
      </button>
      <div className="hidden-mobile">
        <div className="topbar-title">{current?.label}</div>
      </div>
      <div className="only-mobile-flex" style={{ alignItems: "center", gap: 8, flex: 1 }}>
        <div className="brand-mark" style={{ width: 26, height: 26, fontSize: 11 }}>EP</div>
        <span className="topbar-title" style={{ fontSize: 13 }}>{current?.label}</span>
      </div>
      <div className="topbar-search hidden-mobile">
        <Icons.search size={14} />
        <input placeholder={`${def.label} ichida qidirish...`} />
      </div>
      <button className="topbar-action" onClick={openNotifs}>
        <Icons.bell size={16} />
        <span className="dot"></span>
      </button>
      <button className="role-pill hidden-mobile" onClick={openProfile}>
        <Avatar name={user.name} size="sm" />
        <span>{def.short}</span>
        <Icons.arrowDown size={10} />
      </button>
      <button className="topbar-action only-mobile" onClick={openProfile}>
        <Avatar name={user.name} size="sm" />
      </button>
    </header>
  );
}

function MobileBottomNav({ role, pageId, setPageId }) {
  const def = ROLE_DEFS[role];
  // pick top 5 items across sections
  const items = def.sections.flatMap(s => s.items).slice(0, 5);
  return (
    <nav className="bottom-nav">
      {items.map(it => (
        <button
          key={it.id}
          onClick={() => setPageId(it.id)}
          className={pageId === it.id ? "on" : ""}
        >
          <span className="nav-icon"><it.icon size={18} /></span>
          {it.label.split(" ")[0]}
        </button>
      ))}
    </nav>
  );
}

function RoleSwitchModal({ open, onClose, current, onSelect }) {
  const roles = [
    { id: "superadmin", desc: "Platforma egasi — barcha markazlar ustidan nazorat", icon: Icons.shield, accent: "oklch(55% 0.12 290)" },
    { id: "admin",      desc: "Markaz boshqaruvi — o'qituvchi, o'quvchi, hisobot", icon: Icons.building, accent: "var(--primary)" },
    { id: "teacher",    desc: "Coin berish, davomat, vazifa tekshirish",            icon: Icons.user, accent: "oklch(60% 0.12 145)" },
    { id: "student",    desc: "Coin balans, vazifalar, reyting, do'kon",            icon: Icons.users, accent: "var(--coin-2)" },
    { id: "parent",     desc: "Farzand kuzatuv — read-only · real-time",            icon: Icons.heart, accent: "oklch(60% 0.13 25)" },
  ];

  return (
    <Modal open={open} onClose={onClose} title="Rolni almashtirish" sub="Har bir rol o'z vazifalari va imkoniyatlariga ega" width={560}>
      <div style={{ display: "grid", gap: 8 }}>
        {roles.map(r => {
          const def = ROLE_DEFS[r.id];
          const user = USERS[r.id];
          const active = current === r.id;
          return (
            <button
              key={r.id}
              onClick={() => { onSelect(r.id); onClose(); }}
              style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: 13,
                background: active ? "var(--primary-soft)" : "var(--surface)",
                border: "1.5px solid",
                borderColor: active ? "var(--primary)" : "var(--border)",
                borderRadius: 12,
                textAlign: "left",
              }}
            >
              <div style={{
                width: 38, height: 38, borderRadius: 10,
                background: r.accent,
                color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <r.icon size={17} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{def.label}</div>
                <div style={{ fontSize: 11.5, color: "var(--text-3)", marginTop: 1 }}>{r.desc}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11.5, fontWeight: 550 }}>{user.name}</div>
                {active && <Badge kind="primary" style={{ marginTop: 4 }}>Joriy</Badge>}
              </div>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

function MobileNavDrawer({ open, onClose, role, pageId, setPageId }) {
  if (!open) return null;
  const def = ROLE_DEFS[role];
  return (
    <div className="modal-backdrop" onClick={onClose} style={{ alignItems: "flex-start", justifyContent: "flex-start", padding: 0 }}>
      <div style={{
        background: "var(--bg-2)",
        width: 280,
        height: "100%",
        borderRight: "1px solid var(--border)",
        animation: "slideRight 0.2s ease-out",
        overflowY: "auto",
        padding: "12px 0",
      }} onClick={e => e.stopPropagation()}>
        <div className="brand">
          <div className="brand-mark">EP</div>
          <div>
            <div className="brand-name">EduPulse</div>
            <div className="brand-sub">{def.label}</div>
          </div>
        </div>
        <nav className="nav">
          {def.sections.map((section, i) => (
            <div key={i}>
              {section.label && <div className="nav-section-label">{section.label}</div>}
              {section.items.map(it => (
                <div
                  key={it.id}
                  className={`nav-item ${pageId === it.id ? "active" : ""}`}
                  onClick={() => { setPageId(it.id); onClose(); }}
                >
                  <span className="nav-icon"><it.icon size={15} /></span>
                  {it.label}
                  {it.count !== undefined && <span className="nav-count">{it.count}</span>}
                </div>
              ))}
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}

// Default pages per role
const DEFAULT_PAGE = {
  superadmin: "dashboard",
  admin: "dashboard",
  teacher: "dashboard",
  student: "dashboard",
  parent: "dashboard",
};

function App() {
  const [role, setRole] = React.useState("admin");
  const [pageId, setPageId] = React.useState(DEFAULT_PAGE.admin);
  const [showSwitch, setShowSwitch] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [showNotifs, setShowNotifs] = React.useState(false);
  const [showProfile, setShowProfile] = React.useState(false);

  const setRoleAndReset = (newRole) => {
    setRole(newRole);
    setPageId(DEFAULT_PAGE[newRole]);
  };

  return (
    <ToastProvider>
      <div className="app">
        <Sidebar
          role={role}
          pageId={pageId}
          setPageId={setPageId}
          switchRole={() => setShowSwitch(true)}
        />
        <div className="main">
          <Topbar
            role={role}
            pageId={pageId}
            switchRole={() => setShowSwitch(true)}
            openMobileMenu={() => setMobileOpen(true)}
            openNotifs={() => setShowNotifs(true)}
            openProfile={() => setShowProfile(true)}
          />
          <div className="content">
            {renderPage(role, pageId, setPageId)}
          </div>
        </div>
        <MobileBottomNav role={role} pageId={pageId} setPageId={setPageId} />
        <RoleSwitchModal
          open={showSwitch}
          onClose={() => setShowSwitch(false)}
          current={role}
          onSelect={setRoleAndReset}
        />
        <MobileNavDrawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          role={role}
          pageId={pageId}
          setPageId={setPageId}
        />
        <NotificationsModal
          open={showNotifs}
          onClose={() => setShowNotifs(false)}
        />
        <ProfileMenuModal
          open={showProfile}
          onClose={() => setShowProfile(false)}
          user={USERS[role]}
          role={role}
          onSwitch={() => setShowSwitch(true)}
        />
      </div>
    </ToastProvider>
  );
}

// Add slideRight keyframe for mobile drawer
const styleEl = document.createElement("style");
styleEl.textContent = `
  @keyframes slideRight {
    from { transform: translateX(-100%); }
    to { transform: translateX(0); }
  }
`;
document.head.appendChild(styleEl);

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
