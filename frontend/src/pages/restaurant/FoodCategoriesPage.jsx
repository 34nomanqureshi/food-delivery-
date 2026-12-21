import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import FormInput from '../../components/common/FormInput';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { foodService } from '../../services/foodService';
import { extractApiError } from '../../utils/formatters';

export default function FoodCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await foodService.getCategories();
      setCategories(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch {
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await foodService.createCategory({ name: name.trim() });
      toast.success('Category added!');
      setName('');
      loadCategories();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to create category.'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await foodService.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success('Category removed');
    } catch (err) {
      toast.error(extractApiError(err, 'Cannot delete category.'));
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Food Categories</h2>

      <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-zinc-200 p-5 flex gap-3 items-end">
        <div className="flex-1">
          <FormInput label="New Category Name" name="category" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Starters" />
        </div>
        <Button type="submit"><Plus className="h-4 w-4" /> Add</Button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="bg-white rounded-2xl border border-zinc-200 divide-y divide-zinc-100">
          {categories.map((cat) => (
            <div key={cat.id} className="px-5 py-3.5 flex items-center justify-between">
              <span className="font-semibold text-zinc-800">{cat.name}</span>
              <button
                type="button"
                onClick={() => handleDelete(cat.id)}
                className="p-1.5 text-zinc-400 hover:text-red-600 cursor-pointer"
                aria-label="Delete category"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
