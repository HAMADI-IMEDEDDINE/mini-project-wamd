import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { removeFromCart, updateQty, clearCart, closeCart } from '../store/cartSlice.js';

export default function CartDrawer() {
  const dispatch = useDispatch();
  const { items, isOpen } = useSelector((s) => s.cart);

  const total = items.reduce((acc, i) => acc + i.price * i.qty, 0);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/60"
        onClick={() => dispatch(closeCart())}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-sm bg-gray-950 border-l border-gray-800 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} className="text-brand-500" />
            <h2 className="font-semibold text-gray-100">
              Cart ({items.length} {items.length === 1 ? 'item' : 'items'})
            </h2>
          </div>
          <div className="flex gap-2">
            {items.length > 0 && (
              <button
                onClick={() => dispatch(clearCart())}
                className="text-xs text-gray-500 hover:text-red-400 transition-colors"
              >
                Clear all
              </button>
            )}
            <button onClick={() => dispatch(closeCart())} className="btn-ghost p-1.5">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-3">
              <ShoppingBag size={48} className="text-gray-700" />
              <p className="text-gray-500">Your cart is empty</p>
              <button onClick={() => dispatch(closeCart())} className="btn-secondary text-sm">
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 p-3 card"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-14 h-14 object-cover rounded-lg bg-gray-800 shrink-0"
                  onError={(e) => {
                    e.target.src =
                      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=100&q=60';
                  }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-100 truncate">{item.name}</p>
                  <p className="text-xs text-gray-500">{item.category}</p>
                  <p className="text-sm font-bold text-brand-500 mt-0.5">
                    ${(item.price * item.qty).toFixed(2)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={() => dispatch(removeFromCart(item.id))}
                    className="text-gray-600 hover:text-red-400 transition-colors"
                  >
                    <X size={14} />
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => dispatch(updateQty({ id: item.id, qty: item.qty - 1 }))}
                      disabled={item.qty <= 1}
                      className="w-6 h-6 rounded bg-gray-800 flex items-center justify-center hover:bg-gray-700 disabled:opacity-40 transition-colors"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-sm w-6 text-center">{item.qty}</span>
                    <button
                      onClick={() => dispatch(updateQty({ id: item.id, qty: item.qty + 1 }))}
                      disabled={item.qty >= item.stock}
                      className="w-6 h-6 rounded bg-gray-800 flex items-center justify-center hover:bg-gray-700 disabled:opacity-40 transition-colors"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-4 border-t border-gray-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Total</span>
              <span className="text-xl font-bold text-brand-500">${total.toFixed(2)}</span>
            </div>
            <button className="btn-primary w-full text-base py-3">
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </>
  );
}
