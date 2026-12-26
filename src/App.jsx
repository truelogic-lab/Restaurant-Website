import { Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header/Header';
import Hero from './components/Hero/Hero';
import About from './components/About/About';
import PopularFood from './components/PopularFood/PopularFood';
import WhyChoose from './components/WhyChoose/WhyChoose';
import LandingAbout from './components/LandingAbout/LandingAbout';
import LandingVisit from './components/LandingVisit/LandingVisit';
import Footer from './components/Footer/Footer';
import AdminLayout from './components/AdminLayout/AdminLayout';
import CartPage from './pages/CartPage';
import ReservationPage from './pages/ReservationPage';
import BookTablePage from './pages/BookTablePage';
import BookPhotoshootPage from './pages/BookPhotoshootPage';
import EventsPage from './pages/EventsPage';
import ContactPage from './pages/ContactPage';
import SearchPage from './pages/SearchPage';
import AboutPage from './pages/AboutPage';
import MenuPage from './pages/MenuPage';
import PlantshopPage from './pages/PlantshopPage';
import AdminPage from './pages/admin/AdminPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminReservationsPage from './pages/admin/AdminReservationsPage';
import AdminPhotoshootsPage from './pages/admin/AdminPhotoshootsPage';
import AdminEventsPage from './pages/admin/AdminEventsPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminPaymentsPage from './pages/admin/AdminPaymentsPage';
import AdminStaffPage from './pages/admin/AdminStaffPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import { useAuth } from './context/AuthContext';

function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <PopularFood />
      <WhyChoose />
      <LandingAbout />
      <LandingVisit />
    </>
  );
}

function ProtectedAdmin() {
  const { loading, isAuthenticated, isAdmin } = useAuth();
  if (loading) {
    return (
      <div style={{ padding: '64px 24px', textAlign: 'center', fontSize: '14px', color: '#555' }}>
        Checking session…
      </div>
    );
  }
  if (!isAuthenticated || !isAdmin) return <Navigate to="/admin/login" replace />;
  return <AdminLayout />;
}

function isAdminPath(pathname) {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export default function App() {
  return (
    <AppShell />
  );
}

function AppShell() {
  const location = window.location.pathname;
  const adminRoute = isAdminPath(location);
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/plantshop" element={<PlantshopPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/reserve" element={<ReservationPage />} />
          <Route path="/book" element={<BookTablePage />} />
          <Route path="/photoshoot" element={<BookPhotoshootPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route element={<ProtectedAdmin />}>
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/reservations" element={<AdminReservationsPage />} />
            <Route path="/admin/photoshoots" element={<AdminPhotoshootsPage />} />
            <Route path="/admin/events" element={<AdminEventsPage />} />
            <Route path="/admin/customers" element={<AdminCustomersPage />} />
            <Route path="/admin/payments" element={<AdminPaymentsPage />} />
            <Route path="/admin/staff" element={<AdminStaffPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
          </Route>
        </Routes>
      </main>
      {!adminRoute && <Footer />}
    </>
  );
}
