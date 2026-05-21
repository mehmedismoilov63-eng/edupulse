// Shared icons + small components
// All icons: 1.6 stroke, 16px viewbox, simple geometric, professional

const Icon = ({ d, size = 16, fill = false, viewBox = "0 0 24 24", strokeWidth = 1.7 }) => (
  <svg
    width={size}
    height={size}
    viewBox={viewBox}
    fill={fill ? "currentColor" : "none"}
    stroke={fill ? "none" : "currentColor"}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const Icons = {
  dashboard: (p) => <Icon {...p} d={["M3 13h7V3H3v10z", "M14 21h7V11h-7v10z", "M14 3v6h7V3h-7z", "M3 21h7v-4H3v4z"]} />,
  users: (p) => <Icon {...p} d={["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M22 21v-2a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"]} />,
  user: (p) => <Icon {...p} d={["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2", "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"]} />,
  group: (p) => <Icon {...p} d={["M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M23 21v-2a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"]} />,
  coin: (p) => <Icon {...p} d={["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M9.5 9.5h3.5a1.5 1.5 0 0 1 0 3h-2a1.5 1.5 0 0 0 0 3h3.5", "M12 7v1.5", "M12 15.5V17"]} />,
  check: (p) => <Icon {...p} d="M4 12l5 5L20 6" />,
  cal: (p) => <Icon {...p} d={["M3 9h18", "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z", "M8 3v4", "M16 3v4"]} />,
  task: (p) => <Icon {...p} d={["M9 11l3 3L22 4", "M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"]} />,
  trophy: (p) => <Icon {...p} d={["M6 9H4.5a2.5 2.5 0 0 1 0-5H6", "M18 9h1.5a2.5 2.5 0 0 0 0-5H18", "M6 2h12v7a6 6 0 0 1-12 0V2z", "M12 15v3", "M9 21h6", "M10 18h4"]} />,
  chart: (p) => <Icon {...p} d={["M3 3v18h18", "M7 14l4-4 4 4 5-5"]} />,
  bell: (p) => <Icon {...p} d={["M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9", "M13.73 21a2 2 0 0 1-3.46 0"]} />,
  search: (p) => <Icon {...p} d={["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "M21 21l-4.35-4.35"]} />,
  plus: (p) => <Icon {...p} d={["M12 5v14", "M5 12h14"]} />,
  more: (p) => <Icon {...p} d={["M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z", "M19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z", "M5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"]} strokeWidth={2.5} />,
  filter: (p) => <Icon {...p} d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />,
  export: (p) => <Icon {...p} d={["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "M17 8l-5-5-5 5", "M12 3v12"]} />,
  settings: (p) => <Icon {...p} d={["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"]} />,
  logout: (p) => <Icon {...p} d={["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", "M16 17l5-5-5-5", "M21 12H9"]} />,
  arrowRight: (p) => <Icon {...p} d={["M5 12h14", "M12 5l7 7-7 7"]} />,
  arrowUp: (p) => <Icon {...p} d="M7 14l5-5 5 5" strokeWidth={2} />,
  arrowDown: (p) => <Icon {...p} d="M17 10l-5 5-5-5" strokeWidth={2} />,
  shop: (p) => <Icon {...p} d={["M3 9h18l-1.5 11a2 2 0 0 1-2 1.5h-11a2 2 0 0 1-2-1.5L3 9z", "M8 9V5a4 4 0 0 1 8 0v4"]} />,
  card: (p) => <Icon {...p} d={["M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7z", "M2 11h20"]} />,
  layers: (p) => <Icon {...p} d={["M12 2L2 7l10 5 10-5-10-5z", "M2 17l10 5 10-5", "M2 12l10 5 10-5"]} />,
  heart: (p) => <Icon {...p} d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />,
  msg: (p) => <Icon {...p} d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z" />,
  clock: (p) => <Icon {...p} d={["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M12 6v6l4 2"]} />,
  edit: (p) => <Icon {...p} d={["M12 20h9", "M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"]} />,
  trash: (p) => <Icon {...p} d={["M3 6h18", "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"]} />,
  star: (p) => <Icon {...p} d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
  menu: (p) => <Icon {...p} d={["M3 6h18", "M3 12h18", "M3 18h18"]} />,
  download: (p) => <Icon {...p} d={["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "M7 10l5 5 5-5", "M12 15V3"]} />,
  send: (p) => <Icon {...p} d={["M22 2L11 13", "M22 2l-7 20-4-9-9-4 20-7z"]} />,
  lock: (p) => <Icon {...p} d={["M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z", "M7 11V7a5 5 0 0 1 10 0v4"]} />,
  building: (p) => <Icon {...p} d={["M3 21h18", "M5 21V7l8-4v18", "M19 21V11l-6-4", "M9 9h.01", "M9 13h.01", "M9 17h.01", "M14 13h.01", "M14 17h.01"]} />,
  shield: (p) => <Icon {...p} d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  zap: (p) => <Icon {...p} d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />,
  link: (p) => <Icon {...p} d={["M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71", "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"]} />,
  globe: (p) => <Icon {...p} d={["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M2 12h20", "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"]} />,
  flag: (p) => <Icon {...p} d={["M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1v12z", "M4 22v-7"]} />,
  x: (p) => <Icon {...p} d={["M18 6L6 18", "M6 6l12 12"]} />,
  flame: (p) => <Icon {...p} d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />,
};

// Avatar generator from name
function avatarFromName(name) {
  const initials = name
    .split(" ")
    .map(p => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const colors = ["c1", "c2", "c3", "c4", "c5", "c6"];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash << 5) - hash + name.charCodeAt(i);
  const color = colors[Math.abs(hash) % colors.length];
  return { initials, colorClass: `avatar-${color}` };
}

const Avatar = ({ name, size = "" }) => {
  const { initials, colorClass } = avatarFromName(name || "?");
  return (
    <div className={`avatar ${size ? "avatar-" + size : ""} ${colorClass}`}>
      {initials}
    </div>
  );
};

const Badge = ({ children, kind = "" }) => (
  <span className={`badge ${kind ? "badge-" + kind : ""}`}>
    {children}
  </span>
);

const CoinPill = ({ amount, signed = false }) => {
  const isNeg = amount < 0;
  const display = signed ? (amount > 0 ? `+${amount}` : amount) : amount;
  return (
    <span className={`coin-pill ${isNeg ? "neg" : ""}`}>
      <Icons.coin size={11} />
      {display}
    </span>
  );
};

const Stat = ({ label, value, delta, deltaDir, meta, icon: IconC }) => (
  <div className="stat">
    <div className="stat-label">
      {IconC && <IconC size={13} />}
      {label}
    </div>
    <div className="stat-value">{value}</div>
    <div className="stat-meta">
      {delta && (
        <span className={`stat-delta ${deltaDir || "up"}`}>
          {deltaDir === "down" ? <Icons.arrowDown size={11} /> : <Icons.arrowUp size={11} />}
          {delta}
        </span>
      )}
      {meta && <span>{meta}</span>}
    </div>
  </div>
);

// Sparkline
const Sparkline = ({ data, width = 100, height = 28, color = "var(--primary)" }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const step = width / (data.length - 1);
  const pts = data.map((v, i) => `${i * step},${height - ((v - min) / range) * height}`).join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible" }}>
      <polyline fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" points={pts} />
    </svg>
  );
};

// Bar chart (simple)
const BarChart = ({ data, height = 160, color = "var(--primary)" }) => {
  const max = Math.max(...data.map(d => d.value));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height, padding: "0 4px" }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{
            width: "100%",
            height: `${(d.value / max) * (height - 24)}px`,
            background: d.color || color,
            borderRadius: "6px 6px 2px 2px",
            transition: "height 0.4s ease-out",
            minHeight: 3,
            position: "relative",
          }}>
            <div style={{
              position: "absolute",
              top: -18,
              left: "50%",
              transform: "translateX(-50%)",
              fontSize: 10,
              fontWeight: 600,
              color: "var(--text-3)",
              whiteSpace: "nowrap",
              fontFeatureSettings: '"tnum"',
            }}>{d.value}</div>
          </div>
          <div style={{ fontSize: 10.5, color: "var(--text-3)", fontWeight: 500 }}>{d.label}</div>
        </div>
      ))}
    </div>
  );
};

// Line chart
const LineChart = ({ data, height = 140, color = "var(--primary)" }) => {
  const max = Math.max(...data.map(d => d.value));
  const min = Math.min(...data.map(d => d.value));
  const range = max - min || 1;
  const W = 100, H = 100;
  const step = W / (data.length - 1);
  const pts = data.map((d, i) => [i * step, H - ((d.value - min) / range) * (H - 10) - 5]);
  const pathLine = "M " + pts.map(p => p.join(",")).join(" L ");
  const pathArea = pathLine + ` L ${W},${H} L 0,${H} Z`;

  return (
    <div style={{ position: "relative", height }}>
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        style={{ display: "block" }}
      >
        <defs>
          <linearGradient id="lc-grad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.18" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={pathArea} fill="url(#lc-grad)" />
        <path
          d={pathLine}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.6" fill={color} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div style={{
        display: "flex", justifyContent: "space-between",
        fontSize: 10, color: "var(--text-3)", marginTop: 6,
        fontFeatureSettings: '"tnum"',
      }}>
        {data.map((d, i) => <span key={i}>{d.label}</span>)}
      </div>
    </div>
  );
};

// Toast manager
const ToastContext = React.createContext(null);
function ToastProvider({ children }) {
  const [toasts, setToasts] = React.useState([]);
  const push = React.useCallback((t) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { id, ...t }]);
    setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), t.duration || 3200);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toast-stack">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.kind || ""}`}>
            {t.icon || (t.kind === "coin" ? <Icons.coin size={16} /> : <Icons.check size={16} />)}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
const useToast = () => React.useContext(ToastContext);

// Modal
const Modal = ({ open, onClose, title, sub, children, footer, width }) => {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={width ? { maxWidth: width } : {}} onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div style={{ flex: 1 }}>
            <div className="modal-title">{title}</div>
            {sub && <div className="modal-sub">{sub}</div>}
          </div>
          <button className="btn btn-subtle btn-icon" onClick={onClose}>
            <Icons.x size={15} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
};

function formatUzDate(d = new Date()) {
  const weekdays = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];
  const months = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentyabr", "oktyabr", "noyabr", "dekabr"];
  return `${weekdays[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
}

// Export to window
Object.assign(window, {
  Icon, Icons, Avatar, Badge, CoinPill, Stat, Sparkline,
  BarChart, LineChart, ToastProvider, useToast, Modal, ToastContext,
  avatarFromName, formatUzDate,
});
