import { ShoppingCart, Cpu, User, LogOut, Plus, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice.js';
import { toggleCart } from '../store/cartSlice.js';

export default function Navbar({ onAuthClick, onAddProduct }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const cartCount = useSelector((s) => s.cart.items.reduce((acc, i) => acc + i.qty, 0));

  return (
    <header className="sticky top-0 z-40 bg-gray-950/95 backdrop-blur border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <Cpu className="text-brand-500" size={24} />
            <span className="text-xl font-bold text-white tracking-tight">
              Tech<span className="text-brand-500">Nest</span>
            </span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {/* Add Product (authenticated only) */}
                <button
                  onClick={onAddProduct}
                  className="btn-primary hidden sm:inline-flex"
                  title="Add new product"
                >
                  <Plus size={16} />
                  Add Product
                </button>
                <button
                  onClick={onAddProduct}
                  className="btn-primary sm:hidden p-2"
                  title="Add new product"
                >
                  <Plus size={16} />
                </button>

                {/* User badge */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 border border-gray-700">
                  <User size={14} className="text-brand-500" />
                  <span className="text-sm text-gray-200 hidden sm:inline">
                    {user.name}
                  </span>
                </div>

                {/* Logout */}
                <button
                  onClick={() => dispatch(logout())}
                  className="btn-ghost p-2"
                  title="Sign out"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <button onClick={onAuthClick} className="btn-primary">
                <User size={16} />
                Sign In
              </button>
            )}

            {/* Cart */}
            <button
              onClick={() => dispatch(toggleCart())}
              className="relative btn-secondary p-2"
              title="Shopping cart"
            >
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-brand-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
