import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, MapPin, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8080/api/v1';

export default function TenantInquiriesView() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTenantInquiries = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('taha_token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      
      // Lấy danh sách lịch hẹn và lọc theo tenant đang đăng nhập
      const userStr = localStorage.getItem('taha_user');
      const currentUser = userStr ? JSON.parse(userStr) : null;
      const currentUserId = currentUser?.id || currentUser?._id;

      // Gọi endpoint mới hoặc endpoint chung.
      // Vì endpoint /landlord/inquiries yêu cầu role landlord/admin,
      // ta cần một endpoint công khai hoặc endpoint cho tenant.
      // Tạm thời gọi endpoint này, nếu lỗi 403 thì cần tạo endpoint mới.
      const res = await axios.get(`${API_BASE_URL}/inquiries`, { headers });
      
      if (res.data && Array.isArray(res.data.data)) {
        if (currentUserId && currentUser.role === 'tenant') {
          const myInquiries = res.data.data.filter((item) => {
            const itemTenantId = item.tenant_id;
            // So sánh ID (cần xử lý trường hợp ID là object hoặc string)
            if (itemTenantId && (itemTenantId === currentUserId || itemTenantId.toString() === currentUserId.toString())) return true;
            if (currentUser.phone && item.phone === currentUser.phone) return true;
            return false;
          });
          setInquiries(myInquiries);
        } else {
          setInquiries(res.data.data);
        }
      }
    } catch (err) {
      console.error('Fetch tenant inquiries error:', err);
      setError('Không thể tải lịch hẹn của bạn. Vui lòng đăng nhập tài khoản.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenantInquiries();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return (
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 w-fit">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Đã hoàn tất xem phòng
          </span>
        );
      case 'contacted':
        return (
          <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold flex items-center gap-1.5 w-fit">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" /> Chủ nhà đã liên hệ
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 w-fit">
            <XCircle className="w-3.5 h-3.5 text-rose-600" /> Đã hủy lịch
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold flex items-center gap-1.5 w-fit">
            <Clock className="w-3.5 h-3.5 text-amber-600" /> Chờ chủ nhà xác nhận
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Calendar className="w-7 h-7 text-brand-600" /> Lịch hẹn xem phòng của bạn
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Theo dõi trạng thái lịch hẹn xem phòng trọ, căn hộ mà bạn đã đăng ký với chủ nhà.
          </p>
        </div>
        <button
          onClick={fetchTenantInquiries}
          className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
        >
          Làm mới danh sách
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-xs">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500 font-medium">Đang tải lịch hẹn của bạn...</p>
        </div>
      ) : inquiries.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {inquiries.map((inq) => {
            const inqId = inq.id || inq._id;
            return (
              <div key={inqId} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <h3 className="font-bold text-slate-800 text-base leading-snug line-clamp-1">
                      {inq.property_title || 'Phòng trọ cho thuê'}
                    </h3>
                    {getStatusBadge(inq.status)}
                  </div>

                  <div className="flex items-start gap-1.5 text-xs text-slate-500 mb-4">
                    <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{inq.property_address || 'Đang cập nhật địa chỉ'}</span>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 text-xs space-y-2 mb-4">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="font-medium text-slate-400">Người liên hệ:</span>
                      <span className="font-bold text-slate-800">{inq.name}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="font-medium text-slate-400">Số điện thoại:</span>
                      <span className="font-bold text-slate-800">{inq.phone}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="font-medium text-slate-400">Dự kiến dọn vào:</span>
                      <span className="font-bold text-brand-600">{inq.move_in_date || 'Sớm nhất'}</span>
                    </div>
                    {inq.message && (
                      <div className="pt-2 border-t border-slate-200/60 text-slate-600">
                        <span className="block font-medium text-slate-400 mb-0.5">Lời nhắn:</span>
                        <p className="italic text-slate-700 bg-white p-2 rounded-lg border border-slate-100">{inq.message}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Mã lịch hẹn: {String(inqId || '').slice(-6)}</span>
                  <span>Ngày gửi: {new Date(inq.created_at).toLocaleDateString('vi-VN')}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-xs max-w-lg mx-auto p-8">
          <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800">Chưa có lịch hẹn nào</h3>
          <p className="text-xs text-slate-500 mt-1 mb-6">
            Bạn chưa gửi yêu cầu đặt lịch xem phòng trọ hay căn hộ nào. Hãy tìm kiếm và đặt lịch ngay!
          </p>
        </div>
      )}
    </div>
  );
}
