import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/common/DataTable';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import { foodService } from '../../services/foodService';
import { adminService } from '../../services/adminService';
import { couponService } from '../../services/couponService';
import { couponSchema } from '../../validations/commonSchemas';
import { extractApiError } from '../../utils/formatters';

export function AdminCuisinesPage() {
  const [cuisines, setCuisines] = useState([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminService.getCuisines();
      setCuisines(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch {
      setCuisines([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await adminService.createCuisine({ name: name.trim() });
      toast.success('Cuisine added');
      setName('');
      load();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to add cuisine.'));
    }
  };

  const columns = [
    { header: 'Cuisine Name', accessor: 'name', sortable: true },
    {
      header: 'Actions',
      render: (r) => (
        <button
          type="button"
          onClick={async () => {
            await adminService.deleteCuisine(r.id);
            load();
          }}
          className="text-red-500 hover:text-red-700 cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Manage Cuisines</h2>
      <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-zinc-200 p-4 flex gap-3 items-end max-w-lg">
        <div className="flex-1">
          <FormInput label="Cuisine Name" name="cuisine" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Italian" />
        </div>
        <Button type="submit"><Plus className="h-4 w-4" /> Add</Button>
      </form>
      <DataTable columns={columns} data={cuisines} loading={loading} />
    </div>
  );
}

export function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: yupResolver(couponSchema), defaultValues: { discount_type: 'percentage' } });

  const load = async () => {
    setLoading(true);
    try {
      const res = await couponService.getAdminCoupons();
      setCoupons(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch {
      setCoupons([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onSubmit = async (data) => {
    try {
      await couponService.createCoupon(data);
      toast.success('Coupon created!');
      reset();
      load();
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to create coupon.'));
    }
  };

  const columns = [
    { header: 'Code', accessor: 'code', sortable: true },
    { header: 'Type', accessor: 'discount_type' },
    { header: 'Value', accessor: 'discount_value' },
    { header: 'Min Order', accessor: 'min_order_amount' },
    { header: 'Valid Until', accessor: 'valid_until' },
    {
      header: 'Delete',
      render: (r) => (
        <button
          type="button"
          onClick={async () => {
            await couponService.deleteCoupon(r.id);
            load();
          }}
          className="text-red-500 cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Manage Coupons</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl border border-zinc-200 p-6 grid sm:grid-cols-3 gap-4">
        <FormInput label="Code" name="code" placeholder="CRAVE50" register={register} error={errors.code} />
        <FormInput
          label="Discount Type"
          name="discount_type"
          as="select"
          options={[
            { value: 'percentage', label: 'Percentage (%)' },
            { value: 'flat', label: 'Flat (₹)' },
          ]}
          register={register}
          error={errors.discount_type}
        />
        <FormInput label="Value" name="discount_value" type="number" register={register} error={errors.discount_value} />
        <FormInput label="Min Order Amount" name="min_order_amount" type="number" register={register} error={errors.min_order_amount} />
        <FormInput label="Max Discount" name="max_discount" type="number" register={register} error={errors.max_discount} />
        <FormInput label="Valid Until" name="valid_until" type="date" register={register} error={errors.valid_until} />
        <div className="sm:col-span-3">
          <Button type="submit"><Plus className="h-4 w-4" /> Create Coupon</Button>
        </div>
      </form>
      <DataTable columns={columns} data={coupons} loading={loading} />
    </div>
  );
}

export function AdminOffersPage() {
  const [offers, setOffers] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminService.getOffers();
      setOffers(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch {
      setOffers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await adminService.createOffer({ title: title.trim() });
      toast.success('Offer banner added!');
      setTitle('');
      load();
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to create offer.'));
    }
  };

  const columns = [
    { header: 'Offer Title', accessor: 'title', sortable: true },
    { header: 'Description', accessor: 'description' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Manage Offers & Banners</h2>
      <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-zinc-200 p-4 flex gap-3 items-end max-w-lg">
        <div className="flex-1">
          <FormInput label="Offer Banner Title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Weekend Feast 30% Off" />
        </div>
        <Button type="submit">Add Offer</Button>
      </form>
      <DataTable columns={columns} data={offers} loading={loading} />
    </div>
  );
}

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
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
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await foodService.createCategory({ name: name.trim() });
      toast.success('Food category added');
      setName('');
      load();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to add category.'));
    }
  };

  const columns = [
    { header: 'Category Name', accessor: 'name', sortable: true },
    {
      header: 'Actions',
      render: (r) => (
        <button
          type="button"
          onClick={async () => {
            await foodService.deleteCategory(r.id);
            load();
          }}
          className="text-red-500 cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Manage Food Categories</h2>
      <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-zinc-200 p-4 flex gap-3 items-end max-w-lg">
        <div className="flex-1">
          <FormInput label="Category Name" name="category" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <Button type="submit">Add Category</Button>
      </form>
      <DataTable columns={columns} data={categories} loading={loading} />
    </div>
  );
}
