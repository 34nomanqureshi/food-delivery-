import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import { adminService } from '../../services/adminService';
import { extractApiError } from '../../utils/formatters';

export function ManageCustomersPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminService.getCustomers();
      setRows(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleActive = async (row) => {
    try {
      await adminService.toggleCustomerStatus(row.id, !row.is_active);
      toast.success('Customer status updated');
      load();
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to update status.'));
    }
  };

  const columns = [
    { header: 'Name', accessor: 'full_name', sortable: true },
    { header: 'Email', accessor: 'email' },
    { header: 'Phone', accessor: 'phone' },
    { header: 'Status', accessor: 'is_active', render: (r) => <StatusBadge status={r.is_active ? 'active' : 'inactive'} /> },
    {
      header: 'Action',
      render: (r) => (
        <Button size="sm" variant={r.is_active ? 'outline' : 'success'} onClick={() => toggleActive(r)}>
          {r.is_active ? 'Deactivate' : 'Activate'}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">Manage Customers</h2>
      <DataTable columns={columns} data={rows} loading={loading} searchPlaceholder="Search customers..." />
    </div>
  );
}

export function ManageRestaurantsPage({ pendingOnly = false }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminService.getRestaurants(pendingOnly ? { status: 'pending' } : {});
      setRows(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [pendingOnly]);

  const handleApproval = async (id, approved) => {
    try {
      await adminService.approveRestaurant(id, approved);
      toast.success(approved ? 'Restaurant approved!' : 'Restaurant rejected');
      load();
    } catch (err) {
      toast.error(extractApiError(err, 'Approval action failed.'));
    }
  };

  const columns = [
    { header: 'Restaurant', accessor: 'name', sortable: true },
    { header: 'City', accessor: 'city', sortable: true },
    { header: 'FSSAI', accessor: 'fssai_license' },
    { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status || (r.is_approved ? 'approved' : 'pending')} /> },
    {
      header: 'Actions',
      render: (r) => (
        <div className="flex gap-2">
          <Button size="sm" variant="success" onClick={() => handleApproval(r.id, true)}>Approve</Button>
          <Button size="sm" variant="danger" onClick={() => handleApproval(r.id, false)}>Reject</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">
        {pendingOnly ? 'Pending Restaurant Approvals' : 'Manage Restaurants'}
      </h2>
      <DataTable columns={columns} data={rows} loading={loading} searchPlaceholder="Search restaurants..." />
    </div>
  );
}

export function ManageDeliveryPartnersPage({ pendingOnly = false }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminService.getDeliveryPartners(pendingOnly ? { status: 'pending' } : {});
      setRows(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [pendingOnly]);

  const handleApproval = async (id, approved) => {
    try {
      await adminService.approveDeliveryPartner(id, approved);
      toast.success(approved ? 'Delivery partner approved!' : 'Application rejected');
      load();
    } catch (err) {
      toast.error(extractApiError(err, 'Approval action failed.'));
    }
  };

  const columns = [
    { header: 'Partner Name', accessor: 'full_name', sortable: true },
    { header: 'Phone', accessor: 'phone' },
    { header: 'Vehicle', accessor: 'vehicle_number' },
    { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status || (r.is_verified ? 'approved' : 'pending')} /> },
    {
      header: 'Actions',
      render: (r) => (
        <div className="flex gap-2">
          <Button size="sm" variant="success" onClick={() => handleApproval(r.id, true)}>Approve</Button>
          <Button size="sm" variant="danger" onClick={() => handleApproval(r.id, false)}>Reject</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-zinc-900 font-display">
        {pendingOnly ? 'Delivery Partner Approvals' : 'Manage Delivery Partners'}
      </h2>
      <DataTable columns={columns} data={rows} loading={loading} searchPlaceholder="Search delivery partners..." />
    </div>
  );
}
