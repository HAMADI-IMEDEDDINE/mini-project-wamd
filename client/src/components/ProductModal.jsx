import { useEffect, useRef, useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { addProduct, editProduct, clearMutateError } from '../store/productSlice.js';
import Spinner from './Spinner.jsx';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: '',
  imageUrl: '',
  stock: '',
};

export default function ProductModal({ mode, product, onClose }) {
  const dispatch = useDispatch();
  const { mutating, mutateError } = useSelector((s) => s.products);
  const [form, setForm] = useState(EMPTY_FORM);
  const firstInput = useRef(null);

  // Pre-fill form in edit mode
  useEffect(() => {
    if (mode === 'edit' && product) {
      setForm({
        name: product.name ?? '',
        description: product.description ?? '',
        price: String(product.price ?? ''),
        category: product.category ?? '',
        imageUrl: product.imageUrl ?? '',
        stock: String(product.stock ?? ''),
      });
    } else {
      setForm(EMPTY_FORM);
    }
    dispatch(clearMutateError());
    setTimeout(() => firstInput.current?.focus(), 50);
  }, [mode, product]);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category.trim(),
      imageUrl: form.imageUrl.trim(),
      stock: parseInt(form.stock, 10),
    };

    let result;
    if (mode === 'edit') {
      result = await dispatch(editProduct({ id: product.id, data: payload }));
    } else {
      result = await dispatch(addProduct(payload));
    }

    if (!result.error) {
      onClose();
    }
  };

  // Close on backdrop click
  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={handleBackdrop}
    >
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-lg shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-gray-100">
            {mode === 'edit' ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button onClick={onClose} className="btn-ghost p-1.5">
            <X size={18} />
          </button>
        </div>

        {/* Error */}
        {mutateError && (
          <div className="mx-5 mt-4 flex items-start gap-2 p-3 rounded-lg bg-red-900/30 border border-red-800 text-red-400 text-sm">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>{mutateError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Name */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-400 mb-1">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                ref={firstInput}
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                maxLength={120}
                placeholder="MacBook Pro 14&quot;"
                className="input"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">
                Category <span className="text-red-500">*</span>
              </label>
              <input
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                maxLength={60}
                placeholder="Laptops"
                className="input"
                list="category-suggestions"
              />
              <datalist id="category-suggestions">
                {['Laptops', 'Phones', 'Headphones', 'Displays', 'Accessories', 'Tablets'].map(
                  (c) => (
                    <option key={c} value={c} />
                  )
                )}
              </datalist>
            </div>

            {/* Price */}
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">
                Price (\$) <span className="text-red-500">*</span>
              </label>
              <input
                name="price"
                value={form.price}
                onChange={handleChange}
                required
                type="number"
                min="0"
                step="0.01"
                placeholder="999.99"
                className="input"
              />
            </div>

            {/* Stock */}
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">
                Stock <span className="text-red-500">*</span>
              </label>
              <input
                name="stock"
                value={form.stock}
                onChange={handleChange}
                required
                type="number"
                min="0"
                step="1"
                placeholder="25"
                className="input"
              />
            </div>

            {/* Image URL */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-400 mb-1">
                Image URL <span className="text-red-500">*</span>
              </label>
              <input
                name="imageUrl"
                value={form.imageUrl}
                onChange={handleChange}
                required
                type="url"
                placeholder="https://example.com/image.jpg"
                className="input"
              />
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-400 mb-1">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                maxLength={2000}
                rows={3}
                placeholder="Describe the product…"
                className="input resize-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={mutating} className="btn-primary min-w-[120px]">
              {mutating ? (
                <Spinner size={16} />
              ) : mode === 'edit' ? (
                'Save Changes'
              ) : (
                'Add Product'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
