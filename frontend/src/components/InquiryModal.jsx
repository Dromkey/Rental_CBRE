import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Calendar, User, Phone, CheckCircle2, AlertCircle } from 'lucide-react';

export default function InquiryModal({ property, currentUser, onClose, onSubmitInquiry }) {
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [moveInDate, setMoveInDate] = useState('');
  const [message, setMessage] = useState('Chào chủ nhà, em quan tâm phòng trọ này và muốn đặt lịch xem trực tiếp.');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdInquiry, setCreatedInquiry] = useState(null);
  const [storageMode, setStorageMode] = useState('mongodb');
  const closeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (!property) return null;

  const propId = property.id || property._id || '';
  const landlordId = property.landlord_id || property.landlord?.id || property.landlord?._id || '';
  const landlordName = property.landlord?.name || 'Chủ nhà';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    setSubmitting(true);
    setErrorMsg('');

    const payload = {
      property_id: String(propId),
      landlord_id: landlordId ? String(landlordId) : '',
      name: name.trim(),
      phone: phone.trim(),
      move_in_date: moveInDate,
      message: message.trim(),
    };

    try {
      const result = onSubmitInquiry ? await onSubmitInquiry(payload) : { ok: true };
      if (result && result.ok === false) {
        setErrorMsg(result.message || 'Không thể gửi lịch hẹn. Vui lòng thử lại.');
        return;
      }
      setCreatedInquiry(result?.data || null);
      const mode = result?.storage || 'mongodb';
      setStorageMode(mode);
      setSubmitted(true);
      closeTimerRef.current = setTimeout(() => {
        onClose();
      }, mode === 'memory' ? 5000 : 2200);
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || err?.message || 'Gửi yêu cầu thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 relative border border-slate-100 animate-fadeIn">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Đặt lịch xem phòng thành công!</h3>
            <p className="text-xs text-slate-500">
              Đơn đặt lịch đã được chuyển tới chủ nhà <strong>{landlordName}</strong>.
            </p>
            {storageMode === 'memory' && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                ⚠️ Hiện MongoDB Server chưa chạy tại <code>127.0.0.1:27017</code> nên đơn mới chỉ lưu tạm trong RAM (chưa hiện trong MongoDB Compass).
              </div>
            )}
            {(createdInquiry?.id || propId) && (
              <div className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-left font-mono space-y-0.5">
                {createdInquiry?.id && <div>Mã đơn: <strong className="text-slate-800">{createdInquiry.id}</strong></div>}
                <div>Mã nhà: <strong className="text-slate-800">{createdInquiry?.property_id || propId}</strong></div>
                {(createdInquiry?.landlord_id || landlordId) && (
                  <div>Mã chủ nhà: <strong className="text-slate-800">{createdInquiry?.landlord_id || landlordId}</strong></div>
                )}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pr-8">
              <span className="text-[10px] font-bold uppercase text-brand-600 tracking-wider">Đặt lịch xem phòng</span>
              <h3 className="text-lg font-bold text-slate-900 line-clamp-1">{property.title}</h3>
              <div className="mt-1 flex flex-wrap gap-1.5 text-[10px] text-slate-500 font-mono">
                <span className="bg-slate-100 px-2 py-0.5 rounded-md">Mã nhà: {String(propId).slice(-8)}</span>
                {landlordId && (
                  <span className="bg-amber-50 text-amber-800 px-2 py-0.5 rounded-md">Mã chủ nhà: {String(landlordId).slice(-8)}</span>
                )}
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Họ và tên *</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Số điện thoại / Zalo *</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  required
                  placeholder="0912 345 678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Ngày dự kiến dọn vào</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="date"
                  value={moveInDate}
                  onChange={(e) => setMoveInDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none text-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Ghi chú cho chủ nhà</label>
              <textarea
                rows="3"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-bold rounded-xl text-sm shadow-md shadow-brand-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Đang gửi lịch hẹn...' : 'Gửi lời nhắn cho chủ nhà'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
