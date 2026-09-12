import { useState, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/layout/Navbar';
import { HeroSection } from './components/hero/HeroSection';
import { ProductSection } from './components/products/ProductSection';
import { SwapCTA } from './components/swap/SwapCTA';
import { TrustSection } from './components/trust/TrustSection';
import { Footer } from './components/layout/Footer';
import { NotifyModal } from './components/common/NotifyModal';
import { WalkthroughTour } from './components/walkthrough/WalkthroughTour';
import { ContactPage } from './pages/ContactPage';
import { SwapPage } from './pages/SwapPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CategoryCollectionPage } from './pages/CategoryCollectionPage';
import { useProducts } from './hooks/useProducts';
import type { Product } from './types/product';

type Page = 'home' | 'contact' | 'swap' | 'product-detail' | 'category-collection';

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [activeSection, setActiveSection] = useState('hero');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCollection, setSelectedCollection] = useState<{
    title: string;
    subtitle?: string;
    products: Product[];
  } | null>(null);
  const [notifyProduct, setNotifyProduct] = useState<Product | null>(null);
  const [isTourOpen, setIsTourOpen] = useState(false);

  // Auto-launch walkthrough tour for first-time visitors
  useEffect(() => {
    const hasSeenTour = localStorage.getItem('iMart_walkthrough_seen');
    if (!hasSeenTour) {
      const timer = setTimeout(() => {
        setIsTourOpen(true);
      }, 700);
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

  const scrollToSection = (target: string) => {
    const element = document.getElementById(target);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavigate = (target: string) => {
    if (target === 'contact') {
      setCurrentPage('contact');
      setActiveSection('contact');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target === 'swap') {
      setCurrentPage('swap');
      setActiveSection('swap');
      setTimeout(() => {
        const estimatorEl = document.getElementById('swap-estimator');
        if (estimatorEl) {
          estimatorEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 80);
    } else {
      if (currentPage !== 'home') {
        setCurrentPage('home');
        setActiveSection(target);
        setTimeout(() => {
          scrollToSection(target);
        }, 100);
      } else {
        setActiveSection(target);
        scrollToSection(target);
      }
    }
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCurrentPage('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewAllCollection = (collection: {
    title: string;
    subtitle?: string;
    products: Product[];
  }) => {
    setSelectedCollection(collection);
    setCurrentPage('category-collection');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNotifyMe = (product: Product) => {
    setNotifyProduct(product);
  };

  const handleSwapThisDevice = () => {
    handleNavigate('swap');
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden relative bg-slate-50 dark:bg-[#0B0914] text-slate-900 dark:text-slate-100 font-sans selection:bg-rose-800 selection:text-white transition-colors duration-300">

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
              onViewAllCollection={handleViewAllCollection}
            />

            {/* 3. DEVICE SWAP BANNER CTA */}
            <SwapCTA onSwapClick={() => handleNavigate('swap')} />

            {/* 4. WHY IMART DEVICES TRUST SECTION */}
            <TrustSection />
          </>
        )}

        {currentPage === 'swap' && (
          <SwapPage onBackToHome={() => handleNavigate('hero')} />
        )}

        {currentPage === 'contact' && (
          <ContactPage onBackToHome={() => handleNavigate('hero')} />
        )}

        {currentPage === 'product-detail' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            allProducts={products}
            onBack={() => handleNavigate('devices')}
            onSelectProduct={handleSelectProduct}
            onSwapThisDevice={handleSwapThisDevice}
            onNotifyMe={handleNotifyMe}
          />
        )}

        {currentPage === 'category-collection' && selectedCollection && (
          <CategoryCollectionPage
            title={selectedCollection.title}
            subtitle={selectedCollection.subtitle}
            products={selectedCollection.products}
            onBackToHome={() => handleNavigate('devices')}
            onSelectProduct={handleSelectProduct}
            onNotifyMe={handleNotifyMe}
          />
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Out of Stock Notify Modal */}
      <NotifyModal
        isOpen={Boolean(notifyProduct)}
        onClose={() => setNotifyProduct(null)}
        product={notifyProduct}
      />

      {/* Walkthrough Tour */}
      <WalkthroughTour
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onNavigate={handleNavigate}
      />

      {/* Vercel Web Analytics */}
      <Analytics />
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

