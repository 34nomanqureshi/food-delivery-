import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { MapPin, Plus, Trash2, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FormInput from '../../components/common/FormInput';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { customerService } from '../../services/customerService';
import { addressSchema } from '../../validations/commonSchemas';
import { extractApiError } from '../../utils/formatters';

export default function ManageAddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: yupResolver(addressSchema), defaultValues: { label: 'home' } });

  const loadAddresses = async () => {
    setLoading(true);
    try {
      const res = await customerService.getAddresses();
      setAddresses(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to load addresses.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleAdd = async (data) => {
    try {
      await customerService.addAddress(data);
      toast.success('Address added!');
      setModalOpen(false);
      reset();
      loadAddresses();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to add address.'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await customerService.deleteAddress(id);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      toast.success('Address removed');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to remove address.'));
    }
  };

  const handleDefault = async (id) => {
    try {
      await customerService.setDefaultAddress(id);
      toast.success('Default address updated');
      loadAddresses();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to set default address.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Manage Addresses</h2>
          <p className="text-sm text-zinc-500">Save home, office, and frequent delivery locations</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> Add Address
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No saved addresses"
          description="Add a delivery address for faster checkout."
          actionLabel="Add New Address"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {addresses.map((addr) => (
            <div key={addr.id} className="bg-white rounded-2xl border border-zinc-200 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-orange-600">
                    <MapPin className="h-3.5 w-3.5" /> {addr.label}
                  </span>
                  {addr.is_default && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-zinc-900 mt-3">{addr.address_line_1}</p>
                {addr.landmark && <p className="text-xs text-zinc-500 mt-0.5">Near {addr.landmark}</p>}
                <p className="text-xs text-zinc-500 mt-1">{addr.city}, {addr.state} - {addr.pincode}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between">
                {!addr.is_default ? (
                  <button
                    type="button"
                    onClick={() => handleDefault(addr.id)}
                    className="text-xs font-bold text-orange-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Star className="h-3.5 w-3.5" /> Set Default
                  </button>
                ) : (
                  <span className="text-xs text-zinc-400">Active default</span>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(addr.id)}
                  className="p-1.5 text-zinc-400 hover:text-red-600 cursor-pointer"
                  aria-label="Delete address"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add New Address">
        <form onSubmit={handleSubmit(handleAdd)} className="space-y-4">
          <FormInput
            label="Address Type"
            name="label"
            as="select"
            options={[
              { value: 'home', label: 'Home' },
              { value: 'office', label: 'Office' },
              { value: 'other', label: 'Other' },
            ]}
            register={register}
            error={errors.label}
          />
          <FormInput label="Address Line" name="address_line_1" register={register} error={errors.address_line_1} />
          <FormInput label="Landmark" name="landmark" register={register} error={errors.landmark} />
          <div className="grid grid-cols-2 gap-3">
            <FormInput label="City" name="city" register={register} error={errors.city} />
            <FormInput label="State" name="state" register={register} error={errors.state} />
          </div>
          <FormInput label="Pincode" name="pincode" register={register} error={errors.pincode} />
          <Button type="submit" className="w-full">Save Address</Button>
        </form>
      </Modal>
    </div>
  );
}
