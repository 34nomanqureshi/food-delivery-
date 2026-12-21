import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import VegBadge from '../../components/common/VegBadge';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { foodService } from '../../services/foodService';
import { formatCurrency, extractApiError } from '../../utils/formatters';

export default function ManageFoodItemsPage() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadFoods = async () => {
    setLoading(true);
    try {
      const res = await foodService.getOwnerFoods();
      setFoods(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to fetch food items.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFoods();
  }, []);

  const handleToggle = async (item) => {
    try {
      await foodService.toggleAvailability(item.id, !item.is_available);
      setFoods((prev) => prev.map((f) => (f.id === item.id ? { ...f, is_available: !f.is_available } : f)));
      toast.success(`${item.name} marked ${!item.is_available ? 'available' : 'unavailable'}`);
    } catch (err) {
      toast.error(extractApiError(err, 'Could not update availability.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await foodService.deleteFood(deleteTarget.id);
      setFoods((prev) => prev.filter((f) => f.id !== deleteTarget.id));
      toast.success('Food item deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete item.'));
    }
  };

  const columns = [
    {
      header: 'Food Item',
      accessor: 'name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={
              row.image ||
              'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80'
            }
            alt={row.name}
            className="w-11 h-11 rounded-xl object-cover shrink-0"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <VegBadge type={row.food_type} />
              <span className="font-bold text-zinc-900">{row.name}</span>
            </div>
            <p className="text-xs text-zinc-500">{row.category}</p>
          </div>
        </div>
      ),
    },
    { header: 'Category', accessor: 'category', sortable: true },
    {
      header: 'Price',
      accessor: 'price',
      sortable: true,
      render: (row) => formatCurrency(row.price),
    },
    {
      header: 'Discounted',
      accessor: 'discounted_price',
      render: (row) => (row.discounted_price ? formatCurrency(row.discounted_price) : '—'),
    },
    {
      header: 'Availability',
      accessor: 'is_available',
      render: (row) => (
        <button type="button" onClick={() => handleToggle(row)} className="cursor-pointer">
          <StatusBadge status={row.is_available ? 'active' : 'inactive'} label={row.is_available ? 'Available' : 'Paused'} />
        </button>
      ),
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/restaurant/foods/${row.id}/edit`}
            className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:text-orange-600 hover:border-orange-300"
            title="Edit"
          >
            <Pencil className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:text-red-600 hover:border-red-300 cursor-pointer"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Manage Food Items</h2>
          <p className="text-sm text-zinc-500">Add, edit, or toggle availability of your menu items</p>
        </div>
        <Link
          to="/restaurant/foods/add"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold"
        >
          <Plus className="h-4 w-4" /> Add Food Item
        </Link>
      </div>

      <DataTable columns={columns} data={foods} loading={loading} searchPlaceholder="Search menu items..." />

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Food Item"
        message={`Are you sure you want to delete "${deleteTarget?.name}" from your menu?`}
        confirmText="Delete Item"
      />
    </div>
  );
}
