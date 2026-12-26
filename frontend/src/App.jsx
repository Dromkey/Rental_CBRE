import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Navbar from './components/Navbar';
import HeroSearch from './components/HeroSearch';
import FilterBar from './components/FilterBar';
import PropertyCard from './components/PropertyCard';
import PropertyDetailModal from './components/PropertyDetailModal';
import InquiryModal from './components/InquiryModal';
import PostPropertyModal from './components/PostPropertyModal';
import DashboardView from './components/DashboardView';
import AdminDashboardView from './components/AdminDashboardView';
import AuthModal from './components/AuthModal';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import TenantInquiriesView from './components/TenantInquiriesView';
import { INITIAL_PROPERTIES } from './data/initialData';
import { Building2 } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8080/api/v1';
const VALID_TABS = ['home', 'listings', 'dashboard', 'admin', 'favorites', 'tenant-inquiries'];

const getStoredUser = () => {
  try {
    const savedUser = localStorage.getItem('taha_user');
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    localStorage.removeItem('taha_token');
    localStorage.removeItem('taha_user');
    return null;
  }
};

const getInitialTab = (user) => {
  const hashTab = window.location.hash.replace('#', '');
  const savedTab = hashTab || localStorage.getItem('taha_active_tab') || 'home';
  if (!VALID_TABS.includes(savedTab)) return 'home';
  if (savedTab === 'admin' && user?.role !== 'admin') return 'home';
  if (savedTab === 'dashboard' && user?.role !== 'landlord' && user?.role !== 'admin') return 'home';
  if (savedTab === 'tenant-inquiries' && !user) return 'home';
  return savedTab;
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [properties, setProperties] = useState(INITIAL_PROPERTIES);
  const [landlordProperties, setLandlordProperties] = useState([]);
  const [landlordInquiries, setLandlordInquiries] = useState([]);
  const [inquiriesError, setInquiriesError] = useState('');
  const [activeTab, setActiveTab] = useState(() => getInitialTab(getStoredUser())); // 'home', 'listings', 'dashboard', 'admin', 'favorites'
  const [selectedCity, setSelectedCity] = useState('Tất cả');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState('all');
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  // Load favorites bound to currentUser
  const [favorites, setFavorites] = useState(() => {
    try {
      const user = getStoredUser();
      const userId = user?.id || user?._id || 'guest';
      const saved = localStorage.getItem(`taha_favorites_${userId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Auth Modal State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Modals state
  const [detailModalProperty, setDetailModalProperty] = useState(null);
  const [inquiryModalProperty, setInquiryModalProperty] = useState(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);

  // Persist activeTab to localStorage and URL hash so F5 stays on the current page
  useEffect(() => {
    localStorage.setItem('taha_active_tab', activeTab);
    if (window.location.hash !== `#${activeTab}`) {
      window.history.replaceState(null, '', `#${activeTab}`);
    }
  }, [activeTab]);

  // Fetch properties from Golang API based on active tab and role
  const fetchApiProperties = useCallback(async () => {
    try {
      const savedToken = localStorage.getItem('taha_token');
      const user = currentUser || getStoredUser();

      if (activeTab === 'dashboard' && user && (user.role === 'landlord' || user.role === 'admin')) {
        const headers = savedToken ? { Authorization: `Bearer ${savedToken}` } : {};
        setInquiriesError('');
        const [propRes, inqRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/landlord/properties`, { headers }),
          axios.get(`${API_BASE_URL}/landlord/inquiries`, { headers }).catch((err) => {
            setInquiriesError(
              err.response?.data?.message || 'Không thể tải danh sách lịch hẹn xem phòng từ server.'
            );
            return null;
          })
        ]);
        if (propRes.data && Array.isArray(propRes.data.data)) {
          setLandlordProperties(propRes.data.data);
        } else {
          setLandlordProperties([]);
        }
        if (inqRes && inqRes.data && Array.isArray(inqRes.data.data)) {
          setLandlordInquiries(inqRes.data.data);
        }
        return;
      }

      const res = await axios.get(`${API_BASE_URL}/properties`);
      if (res.data && Array.isArray(res.data.data)) {
        setProperties(res.data.data);
      }
    } catch {
      console.log('⚡ API Note: Golang Backend optional.');
      if (activeTab === 'dashboard') {
        setLandlordProperties((prev) => (prev.length > 0 ? prev : INITIAL_PROPERTIES));
      }
    }
  }, [activeTab, currentUser]);

  useEffect(() => {
    fetchApiProperties();
  }, [fetchApiProperties]);

  // Persist favorites per user whenever favorites or currentUser changes
  useEffect(() => {
    const userId = currentUser?.id || currentUser?._id || 'guest';
    localStorage.setItem(`taha_favorites_${userId}`, JSON.stringify(favorites));
  }, [favorites, currentUser]);

  const handleAuthSuccess = (user) => {
    setDetailModalProperty(null);
    setInquiryModalProperty(null);
    setCurrentUser(user);
    
    // Load favorites for this specific user upon login
    const userId = user?.id || user?._id || 'guest';
    try {
      const saved = localStorage.getItem(`taha_favorites_${userId}`);
      setFavorites(saved ? JSON.parse(saved) : []);
    } catch {
      setFavorites([]);
    }

    if (user?.role === 'admin') {
      setActiveTab('admin');
    } else if (user?.role === 'landlord') {
      setActiveTab('dashboard');
    } else {
      setActiveTab('home');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('taha_token');
    localStorage.removeItem('taha_user');
    localStorage.removeItem('taha_active_tab');
    setCurrentUser(null);
    // Restore guest favorites instead of overwriting taha_favorites_guest with []
    try {
      const savedGuestFavs = localStorage.getItem('taha_favorites_guest');
      setFavorites(savedGuestFavs ? JSON.parse(savedGuestFavs) : []);
    } catch {
      setFavorites([]);
    }
    setLandlordProperties([]);
    setLandlordInquiries([]);
    setInquiriesError('');
    setDetailModalProperty(null);
    setInquiryModalProperty(null);
    setIsPostModalOpen(false);
    setActiveTab('home');
  };

  // Filter properties for public home & listings view
  const filteredProperties = properties.filter((item) => {
    if (!item) return false;
    const addr = item.address || {};
    const cityText = (addr.city || '').toLowerCase();
    const selCityText = (selectedCity || '').toLowerCase();

    if (selectedCity && selectedCity !== 'Tất cả') {
      if (cityText && selCityText && !cityText.includes(selCityText) && !selCityText.includes(cityText)) {
        return false;
      }
    }
    if (selectedDistrict && addr.district) {
      if (!addr.district.toLowerCase().includes(selectedDistrict.toLowerCase())) {
        return false;
      }
    }
    if (selectedType !== 'all' && item.type !== selectedType) {
      return false;
    }
    if (priceRange === 'under-3' && item.price >= 3000000) return false;
    if (priceRange === '3-5' && (item.price < 3000000 || item.price > 5000000)) return false;
    if (priceRange === '5-8' && (item.price < 5000000 || item.price > 8000000)) return false;
    if (priceRange === 'above-8' && item.price <= 8000000) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (item.title || '').toLowerCase().includes(q);
      const matchAddr = (addr.full_address || '').toLowerCase().includes(q);
      if (!matchTitle && !matchAddr) return false;
    }

    if (selectedAmenities && selectedAmenities.length > 0) {
      const itemAmenities = item.amenities || [];
      const hasAll = selectedAmenities.every((a) => itemAmenities.includes(a));
      if (!hasAll) return false;
    }

    if (activeTab === 'favorites') {
      const propId = item.id || item._id;
      return favorites.includes(propId);
    }

    return true;
  });

  const handleToggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleAmenity = (id) => {
    setSelectedAmenities((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedType('all');
    setPriceRange('all');
    setSelectedDistrict('');
    setSelectedAmenities([]);
  };

  const handleAddProperty = async (newProp) => {
    try {
      const authToken = localStorage.getItem('taha_token');
      const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};
      const res = await axios.post(`${API_BASE_URL}/landlord/properties`, newProp, { headers });
      if (res.data && res.data.data) {
        const savedProp = res.data.data;
        setLandlordProperties((prev) => [savedProp, ...prev]);
        fetchApiProperties();
        return savedProp;
      }
    } catch (e) {
      console.error("Backend save error:", e);
      alert("❌ Không thể lưu vào CSDL MongoDB: " + (e.response?.data?.message || e.message));
    }
  };

  const handleDeleteProperty = async (id) => {
    if (!id) return;
    if (!window.confirm('Bạn có chắc chắn muốn xóa bài đăng này?')) return;
    try {
      const token = localStorage.getItem('taha_token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await axios.delete(`${API_BASE_URL}/landlord/properties/${id}`, { headers });
      setProperties((prev) => prev.filter((p) => (p.id || p._id) !== id));
      setLandlordProperties((prev) => prev.filter((p) => (p.id || p._id) !== id));
      await fetchApiProperties();
    } catch (err) {
      console.error('Delete property error:', err);
      alert('❌ Không thể xóa bài đăng: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleSubmitInquiry = async (inqData) => {
    try {
      const authToken = localStorage.getItem('taha_token');
      const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};
      const res = await axios.post(`${API_BASE_URL}/inquiries`, inqData, { headers });
      if (res.data && res.data.status === 'success') {
        if (activeTab === 'dashboard') {
          fetchApiProperties();
        }
        return {
          ok: true,
          data: res.data.data,
          storage: res.data.storage || 'mongodb',
          message: res.data.message
        };
      }
      return { ok: false, message: res.data?.message || 'Server không xác nhận đơn đặt lịch.' };
    } catch (err) {
      console.error('Submit inquiry error:', err);
      return {
        ok: false,
        message: err.response?.data?.message || 'Không thể gửi lịch hẹn tới backend: ' + err.message
      };
    }
  };

  const handleUpdateInquiryStatus = async (inqId, status) => {
    try {
      const authToken = localStorage.getItem('taha_token');
      const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};
      const res = await axios.put(
        `${API_BASE_URL}/landlord/inquiries/${inqId}/status`,
        { status },
        { headers }
      );
      if (res.data && res.data.status === 'success') {
        setLandlordInquiries((prev) =>
          prev.map((i) => ((i.id || i._id) === inqId ? { ...i, status } : i))
        );
      }
    } catch (err) {
      console.error('Update inquiry status error:', err);
      setInquiriesError(err.response?.data?.message || 'Không thể cập nhật trạng thái đơn đặt lịch.');
    }
  };

  const handleOpenPostModal = () => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    if (currentUser.role !== 'landlord' && currentUser.role !== 'admin') {
      alert('Vui lòng đăng ký/đăng nhập tài khoản Chủ nhà để được đăng tin phòng trọ.');
      setIsAuthModalOpen(true);
      return;
    }
    setIsPostModalOpen(true);
  };

  return (
    <ErrorBoundary>
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans">
      
      {/* Navbar Header */}
      <Navbar
        selectedCity={selectedCity}
        setSelectedCity={setSelectedCity}
        favoriteCount={favorites.length}
        onOpenPostModal={handleOpenPostModal}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        currentUser={currentUser}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-16">
        
        {/* Render Admin Dashboard View if activeTab is 'admin' */}
        {activeTab === 'admin' ? (
          <AdminDashboardView
            onSelectPropertyDetail={(prop) => setDetailModalProperty(prop)}
          />
        ) : activeTab === 'dashboard' ? (
          /* Render Landlord Dashboard if activeTab is 'dashboard' */
          <DashboardView
            properties={landlordProperties}
            inquiries={landlordInquiries}
            inquiriesError={inquiriesError}
            currentUser={currentUser}
            onOpenPostModal={handleOpenPostModal}
            onDeleteProperty={handleDeleteProperty}
            onUpdateInquiryStatus={handleUpdateInquiryStatus}
            onRefreshDashboard={fetchApiProperties}
          />
        ) : activeTab === 'tenant-inquiries' ? (
          /* Render Tenant Inquiries View */
          <TenantInquiriesView />
        ) : (
          /* Render Public Home / Listing / Favorites View */
          <>
            {/* Hero Search Section */}
            <HeroSearch
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedType={selectedType}
              setSelectedType={setSelectedType}
              priceRange={priceRange}
              setPriceRange={setPriceRange}
              selectedDistrict={selectedDistrict}
              setSelectedDistrict={setSelectedDistrict}
              selectedCity={selectedCity}
              onResetFilters={handleResetFilters}
            />

            {/* Quick Filter Bar */}
            <FilterBar
              selectedAmenities={selectedAmenities}
              onToggleAmenity={handleToggleAmenity}
              totalResults={filteredProperties.length}
            />

            {/* Property Cards Grid Container */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              {/* Favorites Tab Header */}
              {activeTab === 'favorites' && (
                <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-between">
                  <h2 className="font-bold text-rose-800 text-lg flex items-center gap-2">
                    <span>❤️ Tin bài đăng bạn đã lưu ({filteredProperties.length})</span>
                  </h2>
                  <button
                    onClick={() => setActiveTab('home')}
                    className="text-xs font-semibold text-rose-700 underline"
                  >
                    Xem tất cả bài đăng
                  </button>
                </div>
              )}

              {filteredProperties.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProperties.map((property, idx) => {
                    const propId = property.id || property._id || `prop-${idx}`;
                    return (
                    <PropertyCard
                      key={propId}
                      property={property}
                      isFavorite={favorites.includes(propId)}
                      onToggleFavorite={handleToggleFavorite}
                      onClickDetail={(prop) => setDetailModalProperty(prop)}
                    />
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 shadow-xs max-w-lg mx-auto p-8 my-8">
                  <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-slate-800">Không tìm thấy phòng phù hợp</h3>
                  <p className="text-xs text-slate-500 mt-1 mb-6">
                    Rất tiếc, chưa có phòng trọ hay căn hộ nào khớp với tất cả bộ lọc bạn chọn.
                  </p>
                  <button
                    onClick={handleResetFilters}
                    className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                  >
                    Xóa tất cả bộ lọc
                  </button>
                </div>
              )}

            </div>
          </>
        )}

      </main>

      {/* Footer */}
      <Footer />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Modals */}
      {detailModalProperty && (
        <PropertyDetailModal
          property={detailModalProperty}
          onClose={() => setDetailModalProperty(null)}
          onOpenInquiry={(prop) => setInquiryModalProperty(prop)}
          isFavorite={favorites.includes(detailModalProperty.id || detailModalProperty._id)}
          onToggleFavorite={handleToggleFavorite}
        />
      )}

      {inquiryModalProperty && (
        <InquiryModal
          property={inquiryModalProperty}
          currentUser={currentUser}
          onClose={() => setInquiryModalProperty(null)}
          onSubmitInquiry={handleSubmitInquiry}
        />
      )}

      {isPostModalOpen && (
        <PostPropertyModal
          onClose={() => setIsPostModalOpen(false)}
          onAddProperty={handleAddProperty}
        />
      )}

    </div>
    </ErrorBoundary>
  );
}
