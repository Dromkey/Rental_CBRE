import React, { useState } from 'react';
import { Heart, PlusCircle, User, Building2, MapPin, ShieldCheck, LogOut, ChevronDown, Calendar } from 'lucide-react';

export default function Navbar({
  selectedCity,
  setSelectedCity,
  favoriteCount,
  onOpenPostModal,
  onOpenAuthModal,
  currentUser,
  onLogout,
  activeTab,
  setActiveTab
}) {
  const [showUserMenu, setShowUserMenu] = useState(false);

  const getRoleBadge = (role) => {
    if (role === 'admin') {
      return (
        <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-purple-600" /> Admin
        </span>
      );
    }
    if (role === 'landlord') {
      return (
        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-wider">
          Chủ nhà
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold uppercase tracking-wider">
        Người thuê
      </span>
    );
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-16">

          {/* Logo & City Selector */}
          <div className="flex items-center gap-3 shrink-0 min-w-0">
            <button 
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2 text-left group cursor-pointer shrink-0"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-teal-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform shrink-0">
                <Building2 className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="whitespace-nowrap">
                <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-brand-700 via-teal-600 to-emerald-600 bg-clip-text text-transparent tracking-tight">
                  TAHA RENT
                </span>
                <span className="hidden sm:block text-[10px] uppercase font-semibold tracking-wider text-slate-400 -mt-1">
                  Thuê trọ & Chung cư
                </span>
              </div>
            </button>

            <div className="hidden 2xl:flex items-center bg-slate-100/80 rounded-full px-2.5 py-1.5 border border-slate-200/60 text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
              <MapPin className="w-3.5 h-3.5 text-brand-600 mr-1.5" />
              <span>Khu vực:</span>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="bg-transparent text-slate-800 font-semibold focus:outline-none cursor-pointer ml-1"
              >
                <option value="Tất cả">Tất cả tỉnh thành</option>
                <option value="Hà Nội">Hà Nội</option>
                <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
              </select>
            </div>
          </div>

          {/* Nav Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 font-medium text-xs xl:text-sm text-slate-600 whitespace-nowrap shrink-0">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-2.5 xl:px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${activeTab === 'home' ? 'text-brand-600 font-semibold bg-brand-50' : 'hover:text-slate-900 hover:bg-slate-100'}`}
            >
              Trang chủ
            </button>
            <button
              onClick={() => setActiveTab('listings')}
              className={`px-2.5 xl:px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${activeTab === 'listings' ? 'text-brand-600 font-semibold bg-brand-50' : 'hover:text-slate-900 hover:bg-slate-100'}`}
            >
              Danh sách phòng
            </button>

            {/* Admin Panel Tab */}
            {currentUser && currentUser.role === 'admin' && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`flex items-center gap-1 px-2.5 xl:px-3.5 py-2 rounded-lg transition-colors font-bold cursor-pointer ${
                  activeTab === 'admin' ? 'text-purple-700 bg-purple-100/80 shadow-xs' : 'text-purple-600 hover:bg-purple-50'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0" />
                <span>Admin Duyệt Tin</span>
              </button>
            )}

            {/* Landlord Dashboard Tab */}
            {currentUser && (currentUser.role === 'landlord' || currentUser.role === 'admin') && (
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-2.5 xl:px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${activeTab === 'dashboard' ? 'text-brand-600 font-semibold bg-brand-50' : 'hover:text-slate-900 hover:bg-slate-100'}`}
              >
                Quản lý tin của tôi
              </button>
            )}
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Tenant Inquiries Button */}
            {currentUser && currentUser.role === 'tenant' && (
              <button
                onClick={() => setActiveTab('tenant-inquiries')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'tenant-inquiries'
                    ? 'bg-brand-50 text-brand-600 border border-brand-200 shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="Lịch hẹn của tôi"
              >
                <Calendar className="w-4 h-4 text-brand-600" />
                <span>Lịch hẹn của tôi</span>
              </button>
            )}

            {/* Favorites Button */}
            <button
              onClick={() => setActiveTab('favorites')}
              className="relative p-2 rounded-full text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              title="Tin đã lưu"
            >
              <Heart className="w-5 h-5" />
              {favoriteCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {favoriteCount}
                </span>
              )}
            </button>

            {/* Post Listing Button */}
            <button
              onClick={onOpenPostModal}
              className="flex items-center gap-1.5 bg-gradient-to-r from-brand-600 to-teal-500 hover:from-brand-700 hover:to-teal-600 text-white font-medium text-xs sm:text-sm px-2.5 sm:px-3.5 py-2 rounded-xl shadow-md shadow-brand-500/20 hover:shadow-lg transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Đăng tin</span>
              <span className="hidden 2xl:inline">&nbsp;cho thuê</span>
            </button>

            {/* Auth / User Profile */}
            {currentUser ? (
              <div className="relative shrink-0">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-1.5 sm:gap-2 pl-1.5 sm:pl-2 border-l border-slate-200 cursor-pointer p-1 rounded-xl hover:bg-slate-100 transition-colors shrink-0"
                >
                  <img
                    src={currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'}
                    alt={currentUser.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-brand-500 shrink-0"
                  />
                  <div className="hidden sm:block text-left max-w-[110px] xl:max-w-[150px]">
                    <span className="block text-xs font-bold text-slate-800 truncate whitespace-nowrap">
                      {currentUser.name}
                    </span>
                    <div className="mt-0.5">{getRoleBadge(currentUser.role)}</div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                </button>

                {/* Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-fadeIn">
                    <div className="px-3 py-2 border-b border-slate-100 mb-1">
                      <span className="block text-xs font-bold text-slate-900">{currentUser.name}</span>
                      <span className="block text-[11px] text-slate-400">{currentUser.email}</span>
                    </div>

                    {currentUser.role === 'tenant' && (
                      <button
                        onClick={() => { setActiveTab('tenant-inquiries'); setShowUserMenu(false); }}
                        className="w-full text-left px-3 py-2 text-xs font-bold text-brand-700 hover:bg-brand-50 rounded-xl flex items-center gap-2 mb-1"
                      >
                        <Calendar className="w-4 h-4 text-brand-600" /> Lịch hẹn xem phòng của tôi
                      </button>
                    )}

                    {currentUser.role === 'admin' && (
                      <button
                        onClick={() => { setActiveTab('admin'); setShowUserMenu(false); }}
                        className="w-full text-left px-3 py-2 text-xs font-bold text-purple-700 hover:bg-purple-50 rounded-xl flex items-center gap-2 mb-1"
                      >
                        <ShieldCheck className="w-4 h-4 text-purple-600" /> Admin Panel Duyệt Tin
                      </button>
                    )}

                    {(currentUser.role === 'landlord' || currentUser.role === 'admin') && (
                      <button
                        onClick={() => { setActiveTab('dashboard'); setShowUserMenu(false); }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-xl flex items-center gap-2 mb-1"
                      >
                        <Building2 className="w-4 h-4 text-slate-500" /> Quản lý bài đăng của tôi
                      </button>
                    )}

                    <button
                      onClick={() => { onLogout(); setShowUserMenu(false); }}
                      className="w-full text-left px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" /> Đăng xuất tài khoản
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenAuthModal}
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700 hover:text-brand-600 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 text-slate-500" />
                <span className="hidden sm:inline">Đăng nhập</span>
              </button>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
