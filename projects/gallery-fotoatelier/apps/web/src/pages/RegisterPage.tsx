import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Eye, EyeOff, Cake, ChevronDown } from 'lucide-react';
import { useUserStore } from '@/lib/user-store';
import { useAdminStore } from '@/lib/admin-store';
import { useTranslation } from '@/hooks/useTranslation';
import toast from 'react-hot-toast';

const INPUT_CLS = "w-full px-4 py-3.5 bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-sm font-medium focus:outline-none focus:border-black/20 dark:focus:border-white/20 transition-all placeholder:text-black/20 dark:placeholder:text-white/20";

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_KA = ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი', 'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 100 }, (_, i) => currentYear - 10 - i);

function getDaysInMonth(month: number, year: number): number {
  if (!month || !year) return 31;
  return new Date(year, month, 0).getDate();
}

interface DateDropdownProps {
  value: string;
  options: Array<{ value: string; label: string }>;
  placeholder: string;
  onChange: (val: string) => void;
}

const DateDropdown: React.FC<DateDropdownProps> = ({ value, options, placeholder, onChange }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center justify-between px-3 py-3 bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-sm font-medium transition-all ${
          open ? 'border-black/20 dark:border-white/20' : ''
        } ${value ? 'text-black dark:text-white' : 'text-black/20 dark:text-white/20'}`}
      >
        <span className="truncate">
          {value ? options.find((o) => o.value === value)?.label || value : placeholder}
        </span>
        <ChevronDown size={14} className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -4, scaleY: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 top-full mt-1 left-0 right-0 max-h-48 overflow-y-auto bg-white dark:bg-[#111] border border-black/10 dark:border-white/10 rounded-xl shadow-xl origin-top"
          >
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => { onChange(opt.value); setOpen(false); }}
                className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                  opt.value === value
                    ? 'bg-black dark:bg-white text-white dark:text-black font-bold'
                    : 'hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Click outside to close */}
      {open && (
        <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
      )}
    </div>
  );
};

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, localize } = useTranslation();
  const settings = useAdminStore((s) => s.settings);
  const language = (t.nav.home === 'Home') ? 'en' : 'ka';
  const register = useUserStore((s) => s.register);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [birthDay, setBirthDay] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const from = (location.state as { from?: string })?.from || '/';

  const handleInput = (field: string, value: string): void => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const months = language === 'ka' ? MONTHS_KA : MONTHS_EN;
  const monthOptions = months.map((label, i) => ({ value: String(i + 1), label }));
  const yearOptions = years.map((y) => ({ value: String(y), label: String(y) }));

  const daysCount = useMemo(
    () => getDaysInMonth(Number(birthMonth), Number(birthYear)),
    [birthMonth, birthYear],
  );
  const dayOptions = Array.from({ length: daysCount }, (_, i) => ({
    value: String(i + 1),
    label: String(i + 1),
  }));

  // Reset day if it exceeds month's max days
  if (birthDay && Number(birthDay) > daysCount) {
    setBirthDay('');
  }

  const birthDateISO = birthDay && birthMonth && birthYear
    ? `${birthYear}-${birthMonth.padStart(2, '0')}-${birthDay.padStart(2, '0')}`
    : undefined;

  // Calculate age for display
  const age = useMemo(() => {
    if (!birthDateISO) return null;
    const birth = new Date(birthDateISO);
    const today = new Date();
    let a = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) a--;
    return a >= 0 ? a : null;
  }, [birthDateISO]);

  const validate = (): string | null => {
    if (!form.firstName.trim() || !form.lastName.trim()) return 'Name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return t.auth.invalidEmail;
    if (form.password.length < 6) return t.auth.passwordMinLength;
    if (form.password !== form.confirmPassword) return t.auth.passwordsDontMatch;
    return null;
  };

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    const err = validate();
    if (err) { toast.error(err); return; }

    const user = register({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      birthDate: birthDateISO,
      password: form.password,
    });

    if (user) {
      toast.success(t.auth.registerButton + '!');
      navigate(from, { replace: true });
    } else {
      toast.error(t.auth.emailInUse);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-20 pb-10">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-syncopate font-bold uppercase tracking-tight">
            {t.auth.register}
          </h1>
          <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.3em] text-black/30 dark:text-white/30">
            {localize(settings?.galleryName) || 'Gallery Fotoatelier'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-black border border-black/[0.04] dark:border-white/[0.04] rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40 mb-2">
                {t.auth.firstName}
              </label>
              <input
                type="text"
                value={form.firstName}
                onChange={(e) => handleInput('firstName', e.target.value)}
                className={INPUT_CLS}
                placeholder={t.auth.firstName}
                required
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40 mb-2">
                {t.auth.lastName}
              </label>
              <input
                type="text"
                value={form.lastName}
                onChange={(e) => handleInput('lastName', e.target.value)}
                className={INPUT_CLS}
                placeholder={t.auth.lastName}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40 mb-2">
              {t.auth.email}
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleInput('email', e.target.value)}
              className={INPUT_CLS}
              placeholder="email@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40 mb-2">
              {t.auth.phone}
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => handleInput('phone', e.target.value)}
              className={INPUT_CLS}
              placeholder="+995 XXX XXX XXX"
            />
          </div>

          {/* Birthdate — cool dropdown picker */}
          <div>
            <label className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40 mb-2">
              <Cake size={12} />
              {t.auth.birthDate}
              <span className="text-[8px] font-normal tracking-normal normal-case text-black/20 dark:text-white/20">
                ({t.auth.optional})
              </span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              <DateDropdown
                value={birthDay}
                options={dayOptions}
                placeholder={t.auth.day}
                onChange={setBirthDay}
              />
              <DateDropdown
                value={birthMonth}
                options={monthOptions}
                placeholder={t.auth.month}
                onChange={setBirthMonth}
              />
              <DateDropdown
                value={birthYear}
                options={yearOptions}
                placeholder={t.auth.year}
                onChange={setBirthYear}
              />
            </div>
            <AnimatePresence>
              {age !== null && age >= 0 && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2 text-[10px] font-medium text-black/30 dark:text-white/30 flex items-center gap-1.5"
                >
                  <Cake size={11} className="text-black/20 dark:text-white/20" />
                  {age} {t.auth.yearsOld}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div>
            <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40 mb-2">
              {t.auth.password}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => handleInput('password', e.target.value)}
                className={`${INPUT_CLS} pr-12`}
                placeholder="••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-black/20 dark:text-white/20 hover:text-black/50 dark:hover:text-white/50 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="mt-1 text-[9px] text-black/25 dark:text-white/25">{t.auth.passwordMinLength}</p>
          </div>

          <div>
            <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40 mb-2">
              {t.auth.confirmPassword}
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={(e) => handleInput('confirmPassword', e.target.value)}
              className={INPUT_CLS}
              placeholder="••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-4 bg-black dark:bg-white text-white dark:text-black text-[10px] font-bold uppercase tracking-[0.3em] rounded-xl hover:opacity-90 active:scale-[0.98] transition-all"
          >
            <UserPlus size={14} />
            {t.auth.registerButton}
          </button>

          <p className="text-center text-[11px] text-black/40 dark:text-white/40">
            {t.auth.hasAccount}{' '}
            <Link
              to="/login"
              state={{ from }}
              className="font-bold text-black dark:text-white hover:underline"
            >
              {t.auth.login}
            </Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
