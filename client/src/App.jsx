import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchProducts } from './store/productSlice.js';
import Navbar from './components/Navbar.jsx';
import ProductGrid from './components/ProductGrid.jsx';
import AuthModal from './components/AuthModal.jsx';
import ProductModal from './components/ProductModal.jsx';
import DeleteConfirmModal from './components/DeleteConfirmModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';

export default function App() {
  const dispatch = useDispatch();

  // Modal state
  const [authOpen, setAuthOpen] = useState(false);
  const [productModal, setProductModal] = useState(null); // null | { mode: 'add'|'edit', product? }
  const [deleteTarget, setDeleteTarget] = useState(null); // null | product

  // Fetch products on mount
  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  // Keyboard: close modals on Escape
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setAuthOpen(false);
        setProductModal(null);
        setDeleteTarget(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <Navbar
        onAuthClick={() => setAuthOpen(true)}
        onAddProduct={() => setProductModal({ mode: 'add' })}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Tech<span className="text-brand-500">Nest</span> Store
          </h1>
          <p className="text-gray-400">
            Discover the latest tech — laptops, phones, audio, and more.
          </p>
        </div>

        <ProductGrid
          onEdit={(product) => setProductModal({ mode: 'edit', product })}
          onDelete={(product) => setDeleteTarget(product)}
        />
      </main>

      {/* Modals */}
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}

      {productModal && (
        <ProductModal
          mode={productModal.mode}
          product={productModal.product}
          onClose={() => setProductModal(null)}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          product={deleteTarget}
          onClose={() => setDeleteTarget(null)}
        />
      )}

      {/* Cart Drawer */}
      <CartDrawer />
    </div>
  );
}
