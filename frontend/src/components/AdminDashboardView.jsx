import React, { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle, XCircle, Clock, Eye, Building2, User, MapPin, RefreshCw, AlertCircle } from 'lucide-react';
import { formatVND } from '../utils/formatters';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/v1';

export default function AdminDashboardView({ onSelectPropertyDetail }) {
  const [properties, setProperties] = useState([]);
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'approved' | 'rejected' | 'all'
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAdminProperties = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const token = localStorage.getItem('taha_token');
      const res = await axios.get(`${API_BASE_URL}/admin/properties`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data && Array.isArray(res.data.data)) {
        setProperties(res.data.data);
      } else {
        setProperties([]);
      }
    } catch (err) {
      console.error('Error fetching admin properties:', err);
      const status = err.response?.status;
      const serverMsg = err.response?.data?.message;
      setErrorMsg(
        serverMsg
          ? `Lỗi tải danh sách (${status || 'Network'}): ${serverMsg}`
          : 'Không thể tải danh sách bài đăng từ server Admin. Vui lòng thử lại.'
      );
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminProperties();
  }, []);

  const handleUpdateStatus = async (propId, status) => {
    if (!propId) {
      setErrorMsg('Không tìm thấy mã bài đăng (ID) để cập nhật.');
      return;
    }
    const token = localStorage.getItem('taha_token');
    if (!token) {
      setErrorMsg('Không tìm thấy token đăng nhập. Vui lòng đăng xuất và đăng nhập lại tài khoản Admin.');
      return;
    }
    setUpdatingId(propId);
    setErrorMsg('');
    try {
      const res = await axios.put(
        `${API_BASE_URL}/admin/properties/${propId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data && res.data.status === 'success') {
        const msg = status === 'approved' ? '✅ Đã duyệt bài đăng thành công!' : '🚫 Đã từ chối bài đăng!';
        setActionSuccessMsg(msg);
        setTimeout(() => setActionSuccessMsg(''), 3500);
        fetchAdminProperties();
      } else {
        setErrorMsg(res.data?.message || 'Server không trả về trạng thái thành công.');
      }
    } catch (err) {
      console.error('Admin update status error:', err);
      const httpStatus = err.response?.status;
      const serverMsg = err.response?.data?.message;
      if (httpStatus === 401) {
        setErrorMsg(`Phiên đăng nhập không hợp lệ hoặc đã hết hạn (401): ${serverMsg || 'Vui lòng đăng nhập lại tài khoản Admin.'}`);
      } else if (httpStatus === 403) {
        setErrorMsg(`Không có quyền Admin (403): ${serverMsg || 'Vui lòng kiểm tra role tài khoản trong CSDL.'}`);
      } else if (httpStatus) {
        setErrorMsg(`Thao tác thất bại (${httpStatus}): ${serverMsg || err.message}`);
      } else {
        setErrorMsg(`Lỗi kết nối tới backend (${API_BASE_URL}/admin/properties/${propId}/status): ${err.message}. Hãy kiểm tra backend đang chạy và thử khởi động lại server.`);
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const safeProperties = Array.isArray(properties) ? properties : [];

  const pendingCount = safeProperties.filter(p => p?.status === 'pending').length;
  const approvedCount = safeProperties.filter(p => p?.status === 'approved').length;
  const rentedCount = safeProperties.filter(p => p?.status === 'rented').length;
  const rejectedCount = safeProperties.filter(p => p?.status === 'rejected').length;

  const filteredProperties = safeProperties.filter(p => {
    if (!p) return false;
    if (activeTab === 'all') return true;
    return p.status === activeTab;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 p-6 sm:p-8 rounded-3xl text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-4 h-4 text-purple-400" />
            <span>Admin Control Center</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold">Bảng Quản Trị & Phê Duyệt Bài Đăng</h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-1">
            Kiểm duyệt bài đăng từ Chủ nhà cho thuê trước khi cho phép hiển thị công khai trên hệ thống.
          </p>
        </div>

        <button
          onClick={fetchAdminProperties}
          className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-4 py-2.5 rounded-2xl text-xs backdrop-blur-md border border-white/20 transition-all active:scale-95 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Làm mới danh sách</span>
        </button>
      </div>

      {/* Action Notification Toast */}
      {actionSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold flex items-center gap-3 animate-slideDown shadow-sm">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-bold flex items-center gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Stats overview cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        
        {/* Pending Card */}
        <div className="bg-amber-50/80 border border-amber-200 p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">Tin Chờ Duyệt</span>
            <h3 className="text-3xl font-extrabold text-amber-900 mt-0.5">{pendingCount}</h3>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-200/60 text-amber-800 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        {/* Approved Card */}
        <div className="bg-emerald-50/80 border border-emerald-200 p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Tin Đã Duyệt</span>
            <h3 className="text-3xl font-extrabold text-emerald-900 mt-0.5">{approvedCount}</h3>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-200/60 text-emerald-800 flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        {/* Rented Card */}
        <div className="bg-blue-50/80 border border-blue-200 p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">Đã Cho Thuê</span>
            <h3 className="text-3xl font-extrabold text-blue-900 mt-0.5">{rentedCount}</h3>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-200/60 text-blue-800 flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        {/* Rejected Card */}
        <div className="bg-rose-50/80 border border-rose-200 p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">Tin Bị Từ Chối</span>
            <h3 className="text-3xl font-extrabold text-rose-900 mt-0.5">{rejectedCount}</h3>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-rose-200/60 text-rose-800 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
        </div>

        {/* Total Card */}
        <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex items-center justify-between col-span-2 sm:col-span-1">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng Bài Đăng</span>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-0.5">{safeProperties.length}</h3>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-slate-200/60 text-slate-700 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Main Table View */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Table Filter Header */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/60">
          <div className="flex items-center gap-2">
            <h3 className="font-extrabold text-slate-900 text-lg">Danh Sách Tin Đăng Cần Duyệt</h3>
            {pendingCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white font-bold text-xs animate-pulse">
                {pendingCount} tin mới
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-xl text-xs font-semibold flex-wrap">
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'pending' ? 'bg-amber-500 text-white font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Chờ duyệt ({pendingCount})
            </button>
            <button
              onClick={() => setActiveTab('approved')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'approved' ? 'bg-emerald-600 text-white font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Đã duyệt ({approvedCount})
            </button>
            <button
              onClick={() => setActiveTab('rented')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'rented' ? 'bg-blue-600 text-white font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Đã thuê ({rentedCount})
            </button>
            <button
              onClick={() => setActiveTab('rejected')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'rejected' ? 'bg-rose-600 text-white font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bị từ chối ({rejectedCount})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'all' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả ({safeProperties.length})
            </button>
          </div>
        </div>

        {/* Property List */}
        {filteredProperties.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <Building2 className="w-12 h-12 mx-auto text-slate-300 stroke-1" />
            <p className="font-semibold text-sm">Không tìm thấy bài đăng nào thuộc trạng thái này.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredProperties.map((p, idx) => {
              const propId = p.id || p._id;
              const imgUrl = (Array.isArray(p.images) && p.images.length > 0)
                ? p.images[0]
                : 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80';
              const fullAddress = p.address?.full_address || p.address?.street || 'Chưa cập nhật địa chỉ';

              return (
                <div key={propId || `admin-prop-${idx}`} className="p-5 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-5">
                  
                  {/* Property Info */}
                  <div className="flex items-start gap-4 flex-1">
                    <img
                      src={imgUrl}
                      alt={p.title || 'Room'}
                      className="w-24 h-20 rounded-2xl object-cover border border-slate-200 shrink-0 shadow-xs"
                    />

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold uppercase">
                          {p.type || 'Phòng trọ'}
                        </span>

                        {p.status === 'pending' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                            <Clock className="w-3 h-3 text-amber-600" /> Chờ Admin duyệt
                          </span>
                        )}

                        {p.status === 'approved' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                            <CheckCircle className="w-3 h-3 text-emerald-600" /> Đã duyệt (Public)
                          </span>
                        )}

                        {p.status === 'rented' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                            <CheckCircle className="w-3 h-3 text-blue-600" /> Đã cho thuê
                          </span>
                        )}

                        {p.status === 'rejected' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold">
                            <XCircle className="w-3 h-3 text-rose-600" /> Bị từ chối
                          </span>
                        )}
                      </div>

                      <h4 className="font-bold text-slate-900 text-base line-clamp-1 hover:text-brand-600 cursor-pointer" onClick={() => onSelectPropertyDetail && onSelectPropertyDetail(p)}>
                        {p.title || 'Bài đăng chưa có tiêu đề'}
                      </h4>

                      <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" /> {fullAddress}
                        </span>
                        <span className="font-extrabold text-brand-600 text-sm">
                          {formatVND(p.price || 0)}
                        </span>
                        <span>• {p.area || 0} m²</span>
                      </div>

                      {/* Landlord Details */}
                      {p.landlord?.name && (
                        <div className="flex items-center gap-2 pt-1 text-xs text-slate-600 font-medium">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span>Chủ nhà: <strong className="text-slate-800">{p.landlord.name}</strong> ({p.landlord.phone || 'Chưa có SĐT'})</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Admin Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <button
                      onClick={() => onSelectPropertyDetail && onSelectPropertyDetail(p)}
                      className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Xem chi tiết"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    {(p.status === 'pending' || p.status === 'rejected') && (
                      <button
                        disabled={updatingId === propId}
                        onClick={() => handleUpdateStatus(propId, 'approved')}
                        className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>{updatingId === propId ? 'Đang xử lý...' : 'Phê Duyệt'}</span>
                      </button>
                    )}

                    {p.status !== 'rejected' && (
                      <button
                        disabled={updatingId === propId}
                        onClick={() => handleUpdateStatus(propId, 'rejected')}
                        className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 border border-rose-200 text-rose-700 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <XCircle className="w-4 h-4 text-rose-600" />
                        <span>Từ Chối</span>
                      </button>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
}
