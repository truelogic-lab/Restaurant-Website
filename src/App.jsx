import { Routes, Route } from 'react-router-dom';
import Header from './components/Header/Header';
import Hero from './components/Hero/Hero';
import About from './components/About/About';
import PopularFood from './components/PopularFood/PopularFood';
import WhyChoose from './components/WhyChoose/WhyChoose';
import LandingAbout from './components/LandingAbout/LandingAbout';
import LandingVisit from './components/LandingVisit/LandingVisit';
import Footer from './components/Footer/Footer';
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

export default function App() {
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
        </Routes>
      </main>
      <Footer />
    </>
  );
}
