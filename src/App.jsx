import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import Create from './pages/Create'
import Calculator from './pages/Calculator'
import Explore from './pages/Explore'
import Hakkimizda from './pages/Hakkimizda'
import Iletisim from './pages/Iletisim'
import Gizlilik from './pages/Gizlilik'
import KullaniciSozlesmesi from './pages/KullaniciSozlesmesi'
import CerezPolitikasi from './pages/CerezPolitikasi'
import HowToCreate from './pages/HowToCreate'
import './index.css'
import useAnalytics from './hooks/useAnalytics'

function AppRoutes() {
  useAnalytics()

  return (
    <>
      <ScrollToTop />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/olustur" element={<Create />}/>
          <Route path="/araclar/:id" element={<Calculator />} />
          <Route path="/kesfet" element={<Explore />} />
          <Route path="/hakkimizda" element={<Hakkimizda />} />
          <Route path="/iletisim" element={<Iletisim />} />
          <Route path="/gizlilik" element={<Gizlilik />} />
          <Route path="/kullanici-sozlesmesi" element={<KullaniciSozlesmesi />} />
          <Route path="/cerez-politikasi" element={<CerezPolitikasi />} />
          <Route path="/hesaplayici-nasil-olusturulur" element={<HowToCreate />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}