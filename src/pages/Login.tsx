import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '@/context/AppContext';
import { Building2, Mail, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const { login, isAuthenticated, isAdmin } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if already logged in
  if (isAuthenticated) {
    navigate(isAdmin ? '/admin' : '/dashboard', { replace: true });
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      const success = login(email, password);
      if (success) {
        const user = JSON.parse(localStorage.getItem('aidat_auth') || '{}');
        if (user.role === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      } else {
        setError('E-posta veya şifre hatalı.');
      }
      setLoading(false);
    }, 800);
  };

  const fillDemo = (role: 'admin' | 'resident') => {
    if (role === 'admin') {
      setEmail('admin@demo.com');
    } else {
      setEmail('ayse@demo.com');
    }
    setPassword('123456');
    setError('');
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Hero */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <img
          src="/assets/login-hero.jpg"
          alt="Apartman"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(45,41,38,0.85)] via-[rgba(45,41,38,0.65)] to-[rgba(45,41,38,0.4)]" />
        <div className="relative z-10 flex flex-col justify-between p-12 h-full">
          <div className="flex items-center gap-3">
            <Building2 size={24} className="text-white" />
            <span className="font-dm font-bold text-xl text-white">Aidat Takip</span>
          </div>
          <div>
            <h2 className="font-dm font-semibold text-4xl text-white leading-tight max-w-[420px]">
              Apartmanınızı Akıllı Yönetin
            </h2>
            <p className="font-inter text-base text-white/70 mt-4 max-w-[380px]">
              Aidat takibi, borç yönetimi ve duyurular — hepsi bir arada.
            </p>
          </div>
          <p className="font-inter text-sm text-white/40">© 2025 Aidat Takip</p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center bg-[#F7F9F6] p-6 lg:p-12">
        <div className="w-full max-w-[400px]">
          {/* Mobile Brand */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <Building2 size={28} className="text-[#4A6741]" />
            <span className="font-dm font-bold text-xl text-[#2D2926]">Aidat Takip</span>
          </div>

          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-[#4A6741]/10 flex items-center justify-center mx-auto mb-4">
              <Building2 size={32} className="text-[#4A6741]" />
            </div>
            <h1 className="font-dm font-semibold text-2xl text-[#2D2926]">Hoş Geldiniz</h1>
            <p className="font-inter text-sm text-[#6B6560] mt-1">
              Giriş yaparak apartman yönetimine devam edin
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">
                E-posta
              </label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="E-posta adresinizi girin"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  className="w-full h-11 bg-white border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 pr-11 font-inter text-sm text-[#2D2926] placeholder:text-[#9A9590] focus:outline-none focus:border-[#4A6741] focus:shadow-[0_0_0_3px_rgba(74,103,65,0.1)] transition-all"
                />
                <Mail size={18} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9A9590]" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">
                Şifre
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Şifrenizi girin"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  className="w-full h-11 bg-white border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 pr-11 font-inter text-sm text-[#2D2926] placeholder:text-[#9A9590] focus:outline-none focus:border-[#4A6741] focus:shadow-[0_0_0_3px_rgba(74,103,65,0.1)] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9A9590] hover:text-[#6B6560]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="text-[#B85C38] font-inter text-sm animate-fade-in">{error}</p>
            )}

            {/* Remember Me */}
            <label className="flex items-center gap-2 cursor-pointer">
              <div
                onClick={() => setRemember(!remember)}
                className={`w-[18px] h-[18px] rounded border-2 flex items-center justify-center transition-colors cursor-pointer ${
                  remember ? 'bg-[#4A6741] border-[#4A6741]' : 'border-[#D9D4CC]'
                }`}
              >
                {remember && (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              <span className="font-inter text-[13px] text-[#6B6560]">Beni hatırla</span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[#4A6741] text-white font-inter font-medium text-sm rounded-[10px] hover:bg-[#3d5636] hover:shadow-[0_2px_8px_rgba(74,103,65,0.25)] active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin-slow w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="31.4 31.4" strokeDashoffset="0" />
                  </svg>
                  Giriş yapılıyor...
                </span>
              ) : (
                'Giriş Yap'
              )}
            </button>
          </form>

          {/* Demo Access */}
          <div className="mt-6">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-[#D9D4CC]" />
              <span className="font-inter text-xs text-[#9A9590]">veya</span>
              <div className="flex-1 h-px bg-[#D9D4CC]" />
            </div>
            <div className="flex justify-center gap-4 mt-4">
              <button
                onClick={() => fillDemo('admin')}
                className="font-inter text-sm text-[#4A6741] hover:underline"
              >
                Yönetici Girişi
              </button>
              <button
                onClick={() => fillDemo('resident')}
                className="font-inter text-sm text-[#8B7355] hover:underline"
              >
                Sakin Girişi
              </button>
            </div>
            <p className="text-center font-inter text-[11px] text-[#9A9590] mt-2">
              Demo: admin@demo.com / 123456
            </p>
          </div>

          <p className="text-center font-inter text-xs text-[#9A9590] mt-12 lg:mt-8">
            © 2025 Aidat Takip. Tüm hakları saklıdır.
          </p>
        </div>
      </div>
    </div>
  );
}
