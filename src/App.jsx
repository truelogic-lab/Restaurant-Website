import { Routes, Route } from 'react-router-dom';
import Header from './components/Header/Header';
import Hero from './components/Hero/Hero';
import About from './components/About/About';
import PopularFood from './components/PopularFood/PopularFood';
import WhyChoose from './components/WhyChoose/WhyChoose';
import CustomersSay from './components/CustomersSay/CustomersSay';
import Footer from './components/Footer/Footer';
import CartPage from './pages/CartPage';

function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <PopularFood />
      <WhyChoose />
      <CustomersSay />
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
          <Route path="/cart" element={<CartPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
