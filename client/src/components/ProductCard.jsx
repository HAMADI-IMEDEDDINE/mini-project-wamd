import { ShoppingCart, Edit2, Trash2, Package } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/cartSlice.js';

export default function ProductCard({ product, onEdit, onDelete }) {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((s) => !!s.auth.token);
  const cartItem = useSelector((s) => s.cart.items.find((i) => i.id === product.id));

  const handleAddToCart = () => {
    dispatch(addToCart(product));
  };

  const stockStatus =
    product.stock === 0
      ? { label: 'Out of stock', cls: 'bg-red-900/40 text-red-400' }
      : product.stock <= 5
      ? { label: `Only ${product.stock} left`, cls: 'bg-amber-900/40 text-amber-400' }
      : { label: `In stock (${product.stock})`, cls: 'bg-green-900/40 text-green-400' };

  return (
    <div className="card flex flex-col group transition-transform hover:-translate-y-1 hover:border-gray-700 duration-200">
      {/* Product Image */}
      <div className="relative overflow-hidden h-48 bg-gray-800">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80';
          }}
        />
        {/* Category badge */}
        <span className="absolute top-2 left-2 badge bg-gray-900/80 text-gray-300 backdrop-blur">
          {product.category}
        </span>

        {/* Admin actions */}
        {isAuthenticated && (
          <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(product)}
              className="p-1.5 rounded-lg bg-gray-900/90 text-gray-300 hover:text-white hover:bg-brand-600 transition-colors"
              title="Edit product"
            >
              <Edit2 size={14} />
            </button>
            <button
              onClick={() => onDelete(product)}
              className="p-1.5 rounded-lg bg-gray-900/90 text-gray-300 hover:text-white hover:bg-red-600 transition-colors"
              title="Delete product"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-gray-100 mb-1 line-clamp-1" title={product.name}>
          {product.name}
        </h3>
        <p className="text-sm text-gray-400 mb-3 line-clamp-2 flex-1">
          {product.description}
        </p>

        {/* Price + stock */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-lg font-bold text-brand-500">
            ${product.price.toFixed(2)}
          </span>
          <span className={`badge ${stockStatus.cls}`}>
            <Package size={10} className="mr-1" />
            {stockStatus.label}
          </span>
        </div>

        {/* Add to Cart */}
        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className="btn-primary w-full"
        >
          <ShoppingCart size={16} />
          {cartItem ? `In Cart (${cartItem.qty})` : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
