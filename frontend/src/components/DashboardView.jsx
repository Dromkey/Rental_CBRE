import React, { useState } from 'react';
import axios from 'axios';
import {
  Building2, Eye, CheckCircle, Clock, XCircle, Trash2, Plus, TrendingUp,
  MessageSquare, Phone, Calendar, RefreshCw, AlertCircle, User, Hash, CheckCheck
} from 'lucide-react';
import { formatVND } from '../utils/formatters';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80';

const formatDateTime = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('vi-VN', { hour12: false });
};

const API_BASE_URL = 'http://localhost:8080/api/v1';

export default function DashboardView({
  properties,
  inquiries = [],
  inquiriesError = '',
  currentUser,
  onOpenPostModal,
  onDeleteProperty,
  onUpdateInquiryStatus,
  onRefreshDashboard
}) {
  const [sectionTab, setSectionTab] = useState('properties'); // 'properties' | 'inquiries'
  const [statusFilter, setStatusFilter] = useState('all');
  const [inquiryFilter, setInquiryFilter] = useState('all');
  const [updatingInquiryId, setUpdatingInquiryId] = useState(null);
  const [rentingPropertyId, setRentingPropertyId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const safeProperties = Array.isArray(properties) ? properties.filter(Boolean) : [];
  const safeInquiries = Array.isArray(inquiries) ? inquiries.filter(Boolean) : [];
  const currentUserId = currentUser?.id || currentUser?._id;
  const isAdmin = currentUser?.role === 'admin';

  // Filter properties strictly by landlord ID matching currentUser
  const landlordProperties = safeProperties.filter((p) => {
    if (!currentUserId) return false;
    const pLandlordId = p.landlord_id || p.landlord?.id || p.landlord?._id;
    if (!pLandlordId) return false;
    return String(pLandlordId) === String(currentUserId);
  });

  // Ensure inquiries also match landlord (admin sees all)
  const landlordInquiries = isAdmin
    ? safeInquiries
    : safeInquiries.filter((inq) => {
        if (!currentUserId) return false;
        if (inq.landlord_id && String(inq.landlord_id) === String(currentUserId)) return true;
        return landlordProperties.some((p) => String(p.id || p._id) === String(inq.property_id));
      });

  const totalViews = landlordProperties.reduce((acc, curr) => acc + (curr.views || 0), 0);
  const totalProperties = landlordProperties.length;
  const pendingCount = landlordProperties.filter(p => p.status === 'pending').length;
  const approvedCount = landlordProperties.filter(p => p.status === 'approved').length;
  const rentedCount = landlordProperties.filter(p => p.status === 'rented').length;
  const rejectedCount = landlordProperties.filter(p => p.status === 'rejected').length;

  const pendingInquiryCount = landlordInquiries.filter(i => i.status === 'pending').length;
  const contactedInquiryCount = landlordInquiries.filter(i => i.status === 'contacted').length;
  const completedInquiryCount = landlordInquiries.filter(i => i.status === 'completed').length;
  const cancelledInquiryCount = landlordInquiries.filter(i => i.status === 'cancelled').length;

  const filteredProperties = landlordProperties.filter((p) => {
    if (statusFilter === 'all') return true;
    return p.status === statusFilter;
  });

  const filteredInquiries = landlordInquiries.filter((i) => {
    if (inquiryFilter === 'all') return true;
    return i.status === inquiryFilter;
  });

  const handleRefresh = async () => {
    if (!onRefreshDashboard) return;
    setRefreshing(true);
    try {
      await onRefreshDashboard();
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusChange = async (inqId, nextStatus) => {
    if (!onUpdateInquiryStatus || !inqId) return;
    setUpdatingInquiryId(inqId);
    try {
      await onUpdateInquiryStatus(inqId, nextStatus);
    } finally {
      setUpdatingInquiryId(null);
    }
  };

  const handleMarkAsRented = async (propId, nextStatus = 'rented') => {
    if (!propId) return;
    setRentingPropertyId(propId);
    try {
      const token = localStorage.getItem('taha_token');
      await axios.put(`${API_BASE_URL}/landlord/properties/${propId}/rent`, { status: nextStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (onRefreshDashboard) await onRefreshDashboard();
    } catch (err) {
      console.error('Mark rented error:', err);
      alert('Không thể cập nhật trạng thái phòng: ' + (err.response?.data?.message || err.message));
    } finally {
      setRentingPropertyId(null);
    }
  };

  const getInquiryBadge = (status) => {
    if (status === 'contacted') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
          <Phone className="w-3 h-3 text-blue-600" /> Đã liên hệ
        </span>
      );
    }
    if (status === 'completed') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
          <CheckCheck className="w-3 h-3 text-emerald-600" /> Hoàn tất
        </span>
      );
    }
    if (status === 'cancelled') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold">
          <XCircle className="w-3 h-3 text-rose-600" /> Đã hủy
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
        <Clock className="w-3 h-3 text-amber-600" /> Chờ liên hệ
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 p-6 sm:p-8 rounded-3xl text-white shadow-xl">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-400">Bảng Điều Khiển Chủ Nhà</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">Quản Lý Bài Đăng & Lịch Hẹn Xem Phòng</h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-1">
            Tài khoản: <strong className="text-white">{currentUser?.name || 'Chủ nhà'}</strong> ({currentUser?.email || 'N/A'})
          </p>
          {currentUserId && (
            <span className="inline-flex items-center gap-1 mt-2 text-[11px] font-mono text-teal-300 bg-white/10 px-2.5 py-1 rounded-lg">
              <Hash className="w-3 h-3" /> Mã chủ nhà: {currentUserId}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-4 py-3 rounded-2xl text-sm border border-white/20 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>

          <button
            onClick={onOpenPostModal}
            className="flex items-center gap-2 bg-gradient-to-r from-brand-500 to-teal-400 hover:from-brand-600 hover:to-teal-500 text-white font-bold px-5 py-3 rounded-2xl text-sm shadow-lg shadow-brand-500/30 transition-all cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>Đăng tin phòng mới</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <button
          type="button"
          onClick={() => setSectionTab('properties')}
          className="text-left bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:border-brand-300 transition-colors flex items-center gap-4 cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase text-slate-400">Tổng bài đăng</span>
            <h3 className="text-2xl font-extrabold text-slate-900">{totalProperties}</h3>
            <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-0.5 mt-0.5">
              <TrendingUp className="w-3 h-3" /> {approvedCount} hiển thị{rentedCount > 0 ? ` • ${rentedCount} đã thuê` : ''}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => { setSectionTab('properties'); setStatusFilter('pending'); }}
          className="text-left bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:border-amber-300 transition-colors flex items-center gap-4 cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase text-slate-400">Chờ Admin duyệt</span>
            <h3 className="text-2xl font-extrabold text-amber-700">{pendingCount}</h3>
            <span className="text-[11px] text-amber-600 font-medium">Chờ kiểm duyệt</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSectionTab('inquiries')}
          className="text-left bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:border-purple-300 transition-colors flex items-center gap-4 cursor-pointer relative"
        >
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase text-slate-400">Lịch hẹn xem phòng</span>
            <h3 className="text-2xl font-extrabold text-purple-700">{landlordInquiries.length}</h3>
            <span className="text-[11px] text-purple-600 font-semibold">
              {pendingInquiryCount > 0 ? `${pendingInquiryCount} đơn chờ liên hệ` : 'Đã xử lý hết'}
            </span>
          </div>
          {pendingInquiryCount > 0 && (
            <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold animate-pulse">
              {pendingInquiryCount} mới
            </span>
          )}
        </button>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase text-slate-400">Tổng lượt xem tin</span>
            <h3 className="text-2xl font-extrabold text-slate-900">{totalViews.toLocaleString('vi-VN')}</h3>
            <span className="text-[11px] text-slate-500 font-medium">Lượt tương tác bài đăng</span>
          </div>
        </div>
      </div>

      {/* Section Switcher */}
      <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit shadow-xs">
        <button
          onClick={() => setSectionTab('properties')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            sectionTab === 'properties'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Bài đăng của tôi ({landlordProperties.length})</span>
        </button>
        <button
          onClick={() => setSectionTab('inquiries')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            sectionTab === 'inquiries'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Lịch hẹn xem phòng ({landlordInquiries.length})</span>
          {pendingInquiryCount > 0 && (
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
              sectionTab === 'inquiries' ? 'bg-white text-brand-700' : 'bg-rose-500 text-white'
            }`}>
              {pendingInquiryCount}
            </span>
          )}
        </button>
      </div>

      {/* SECTION 1: PROPERTIES TABLE */}
      {sectionTab === 'properties' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
            <h3 className="font-extrabold text-slate-900 text-lg">Danh sách phòng trọ bạn sở hữu</h3>
            <div className="flex items-center gap-1.5 text-xs font-semibold flex-wrap">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  statusFilter === 'all' ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-200/60 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Tất cả ({landlordProperties.length})
              </button>
              <button
                onClick={() => setStatusFilter('approved')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  statusFilter === 'approved' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                Đã duyệt ({approvedCount})
              </button>
              <button
                onClick={() => setStatusFilter('rented')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  statusFilter === 'rented' ? 'bg-blue-600 text-white shadow-xs' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                }`}
              >
                Đã thuê ({rentedCount})
              </button>
              <button
                onClick={() => setStatusFilter('pending')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  statusFilter === 'pending' ? 'bg-amber-500 text-white shadow-xs' : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                Chờ duyệt ({pendingCount})
              </button>
              <button
                onClick={() => setStatusFilter('rejected')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  statusFilter === 'rejected' ? 'bg-rose-600 text-white shadow-xs' : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
                }`}
              >
                Bị từ chối ({rejectedCount})
              </button>
            </div>
          </div>

          {landlordProperties.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-3">
              <Building2 className="w-16 h-16 mx-auto text-slate-300 stroke-1" />
              <h4 className="text-lg font-bold text-slate-700">Tài khoản Chủ nhà mới chưa có bài đăng nào</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Hãy bấm <strong>"Đăng tin phòng mới"</strong> để bắt đầu tạo bài cho thuê đầu tiên!
              </p>
              <button
                onClick={onOpenPostModal}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-brand-600 to-teal-500 hover:from-brand-700 hover:to-teal-600 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-md transition-all mt-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Đăng tin phòng mới ngay</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-400 uppercase text-[11px] font-bold tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4">Bất động sản</th>
                    <th className="px-4 py-4">Loại hình</th>
                    <th className="px-4 py-4">Giá thuê</th>
                    <th className="px-4 py-4">Lượt xem</th>
                    <th className="px-4 py-4">Trạng thái Admin</th>
                    <th className="px-6 py-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProperties.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-400 font-medium text-xs">
                        Không tìm thấy tin bài nào thuộc trạng thái này.
                      </td>
                    </tr>
                  ) : (
                    filteredProperties.map((p, idx) => {
                      const propId = p.id || p._id || `prop-${idx}`;
                      const imgUrl = Array.isArray(p.images) && p.images.length > 0 && p.images[0]
                        ? p.images[0]
                        : FALLBACK_IMAGE;
                      const fullAddress = p.address?.full_address || p.address?.street || 'Chưa cập nhật địa chỉ';
                      const title = p.title || 'Phòng trọ cho thuê';

                      return (
                        <tr key={propId} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={imgUrl}
                                alt={title}
                                className="w-14 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                              <div>
                                <h4 className="font-bold text-slate-900 line-clamp-1 max-w-md">{title}</h4>
                                <span className="text-xs text-slate-400 block">{fullAddress}</span>
                                <span className="text-[10px] font-mono text-slate-400">Mã nhà: {propId}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold uppercase">
                              {p.type || 'room'}
                            </span>
                          </td>
                          <td className="px-4 py-4 font-bold text-brand-600 whitespace-nowrap">
                            {formatVND(p.price ?? 0)}
                          </td>
                          <td className="px-4 py-4 font-medium text-slate-700 whitespace-nowrap">
                            {p.views || 0} views
                          </td>
                          <td className="px-4 py-4">
                            {p.status === 'approved' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold whitespace-nowrap">
                                <CheckCircle className="w-3 h-3 text-emerald-600" /> Trực tuyến
                              </span>
                            )}
                            {p.status === 'rented' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold whitespace-nowrap">
                                <CheckCircle className="w-3 h-3 text-blue-600" /> Đã thuê
                              </span>
                            )}
                            {p.status === 'pending' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold whitespace-nowrap">
                                <Clock className="w-3 h-3 text-amber-600" /> Chờ Admin duyệt
                              </span>
                            )}
                            {p.status === 'rejected' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold whitespace-nowrap">
                                <XCircle className="w-3 h-3 text-rose-600" /> Bị từ chối
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                            {p.status === 'approved' && (
                              <button
                                onClick={() => handleMarkAsRented(propId, 'rented')}
                                disabled={rentingPropertyId === propId}
                                className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100 transition-colors cursor-pointer disabled:opacity-50"
                                title="Đánh dấu đã thuê"
                              >
                                {rentingPropertyId === propId ? 'Đang xử lý...' : 'Đánh dấu đã thuê'}
                              </button>
                            )}
                            {p.status === 'rented' && (
                              <button
                                onClick={() => handleMarkAsRented(propId, 'approved')}
                                disabled={rentingPropertyId === propId}
                                className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100 transition-colors cursor-pointer disabled:opacity-50"
                                title="Trả lại phòng / Đăng bán lại"
                              >
                                {rentingPropertyId === propId ? 'Đang xử lý...' : 'Trả lại phòng'}
                              </button>
                            )}
                            <button
                              onClick={() => onDeleteProperty && onDeleteProperty(propId)}
                              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Xóa tin"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: INQUIRIES / VIEWING REQUESTS */}
      {sectionTab === 'inquiries' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">Yêu cầu đặt lịch xem phòng từ khách thuê</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Mỗi đơn được liên kết chặt chẽ theo <strong>Mã nhà</strong> và <strong>Mã chủ nhà</strong> trong cơ sở dữ liệu.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold flex-wrap">
              <button
                onClick={() => setInquiryFilter('all')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  inquiryFilter === 'all' ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-200/60 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Tất cả ({landlordInquiries.length})
              </button>
              <button
                onClick={() => setInquiryFilter('pending')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  inquiryFilter === 'pending' ? 'bg-amber-500 text-white shadow-xs' : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                Chờ liên hệ ({pendingInquiryCount})
              </button>
              <button
                onClick={() => setInquiryFilter('contacted')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  inquiryFilter === 'contacted' ? 'bg-blue-600 text-white shadow-xs' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                }`}
              >
                Đã liên hệ ({contactedInquiryCount})
              </button>
              <button
                onClick={() => setInquiryFilter('completed')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  inquiryFilter === 'completed' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                Hoàn tất ({completedInquiryCount})
              </button>
              <button
                onClick={() => setInquiryFilter('cancelled')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  inquiryFilter === 'cancelled' ? 'bg-rose-600 text-white shadow-xs' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                }`}
              >
                Đã hủy ({cancelledInquiryCount})
              </button>
            </div>
          </div>

          {inquiriesError && (
            <div className="m-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{inquiriesError}</span>
            </div>
          )}

          {filteredInquiries.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <MessageSquare className="w-14 h-14 mx-auto text-slate-300 stroke-1" />
              <h4 className="text-base font-bold text-slate-700">Chưa có lịch hẹn xem phòng nào</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Khi khách thuê bấm <strong>"Đặt lịch xem"</strong> ở phòng thuộc sở hữu của bạn, thông tin đơn đặt lịch sẽ hiển thị ngay tại đây.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredInquiries.map((inq, idx) => {
                const inqId = inq.id || inq._id || `inq-${idx}`;
                const matchedProp = landlordProperties.find(
                  (p) => String(p.id || p._id) === String(inq.property_id)
                );
                const propTitle = inq.property_title || matchedProp?.title || 'Phòng cho thuê';
                const propAddress = inq.property_address || matchedProp?.address?.full_address || '';

                return (
                  <div key={inqId} className="p-5 hover:bg-slate-50/80 transition-colors space-y-3">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {getInquiryBadge(inq.status)}
                          <span className="text-[11px] text-slate-400 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" /> Gửi lúc: {formatDateTime(inq.created_at)}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-extrabold text-slate-900 text-base">{propTitle}</h4>
                          {propAddress && <p className="text-xs text-slate-500">{propAddress}</p>}
                        </div>

                        {/* Relational IDs */}
                        <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                            Mã đơn: <strong>{inqId}</strong>
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-100">
                            Mã nhà: <strong>{inq.property_id || 'N/A'}</strong>
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-100">
                            Mã chủ nhà: <strong>{inq.landlord_id || currentUserId || 'N/A'}</strong>
                          </span>
                        </div>

                        {/* Tenant Contact Info */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
                          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2">
                            <User className="w-4 h-4 text-brand-600 shrink-0" />
                            <div>
                              <span className="text-[10px] text-slate-400 block uppercase font-bold">Khách thuê</span>
                              <span className="font-bold text-slate-800">{inq.name || 'Không rõ'}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2">
                            <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                            <div>
                              <span className="text-[10px] text-slate-400 block uppercase font-bold">SĐT / Zalo</span>
                              <a href={`tel:${inq.phone || ''}`} className="font-bold text-emerald-700 hover:underline">
                                {inq.phone || 'Chưa cung cấp'}
                              </a>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2">
                            <Calendar className="w-4 h-4 text-purple-600 shrink-0" />
                            <div>
                              <span className="text-[10px] text-slate-400 block uppercase font-bold">Dự kiến dọn vào</span>
                              <span className="font-bold text-slate-800">{inq.move_in_date || 'Chưa chọn ngày'}</span>
                            </div>
                          </div>
                        </div>

                        {inq.message && (
                          <div className="bg-brand-50/50 border border-brand-100 rounded-xl p-3 text-xs text-slate-700">
                            <span className="font-bold text-brand-800">Lời nhắn: </span>
                            {inq.message}
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap lg:flex-col items-center lg:items-stretch gap-2 shrink-0">
                        <a
                          href={`tel:${inq.phone || ''}`}
                          className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors whitespace-nowrap"
                        >
                          <Phone className="w-3.5 h-3.5" /> Gọi ngay
                        </a>
                        {inq.status !== 'contacted' && inq.status !== 'completed' && (
                          <button
                            disabled={updatingInquiryId === inqId}
                            onClick={() => handleStatusChange(inqId, 'contacted')}
                            className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 disabled:opacity-50 border border-blue-200 text-blue-700 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <MessageSquare className="w-3.5 h-3.5" /> Đánh dấu đã liên hệ
                          </button>
                        )}
                        {inq.status !== 'completed' && (
                          <button
                            disabled={updatingInquiryId === inqId}
                            onClick={() => handleStatusChange(inqId, 'completed')}
                            className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <CheckCheck className="w-3.5 h-3.5" /> Hoàn tất
                          </button>
                        )}
                        {inq.status !== 'cancelled' && inq.status !== 'completed' && (
                          <button
                            disabled={updatingInquiryId === inqId}
                            onClick={() => handleStatusChange(inqId, 'cancelled')}
                            className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-50 border border-rose-200 text-rose-700 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Hủy đơn
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
