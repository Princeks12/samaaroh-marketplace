import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api.js';
import { useToast } from '../../components/Toast.jsx';
import { formatDate } from '../../utils/helpers.js';
import { ShieldCheck, XCircle, CheckCircle, Clock, ShieldAlert } from 'lucide-react';

const Vendors = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  const toast = useToast();

  const fetchVendors = async () => {
    try {
      const res = await adminService.getVendors();
      if (res.success) {
        setVendors(res.data);
      }
    } catch (err) {
      toast.error('Failed to load vendors registration applications');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleResolveApproval = async (id, status) => {
    try {
      const res = await adminService.approveVendor(id, status);
      if (res.success) {
        toast.success(`Vendor registration ${status} successfully!`);
        fetchVendors();
      }
    } catch (err) {
      toast.error('Failed to resolve vendor registration status');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold border border-amber-250/20 bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 rounded-full uppercase tracking-wider">
            <Clock size={11} /> Pending
          </span>
        );
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold border border-emerald-250/20 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450 rounded-full uppercase tracking-wider">
            <CheckCircle size={11} /> Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold border border-rose-250/20 bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 rounded-full uppercase tracking-wider">
            <XCircle size={11} /> Rejected
          </span>
        );
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold font-sans tracking-tight dark:text-slate-100 font-sans tracking-tight">Vendor Approvals</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 font-sans">Review registrar applications for local merchants wanting to list store items on the platform.</p>
      </div>

      {vendors.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-12 text-center glass-card max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-950/20 flex items-center justify-center text-brand-655 mx-auto mb-4 border border-brand-200/20">
            <ShieldAlert size={24} />
          </div>
          <h3 className="text-xl font-bold dark:text-slate-200 mb-1 font-sans">No applications</h3>
          <p className="text-sm text-gray-500 dark:text-slate-400">There are currently no vendor application profiles registered in the system.</p>
        </div>
      ) : (
        // Tables list
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl overflow-hidden glass-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-150 dark:divide-slate-800/40 text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-850/50">
                <tr>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Vendor Info</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Phone</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Address</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Joined Date</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Approval Status</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/30">
                {vendors.map((vendor) => {
                  const vendorId = vendor.id || vendor._id;
                  
                  return (
                    <tr key={vendorId} className="hover:bg-slate-50/30 dark:hover:bg-slate-850/10 text-xs">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-800 dark:text-slate-200">{vendor.name}</span>
                          <span className="text-[10px] text-gray-450 dark:text-slate-400 font-mono">{vendor.email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-700 dark:text-slate-300 font-medium">
                        {vendor.phone || 'N/A'}
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate text-gray-700 dark:text-slate-300">
                        {vendor.address || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-slate-400">
                        {formatDate(vendor.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(vendor.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                        {vendor.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleResolveApproval(vendorId, 'rejected')}
                              className="py-1.5 px-3 border border-rose-250 hover:bg-rose-50 text-rose-600 font-semibold rounded-lg text-[10px] cursor-pointer transition-colors"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => handleResolveApproval(vendorId, 'approved')}
                              className="py-1.5 px-4 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-lg text-[10px] cursor-pointer transition-all shadow-sm"
                            >
                              Approve
                            </button>
                          </>
                        )}
                        {vendor.status === 'approved' && (
                          <button
                            onClick={() => handleResolveApproval(vendorId, 'rejected')}
                            className="py-1.5 px-3 border border-rose-200 hover:bg-rose-50 text-rose-600 font-semibold rounded-lg text-[10px] cursor-pointer transition-colors"
                          >
                            Revoke
                          </button>
                        )}
                        {vendor.status === 'rejected' && (
                          <button
                            onClick={() => handleResolveApproval(vendorId, 'approved')}
                            className="py-1.5 px-3 border border-brand-200 hover:bg-brand-50 text-brand-700 font-semibold rounded-lg text-[10px] cursor-pointer transition-colors"
                          >
                            Re-approve
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vendors;
