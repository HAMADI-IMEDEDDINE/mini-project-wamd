import { AlertTriangle, Trash2, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { removeProduct } from '../store/productSlice.js';
import Spinner from './Spinner.jsx';

export default function DeleteConfirmModal({ product, onClose }) {
  const dispatch = useDispatch();
  const { mutating, mutateError } = useSelector((s) => s.products);

  const handleConfirm = async () => {
    const result = await dispatch(removeProduct(product.id));
    if (!result.error) onClose();
  };

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={handleBackdrop}
    >
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-sm shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-800">
          <div className="flex items-center gap-2 text-red-400">
            <AlertTriangle size={18} />
            <h2 className="text-lg font-semibold">Delete Product</h2>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5">
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          <p className="text-gray-300 mb-1">
            Are you sure you want to delete:
          </p>
          <p className="font-semibold text-white mb-4">"{product.name}"?</p>
          <p className="text-sm text-gray-500 mb-4">
            This action cannot be undone. The product will be permanently removed from the
            database.
          </p>

          {mutateError && (
            <div className="mb-4 p-3 rounded-lg bg-red-900/30 border border-red-800 text-red-400 text-sm">
              {mutateError}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button onClick={handleConfirm} disabled={mutating} className="btn-danger min-w-[100px]">
              {mutating ? <Spinner size={16} /> : (
                <>
                  <Trash2 size={16} />
                  Delete
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
