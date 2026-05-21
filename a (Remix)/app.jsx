/* EduPulse — App: design canvas with all screens */

const App = () => (
  <DesignCanvas>
    <DCSection id="brand" title="01 · Brend & Kirish" subtitle="Logotip, login va onboarding">
      <DCArtboard id="logo" label="Logo lockup" width={720} height={320}>
        <div style={{
          width: '100%', height: '100%',
          display: 'grid', gridTemplateColumns: '1fr 1px 1fr',
          background: 'var(--surface)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
            <Logo size={56} tagline />
          </div>
          <div style={{ background: 'var(--border)' }} />
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40,
            background: 'var(--primary-ink)',
          }}>
            <Logo size={56} tagline inverted />
          </div>
        </div>
      </DCArtboard>

      <DCArtboard id="login" label="Login · 1440 × 900" width={1440} height={900}>
        <ScreenLogin />
      </DCArtboard>
    </DCSection>

    <DCSection id="admin" title="02 · Markaz Admin" subtitle="Dashboard, analitika va boshqaruv">
      <DCArtboard id="admin-dash" label="Admin Dashboard · 1440 × 1080" width={1440} height={1080}>
        <ScreenAdmin />
      </DCArtboard>
    </DCSection>

    <DCSection id="teacher" title="03 · O'qituvchi" subtitle="Kundalik ish: coin berish va davomat">
      <DCArtboard id="teacher-coin" label="Coin berish · 1440 × 920" width={1440} height={920}>
        <ScreenTeacherCoin />
      </DCArtboard>

      <DCArtboard id="teacher-qr" label="QR davomat · 1440 × 920" width={1440} height={920}>
        <ScreenTeacherQR />
      </DCArtboard>
    </DCSection>

    <DCSection id="student" title="04 · O'quvchi" subtitle="Profil, gamification va leaderboard">
      <DCArtboard id="student-profile" label="Profil · 1440 × 1180" width={1440} height={1180}>
        <ScreenStudent />
      </DCArtboard>

      <DCArtboard id="leaderboard" label="Leaderboard · 1440 × 1080" width={1440} height={1080}>
        <ScreenLeaderboard />
      </DCArtboard>
    </DCSection>

    <DCSection id="parent" title="05 · Ota-ona" subtitle="Real-time farzand kuzatuvi — desktop">
      <DCArtboard id="parent-desktop" label="Desktop · 1440 × 1020" width={1440} height={1020}>
        <ScreenParentDesktop />
      </DCArtboard>
    </DCSection>

    <DCSection id="mobile" title="06 · Mobile App · 5 ta rol" subtitle="iPhone 14 · 390×844 — har bir foydalanuvchi uchun">
      <DCArtboard id="m-super" label="Superadmin · Platform" width={390} height={844}>
        <MobileSuperadmin />
      </DCArtboard>

      <DCArtboard id="m-admin" label="Markaz Admin" width={390} height={844}>
        <MobileAdmin />
      </DCArtboard>

      <DCArtboard id="m-teacher" label="O'qituvchi" width={390} height={844}>
        <MobileTeacher />
      </DCArtboard>

      <DCArtboard id="m-student" label="O'quvchi" width={390} height={844}>
        <MobileStudent />
      </DCArtboard>

      <DCArtboard id="m-parent" label="Ota-ona" width={390} height={844}>
        <ScreenParentMobile />
      </DCArtboard>
    </DCSection>
  </DesignCanvas>
);

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
