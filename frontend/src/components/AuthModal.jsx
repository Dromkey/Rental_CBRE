import React, { useState, useEffect, useRef } from 'react';
import { X, User, Lock, Mail, Phone, Building2, UserCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/v1';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register'
  
  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isLandlordLogin, setIsLandlordLogin] = useState(false);
  
  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState('tenant'); // 'tenant' | 'landlord'

  // Common state
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const authTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (authTimerRef.current) {
        clearTimeout(authTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/auth/login`, {
        email: loginEmail,
        password: loginPassword,
        is_landlord: isLandlordLogin
      });

      if (res.data && res.data.token && res.data.user) {
        localStorage.setItem('taha_token', res.data.token);
        localStorage.setItem('taha_user', JSON.stringify(res.data.user));
        setSuccessMessage('Đăng nhập thành công!');
        if (authTimerRef.current) clearTimeout(authTimerRef.current);
        authTimerRef.current = setTimeout(() => {
          setSuccessMessage('');
          setErrorMessage('');
          onAuthSuccess(res.data.user, res.data.token);
          onClose();
        }, 500);
      }
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setErrorMessage(err.response.data.message);
      } else {
        setErrorMessage('Đăng nhập thất bại. Vui lòng kiểm tra lại kết nối backend.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/auth/register`, {
        name: regName,
        email: regEmail,
        phone: regPhone,
        password: regPassword,
        role: regRole
      });

      if (res.data && res.data.token && res.data.user) {
        localStorage.setItem('taha_token', res.data.token);
        localStorage.setItem('taha_user', JSON.stringify(res.data.user));
        setSuccessMessage(res.data.message || 'Đăng ký tài khoản thành công!');
        if (authTimerRef.current) clearTimeout(authTimerRef.current);
        authTimerRef.current = setTimeout(() => {
          setSuccessMessage('');
          setErrorMessage('');
          onAuthSuccess(res.data.user, res.data.token);
          onClose();
        }, 600);
      }
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setErrorMessage(err.response.data.message);
      } else {
        setErrorMessage('Đăng ký thất bại. Vui lòng thử lại.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Quick preset login helper
  const handleQuickLogin = (email, password, isLandlord) => {
    setLoginEmail(email);
    setLoginPassword(password);
    setIsLandlordLogin(isLandlord);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 transition-all">
        
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-extrabold text-sm">
              TR
            </div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-teal-300 to-emerald-400 bg-clip-text text-transparent">
              TAHA RENT
            </span>
          </div>
          <h2 className="text-xl font-bold">
            {activeTab === 'login' ? 'Đăng Nhập Tài Khoản' : 'Tạo Tài Khoản Mới'}
          </h2>
          <p className="text-slate-300 text-xs mt-1">
            {activeTab === 'login' 
              ? 'Truy cập để quản lý tin đăng, tìm kiếm trọ & liên hệ chủ nhà' 
              : 'Đăng ký tài khoản để đăng tin hoặc lưu danh sách trọ yêu thích'}
          </p>

          {/* Navigation Tabs */}
          <div className="flex bg-slate-800/80 p-1 rounded-xl mt-4 text-xs font-semibold">
            <button
              onClick={() => { setActiveTab('login'); setErrorMessage(''); setSuccessMessage(''); }}
              className={`flex-1 py-2 rounded-lg transition-all ${
                activeTab === 'login' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Đăng Nhập
            </button>
            <button
              onClick={() => { setActiveTab('register'); setErrorMessage(''); setSuccessMessage(''); }}
              className={`flex-1 py-2 rounded-lg transition-all ${
                activeTab === 'register' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Đăng Ký Mới
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-4">

          {/* Alert Messages */}
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-700 text-xs font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-medium flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* TAB 1: LOGIN FORM */}
          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="email@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Mật khẩu</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Landlord Checkbox */}
              <div className="pt-1">
                <label className="flex items-center gap-2.5 cursor-pointer p-3 bg-amber-50/70 border border-amber-200/80 rounded-2xl transition-colors hover:bg-amber-50">
                  <input
                    type="checkbox"
                    checked={isLandlordLogin}
                    onChange={(e) => setIsLandlordLogin(e.target.checked)}
                    className="w-4 h-4 text-brand-600 rounded-xs border-amber-300 focus:ring-brand-500 cursor-pointer"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-slate-800 block">Đăng nhập với vai trò Chủ nhà cho thuê</span>
                    <span className="text-slate-500 text-[11px]">Hệ thống sẽ đối chiếu quyền Chủ nhà trong CSDL</span>
                  </div>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-brand-600 to-teal-500 hover:from-brand-700 hover:to-teal-600 text-white font-bold text-sm rounded-xl shadow-md shadow-brand-500/20 transition-all active:scale-98 disabled:opacity-50"
              >
                {loading ? 'Đang xác thực...' : 'Đăng Nhập Ngày'}
              </button>

              {/* Quick Login Test Presets */}
              <div className="pt-3 border-t border-slate-100 text-center">
                <span className="text-[11px] font-semibold text-slate-400 block mb-2">
                  ⚡ Kiểm thử nhanh bằng tài khoản có sẵn:
                </span>
                <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('admin@taharent.vn', 'wsadjj$$987', false)}
                    className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold rounded-lg border border-purple-200"
                  >
                    👑 Admin (wsadjj$$987)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('landlord@taharent.vn', 'landlord123', true)}
                    className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold rounded-lg border border-amber-200"
                  >
                    🏠 Chủ nhà (landlord123)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('tenant@taharent.vn', 'tenant123', false)}
                    className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-800 font-bold rounded-lg border border-blue-200"
                  >
                    👤 Khách thuê (tenant123)
                  </button>
                </div>
              </div>

            </form>
          )}

          {/* TAB 2: REGISTER FORM */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              
              {/* Role Selection */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Loại Tài Khoản</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegRole('tenant')}
                    className={`p-2.5 rounded-2xl border text-left flex items-center gap-2 transition-all ${
                      regRole === 'tenant'
                        ? 'border-brand-600 bg-brand-50/80 text-brand-900 font-bold ring-2 ring-brand-500/20'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <UserCheck className="w-4 h-4 text-brand-600 shrink-0" />
                    <div>
                      <span className="text-xs block font-bold">Người thuê tìm phòng</span>
                      <span className="text-[10px] text-slate-400 block -mt-0.5">Tìm & thuê phòng trọ</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegRole('landlord')}
                    className={`p-2.5 rounded-2xl border text-left flex items-center gap-2 transition-all ${
                      regRole === 'landlord'
                        ? 'border-amber-600 bg-amber-50/80 text-amber-900 font-bold ring-2 ring-amber-500/20'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <span className="text-xs block font-bold">Chủ nhà cho thuê</span>
                      <span className="text-[10px] text-slate-400 block -mt-0.5">Đăng bài & quản lý trọ</span>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Họ và tên</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Nguyễn Văn A"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="your-email@gmail.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Số điện thoại / Zalo</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    required
                    placeholder="0988xxxxxx"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Mật khẩu (Tối thiểu 6 ký tự)</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-brand-600 to-teal-500 hover:from-brand-700 hover:to-teal-600 text-white font-bold text-sm rounded-xl shadow-md shadow-brand-500/20 transition-all active:scale-98 disabled:opacity-50"
              >
                {loading ? 'Đang tạo tài khoản...' : `Đăng Ký Tài Khoản (${regRole === 'landlord' ? 'Chủ nhà' : 'Người thuê'})`}
              </button>
            </form>
          )}

        </div>

      </div>
    </div>
  );
}
