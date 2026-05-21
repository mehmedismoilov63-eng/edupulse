'use client';

/*
 * EduPulse Login — phone + password.
 *
 * Wire: { phone: "+998901234567", password } → POST /auth/login.
 * Backend normalizes phone in AuthService and enforces brute-force limits.
 *
 * UX features:
 *  - Locked +998 country prefix; user types 9 digits formatted as AB CDE FG HI
 *  - Password show/hide toggle + Caps Lock indicator
 *  - Inline error display above submit (toast also fires)
 *  - Auto-focus phone on mount
 *  - Language switcher (UZ/RU/EN) lives in the top-right of the form pane
 *  - Page entry animation via tailwindcss-animate
 *  - Remember-me checkbox (kept for parity; auth-store decides token TTL)
 *  - Brand panel stats cards mirror the Remix prototype's trust block
 */

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Lock, Loader2, Phone, Eye, EyeOff, AlertCircle, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth-store';
import { useI18n } from '@/lib/i18n-store';
import {
  digitsOnly,
  formatPhoneDisplay,
  isPhoneComplete,
  toWireFormat,
  UZ_COUNTRY_CODE,
} from '@/lib/phone';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ForgotPasswordModal } from '@/components/modals/forgot-password-modal';
import { TwoFactorVerifyModal } from '@/components/modals/two-factor-verify-modal';
import type { Role } from '@edupulse/shared';

const ROLE_HOME: Record<Role, string> = {
  SUPERADMIN:   '/super',
  CENTER_ADMIN: '/dashboard',
  TEACHER:      '/teacher',
  STUDENT:      '/me',
  PARENT:       '/parent',
};

const LANGS: Array<{ code: 'uz' | 'ru' | 'en'; label: string }> = [
  { code: 'uz', label: 'UZ' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
];

export default function LoginPage() {
  const router      = useRouter();
  const login       = useAuth((s) => s.login);
  const isLoading   = useAuth((s) => s.isLoading);
  const pending2FA  = useAuth((s) => s.pending2FA);
  const cancel2FA   = useAuth((s) => s.cancel2FA);
  const t           = useI18n((s) => s.t);
  const lang        = useI18n((s) => s.lang);
  const setLang     = useI18n((s) => s.setLang);

  const [phoneDigits,  setPhoneDigits]  = useState('');
  const [password,     setPassword]     = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe,   setRememberMe]   = useState(true);
  const [capsOn,       setCapsOn]       = useState(false);
  const [openForgot,   setOpenForgot]   = useState(false);
  const [submitError,  setSubmitError]  = useState<string | null>(null);
  const [touched,      setTouched]      = useState({ phone: false, password: false });

  const phoneInputRef = useRef<HTMLInputElement>(null);

  // Autofocus phone on mount.
  useEffect(() => {
    phoneInputRef.current?.focus();
  }, []);

  /** Detect Caps Lock from any password-field key event. Cleared on blur. */
  const onPasswordKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsOn(e.getModifierState?.('CapsLock') ?? false);
  };

  /* ─── Validation ────────────────────────────────────────────────────────── */
  const phoneValid    = isPhoneComplete(phoneDigits);
  const passwordValid = password.length >= 8;
  const formValid     = phoneValid && passwordValid;

  const phoneError    = touched.phone    && !phoneValid    ? t('auth.phoneRequired')    : null;
  const passwordError = touched.password && !passwordValid ? t('auth.passwordRequired') : null;

  /* ─── Submit ───────────────────────────────────────────────────────────── */
  const handleLogin = async (digits: string, pw: string) => {
    setSubmitError(null);
    const wire = toWireFormat(digits);
    if (!wire) {
      setSubmitError(t('auth.phoneInvalid'));
      return;
    }
    try {
      const result = await login(wire, pw);
      if ('requires2FA' in result) {
        toast.info(t('auth.twoFactorRequired'));
        return;
      }
      toast.success(t('auth.loginSuccess'));
      router.push(ROLE_HOME[result.role]);
    } catch (e: unknown) {
      // Inline error is more visible than a toast and avoids duplication.
      const msg = e instanceof Error ? e.message : t('auth.loginError');
      setSubmitError(msg);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ phone: true, password: true });
    if (!formValid) return;
    void handleLogin(phoneDigits, password);
  };

  /* ─── Phone input handlers ──────────────────────────────────────────────── */
  const onPhoneChange = (raw: string) => {
    setPhoneDigits(digitsOnly(raw));
    if (submitError) setSubmitError(null);
  };
  const phoneDisplay = formatPhoneDisplay(phoneDigits);

  return (
    <div className="grid min-h-dvh grid-cols-1 bg-background lg:grid-cols-[1.05fr_1fr]">

      {/* ══════════════════════════════════════════════════════════════════
          LEFT — Brand panel (lg only)
          ══════════════════════════════════════════════════════════════════ */}
      <div className="ep-hero-gradient relative hidden flex-col justify-between overflow-hidden p-10 lg:flex xl:p-14">

        {/* Decorative concentric pulse rings */}
        <div className="ep-pulse-rings" style={{ right: -180, top: -100, width: 520, height: 520 }} aria-hidden="true" />
        <div className="ep-pulse-rings" style={{ right: -120, top: -40,  width: 400, height: 400 }} aria-hidden="true" />
        <div className="ep-pulse-rings" style={{ right: -60,  top: 20,   width: 280, height: 280 }} aria-hidden="true" />
        <div className="ep-pulse-rings" style={{ left: -80,   bottom: 100, width: 360, height: 360 }} aria-hidden="true" />

        {/* Logo lockup */}
        <div className="relative z-10 animate-in fade-in slide-in-from-top-2 duration-500">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-sm font-bold text-white backdrop-blur-sm">
              EP
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white/20 bg-accent-bright" />
            </div>
            <div>
              <div className="text-lg font-semibold tracking-tight text-white">EduPulse</div>
              <div className="text-[11px] tracking-wide text-white/60">O'quv markazi platformasi</div>
            </div>
          </div>
        </div>

        {/* Subtle paper grain over the gradient — adds organic tooth */}
        <div className="ep-paper-grain" aria-hidden="true" />

        {/* Hero copy + stats */}
        <div className="relative z-10 max-w-[560px] animate-in fade-in slide-in-from-bottom-3 duration-700">
          <p className="ep-eyebrow mb-5 text-accent-bright">
            {/* Eyebrow kicker — feels editorial, anchors the brand voice */}
            Est. 2026 · Toshkent
          </p>
          <h1 className="ep-display m-0 text-[44px] font-semibold leading-[1.02] text-white xl:text-[56px]">
            {t('auth.heroTitle')}
          </h1>
          <p className="mt-5 max-w-[460px] text-[15px] leading-relaxed text-white/70 xl:text-base">
            {t('auth.heroSubtitle')}
          </p>

          {/* Platform signals only; no static usage numbers. */}
          <div className="mt-10 grid grid-cols-3 gap-3 xl:gap-4">
            {[
              { roman: 'I',   value: 'RBAC', label: t('auth.featureRoles') },
              { roman: 'II',  value: '2FA',  label: t('auth.featureSecurity') },
              { roman: 'III', value: 'LIVE', label: t('auth.featureRealtime') },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-lg border border-white/[0.12] bg-white/[0.06] p-3.5 backdrop-blur-sm xl:p-4"
              >
                <span className="ep-eyebrow text-white/45">{s.roman}.</span>
                <div className="mt-1 font-mono text-[22px] font-medium leading-none text-white tabular-nums xl:text-[26px]">
                  {s.value}
                </div>
                <div className="mt-2 text-[11px] uppercase tracking-normal text-white/55 xl:text-xs">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-xs text-white/40">
          © {new Date().getFullYear()} EduPulse · Toshkent · O'zbekiston
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          RIGHT — Login form
          ══════════════════════════════════════════════════════════════════ */}
      <div className="relative flex flex-col bg-background">

        {/* Language switcher — top right */}
        <div className="flex justify-end px-4 pt-4 sm:px-8 sm:pt-6">
          <div
            role="group"
            aria-label="Language"
            className="inline-flex rounded-md border border-border bg-surface p-0.5 shadow-xs"
          >
            {LANGS.map((l) => {
              const active = lang === l.code;
              return (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  aria-pressed={active}
                  className={[
                    'rounded-sm px-2.5 py-1 text-[11px] font-semibold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    active ? 'bg-primary-soft text-primary' : 'text-text-3 hover:bg-surface-2 hover:text-text-2',
                  ].join(' ')}
                >
                  {l.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Form column — vertically centered */}
        <div className="flex flex-1 items-center justify-center px-4 pb-10 pt-4 sm:px-8 sm:pt-10">
          <div className="w-full max-w-[400px] animate-in fade-in slide-in-from-bottom-2 duration-500">

            {/* Mobile-only logo (brand panel hidden under lg) */}
            <div className="flex items-center gap-2.5 pb-6 lg:hidden">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-[11px] font-bold text-primary-foreground">
                EP
              </div>
              <span className="text-sm font-semibold tracking-tight">EduPulse</span>
            </div>

            {/* Heading */}
            <h2 className="ep-display m-0 text-[26px] font-semibold leading-[1.05] text-text sm:text-[32px]">
              {t('auth.welcomeBack')}
            </h2>
            <p className="mb-6 mt-2 text-sm text-text-3 sm:mb-8">{t('auth.loginToContinue')}</p>

            {/* Form */}
            <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>

              {/* ── Phone field ──────────────────────────────────────── */}
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-[12.5px] font-medium text-text-2">
                  {t('auth.phone')}
                </label>
                <div
                  className={[
                    'flex items-center gap-2 rounded-md border bg-surface px-3 transition-colors',
                    phoneError
                      ? 'border-destructive focus-within:border-destructive focus-within:ring-2 focus-within:ring-destructive/30'
                      : 'border-border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30',
                  ].join(' ')}
                >
                  <Phone className="size-4 shrink-0 text-text-3" aria-hidden="true" />
                  <span className="select-none font-mono text-sm tabular-nums text-text-2">
                    {UZ_COUNTRY_CODE}
                  </span>
                  <input
                    ref={phoneInputRef}
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder={t('auth.phonePlaceholder')}
                    value={phoneDisplay}
                    onChange={(e) => onPhoneChange(e.target.value)}
                    onBlur={() => setTouched((p) => ({ ...p, phone: true }))}
                    disabled={isLoading}
                    aria-invalid={!!phoneError}
                    aria-describedby={phoneError ? 'phone-error' : undefined}
                    maxLength={13}
                    className="h-9 flex-1 bg-transparent font-mono text-sm tabular-nums text-text placeholder:font-sans placeholder:text-text-3 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>
                {phoneError && (
                  <p id="phone-error" className="mt-1.5 flex items-center gap-1 text-xs text-destructive" role="alert">
                    <AlertCircle className="size-3" aria-hidden="true" />
                    {phoneError}
                  </p>
                )}
              </div>

              {/* ── Password field ───────────────────────────────────── */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="password" className="text-[12.5px] font-medium text-text-2">
                    {t('auth.password')}
                  </label>
                  <button
                    type="button"
                    onClick={() => setOpenForgot(true)}
                    className="rounded text-xs font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1"
                  >
                    {t('auth.forgotPassword')}
                  </button>
                </div>
                <div
                  className={[
                    'flex items-center gap-2 rounded-md border bg-surface px-3 transition-colors',
                    passwordError
                      ? 'border-destructive focus-within:border-destructive focus-within:ring-2 focus-within:ring-destructive/30'
                      : 'border-border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30',
                  ].join(' ')}
                >
                  <Lock className="size-4 shrink-0 text-text-3" aria-hidden="true" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder={t('auth.passwordPlaceholder')}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (submitError) setSubmitError(null);
                    }}
                    onBlur={() => { setTouched((p) => ({ ...p, password: true })); setCapsOn(false); }}
                    onKeyDown={onPasswordKey}
                    onKeyUp={onPasswordKey}
                    disabled={isLoading}
                    minLength={8}
                    aria-invalid={!!passwordError}
                    aria-describedby={passwordError ? 'password-error' : capsOn ? 'caps-warning' : undefined}
                    className="h-9 flex-1 bg-transparent text-sm text-text placeholder:text-text-3 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                    aria-pressed={showPassword}
                    tabIndex={-1}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-sm text-text-3 transition-colors hover:bg-surface-2 hover:text-text-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {showPassword
                      ? <EyeOff className="size-4" aria-hidden="true" />
                      : <Eye    className="size-4" aria-hidden="true" />}
                  </button>
                </div>
                {passwordError ? (
                  <p id="password-error" className="mt-1.5 flex items-center gap-1 text-xs text-destructive" role="alert">
                    <AlertCircle className="size-3" aria-hidden="true" />
                    {passwordError}
                  </p>
                ) : capsOn ? (
                  <p id="caps-warning" className="mt-1.5 flex items-center gap-1 text-xs text-warning" role="status">
                    <AlertCircle className="size-3" aria-hidden="true" />
                    {t('auth.capsLockOn')}
                  </p>
                ) : null}
              </div>

              {/* ── Remember me ─────────────────────────────────────── */}
              <label className="-mt-1 flex cursor-pointer select-none items-center gap-2 text-[13px] text-text-2">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={rememberMe}
                  onChange={() => setRememberMe(!rememberMe)}
                  aria-label={t('auth.rememberMe')}
                />
                <span
                  role="checkbox"
                  aria-checked={rememberMe}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setRememberMe(!rememberMe); }
                  }}
                  className={[
                    'inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                    rememberMe ? 'bg-primary' : 'border border-border-strong bg-surface',
                  ].join(' ')}
                >
                  {rememberMe && (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </span>
                {t('auth.rememberMe')}
              </label>

              {/* ── Submit-level error banner ───────────────────────── */}
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive-soft px-3 py-2.5 text-[13px] text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* ── Submit button ───────────────────────────────────── */}
              <Button
                type="submit"
                size="lg"
                className="mt-1 w-full"
                disabled={isLoading || !formValid}
                aria-busy={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    {t('auth.submitting')}
                  </>
                ) : (
                  <>
                    {t('auth.submit')}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>

            {/* Security badge */}
            <div className="mt-3 flex justify-center">
              <Badge variant="primary" size="sm" className="gap-1">
                <ShieldCheck className="size-3" aria-hidden="true" />
                {t('auth.secureNotice')}
              </Badge>
            </div>

            {/* Bottom CTA */}
            <p className="mt-7 text-center text-[13px] text-text-3">
              {t('auth.needAccount')}{' '}
              <a href="#" className="rounded font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                {t('auth.applyForTrial')}
              </a>
            </p>

            {/* Footer help links */}
            <div className="mt-6 flex justify-center gap-4 text-[11px] text-text-3">
              <a href="#" className="rounded hover:text-text-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                {t('auth.footerHelp')}
              </a>
              <span aria-hidden="true">·</span>
              <a href="#" className="rounded hover:text-text-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                {t('auth.footerPrivacy')}
              </a>
              <span aria-hidden="true">·</span>
              <a href="#" className="rounded hover:text-text-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                {t('auth.footerTerms')}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Modals — always mounted, state-driven open */}
      <ForgotPasswordModal open={openForgot} onClose={() => setOpenForgot(false)} />
      {pending2FA && (
        <TwoFactorVerifyModal
          open
          tempToken={pending2FA.tempToken}
          onClose={cancel2FA}
          onSuccess={() => {
            const u = useAuth.getState().user;
            if (u) router.push(ROLE_HOME[u.role]);
          }}
        />
      )}
    </div>
  );
}
