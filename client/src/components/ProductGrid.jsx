import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Search, RefreshCw, AlertTriangle } from 'lucide-react';
import { setFilterCategory, setSearchQuery, fetchProducts } from '../store/productSlice.js';
import ProductCard from './ProductCard.jsx';
import Spinner from './Spinner.jsx';

const CATEGORIES = ['All', 'Laptops', 'Phones', 'Headphones', 'Displays', 'Accessories', 'Tablets'];

export default function ProductGrid({ onEdit, onDelete }) {
  const dispatch = useDispatch();
  const { items, loading, error, filterCategory, searchQuery } = useSelector((s) => s.products);

  const filtered = useMemo(() => {
    return items.filter((p) => {
      const matchCat = filterCategory === 'All' || p.category === filterCategory;
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [items, filterCategory, searchQuery]);

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search products…"
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            className="input pl-9"
          />
        </div>

        {/* Refresh */}
        <button
          onClick={() => dispatch(fetchProducts())}
          disabled={loading}
          className="btn-secondary"
          title="Refresh products"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Category Filters */}
      <div className="flex gap-2 flex-wrap mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => dispatch(setFilterCategory(cat))}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all border ${
              filterCategory === cat
                ? 'bg-brand-500 border-brand-500 text-white'
                : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center items-center h-48">
          <Spinner size={32} />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <AlertTriangle size={40} className="text-red-500" />
          <div>
            <p className="text-gray-300 font-medium">Failed to load products</p>
            <p className="text-sm text-gray-500 mt-1">{error}</p>
          </div>
          <button onClick={() => dispatch(fetchProducts())} className="btn-secondary">
            Try Again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && filtered.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-400 text-lg">No products found.</p>
          {(searchQuery || filterCategory !== 'All') && (
            <button
              onClick={() => {
                dispatch(setSearchQuery(''));
                dispatch(setFilterCategory('All'));
              }}
              className="btn-secondary mt-4"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Grid */}
      {!loading && !error && filtered.length > 0 && (
        <>
          <p className="text-sm text-gray-500 mb-4">
            Showing {filtered.length} of {items.length} products
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
