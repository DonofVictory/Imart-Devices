import { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/layout/Navbar';
import { HeroSection } from './components/hero/HeroSection';
import { ProductSection } from './components/products/ProductSection';
import { SwapCTA } from './components/swap/SwapCTA';
import { ComingSoonSection } from './components/products/ComingSoonSection';
import { TrustSection } from './components/trust/TrustSection';
import { Footer } from './components/layout/Footer';
import { ProductDetailModal } from './components/products/ProductDetailModal';
import { NotifyModal } from './components/common/NotifyModal';
import { WalkthroughTour } from './components/walkthrough/WalkthroughTour';
import { SwapPage } from './pages/SwapPage';
import { ContactPage } from './pages/ContactPage';
import { useProducts } from './hooks/useProducts';
import type { Product } from './types/product';

type Page = 'home' | 'swap' | 'contact';

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [activeSection, setActiveSection] = useState('hero');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [notifyProduct, setNotifyProduct] = useState<Product | null>(null);
  const [isTourOpen, setIsTourOpen] = useState(false);

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('twd_walkthrough_seen');
    if (!hasSeenTour) {
      // Auto launch tour after 1 second for first-time visitors
      const timer = setTimeout(() => {
        setIsTourOpen(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const {
    products,
    loading,
    error,
    category,
    setCategory,
    search,
    setSearch,
    refetch,
  } = useProducts('all');

  const handleNavigate = (target: string) => {
    if (target === 'swap') {
      setCurrentPage('swap');
      setActiveSection('swap');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target === 'contact') {
      setCurrentPage('contact');
      setActiveSection('contact');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setCurrentPage('home');
      setActiveSection(target);
      const element = document.getElementById(target);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
  };

  const handleNotifyMe = (product: Product) => {
    setNotifyProduct(product);
  };

  const handleSwapThisDevice = (_product: Product) => {
    handleNavigate('swap');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0914] text-slate-900 dark:text-slate-100 font-sans selection:bg-purple-500 selection:text-white transition-colors duration-300">
      
      {/* Responsive Navigation Header */}
      <Navbar
        onNavigate={handleNavigate}
        activeSection={activeSection}
        onStartTour={() => setIsTourOpen(true)}
      />

      {/* Main Content Pages */}
      <main>
        {currentPage === 'home' && (
          <>
            {/* 1. HERO SECTION */}
            <HeroSection
              onExplore={() => handleNavigate('devices')}
              onSwap={() => handleNavigate('swap')}
            />

            {/* 2. PRODUCT SHOWCASE SECTION */}
            <ProductSection
              products={products}
              loading={loading}
              error={error}
              selectedCategory={category}
              onCategoryChange={setCategory}
              searchQuery={search}
              onSearchChange={setSearch}
              onSelectProduct={handleSelectProduct}
              onNotifyMe={handleNotifyMe}
              onRetry={refetch}
            />

            {/* 3. DEVICE SWAP BANNER CTA */}
            <SwapCTA onSwapClick={() => handleNavigate('swap')} />

            {/* 4. COMING SOON PRODUCTS SECTION */}
            <ComingSoonSection products={products} onNotifyMe={handleNotifyMe} />

            {/* 5. WHY TWD DEVICES TRUST SECTION */}
            <TrustSection />
          </>
        )}

        {currentPage === 'swap' && (
          <SwapPage onBackToHome={() => handleNavigate('hero')} />
        )}

        {currentPage === 'contact' && (
          <ContactPage onBackToHome={() => handleNavigate('hero')} />
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Modals & Tour */}
      <ProductDetailModal
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
        onSwapThisDevice={handleSwapThisDevice}
      />

      <NotifyModal
        isOpen={Boolean(notifyProduct)}
        onClose={() => setNotifyProduct(null)}
        product={notifyProduct}
      />

      <WalkthroughTour
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onNavigate={handleNavigate}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
