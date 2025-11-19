import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import API from '../utils/axiosConfig';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

export default function AdminSellers() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [verificationFilter, setVerificationFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedSellers, setSelectedSellers] = useState([]);
  const [bulkAction, setBulkAction] = useState('');
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch all users and filter sellers on the client side
  const { 
    data: users, 
    isLoading, 
    error,
    refetch 
  } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      try {
        const { data } = await API.get('/users');
        return data || [];
      } catch (error) {
        console.error('Error fetching users:', error);
        throw new Error('Failed to load users data');
      }
    },
    retry: 2,
    staleTime: 2 * 60 * 1000,
  });

  // Filter sellers from all users
  const sellers = useMemo(() => {
    if (!users) return [];
    return users.filter(user => user.role === 'seller');
  }, [users]);

  // Mutation for verifying sellers - using correct endpoint
  const verifySellerMutation = useMutation({
    mutationFn: async (sellerId) => {
      const { data } = await API.patch(`/users/${sellerId}/verify`);
      return data;
    },
    onMutate: async (sellerId) => {
      await queryClient.cancelQueries(['admin-users']);
      const previousUsers = queryClient.getQueryData(['admin-users']);
      
      queryClient.setQueryData(['admin-users'], (old) =>
        old.map(user =>
          user._id === sellerId ? { ...user, isVerified: true } : user
        )
      );

      return { previousUsers };
    },
    onError: (error, sellerId, context) => {
      queryClient.setQueryData(['admin-users'], context.previousUsers);
      toast.error(error.response?.data?.message || 'Failed to verify seller');
    },
    onSuccess: () => {
      toast.success('Seller verified successfully!');
    },
    onSettled: () => {
      queryClient.invalidateQueries(['admin-users']);
    }
  });

  // Mutation for suspending sellers - using correct endpoint
  const suspendSellerMutation = useMutation({
    mutationFn: async ({ sellerId, suspend }) => {
      const { data } = await API.patch(`/users/${sellerId}`, {
        isSuspended: suspend
      });
      return data;
    },
    onMutate: async ({ sellerId, suspend }) => {
      await queryClient.cancelQueries(['admin-users']);
      const previousUsers = queryClient.getQueryData(['admin-users']);
      
      queryClient.setQueryData(['admin-users'], (old) =>
        old.map(user =>
          user._id === sellerId ? { ...user, isSuspended: suspend } : user
        )
      );

      return { previousUsers };
    },
    onError: (error, variables, context) => {
      queryClient.setQueryData(['admin-users'], context.previousUsers);
      toast.error(error.response?.data?.message || 'Failed to update seller status');
    },
    onSuccess: (data, variables) => {
      const action = variables.suspend ? 'suspended' : 'unsuspended';
      toast.success(`Seller ${action} successfully!`);
    },
    onSettled: () => {
      queryClient.invalidateQueries(['admin-users']);
    }
  });

  // Bulk actions - implemented client-side since backend might not have bulk endpoints
  const handleBulkAction = async () => {
    if (selectedSellers.length === 0) {
      toast.error('Please select at least one seller');
      return;
    }

    if (!bulkAction) {
      toast.error('Please select an action');
      return;
    }

    try {
      setActionLoading('bulk');
      
      // Execute actions sequentially
      for (const sellerId of selectedSellers) {
        switch (bulkAction) {
          case 'verify':
            await verifySellerMutation.mutateAsync(sellerId);
            break;
          case 'suspend':
            await suspendSellerMutation.mutateAsync({ sellerId, suspend: true });
            break;
          case 'unsuspend':
            await suspendSellerMutation.mutateAsync({ sellerId, suspend: false });
            break;
          default:
            break;
        }
      }
      
      toast.success(`Bulk action completed for ${selectedSellers.length} seller(s)!`);
      setSelectedSellers([]);
      setShowBulkModal(false);
      setBulkAction('');
    } catch (error) {
      toast.error('Some actions failed. Please check individual sellers.');
    } finally {
      setActionLoading(null);
    }
  };

  // Filter and sort sellers
  const filteredSellers = useMemo(() => {
    if (!sellers) return [];

    return sellers
      .filter(seller => {
        const matchesSearch = 
          seller.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          seller.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          seller.phone?.includes(searchTerm);

        const matchesStatus = 
          statusFilter === 'all' || 
          (statusFilter === 'active' && !seller.isSuspended) ||
          (statusFilter === 'suspended' && seller.isSuspended);

        const matchesVerification =
          verificationFilter === 'all' ||
          (verificationFilter === 'verified' && seller.isVerified) ||
          (verificationFilter === 'unverified' && !seller.isVerified);

        return matchesSearch && matchesStatus && matchesVerification;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'newest':
            return new Date(b.createdAt) - new Date(a.createdAt);
          case 'oldest':
            return new Date(a.createdAt) - new Date(b.createdAt);
          case 'name':
            return a.name?.localeCompare(b.name);
          default:
            return 0;
        }
      });
  }, [sellers, searchTerm, statusFilter, verificationFilter, sortBy]);

  // Pagination
  const paginatedSellers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredSellers.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredSellers, currentPage]);

  const totalPages = Math.ceil(filteredSellers.length / itemsPerPage);

  // Handle individual actions
  const handleVerifySeller = async (sellerId) => {
    setActionLoading(`verify-${sellerId}`);
    try {
      await verifySellerMutation.mutateAsync(sellerId);
    } finally {
      setActionLoading(null);
    }
  };

  const handleSuspendSeller = async (sellerId, suspend = true) => {
    setActionLoading(`suspend-${sellerId}`);
    try {
      await suspendSellerMutation.mutateAsync({ sellerId, suspend });
    } finally {
      setActionLoading(null);
    }
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedSellers(paginatedSellers.map(seller => seller._id));
    } else {
      setSelectedSellers([]);
    }
  };

  const handleSelectSeller = (sellerId, checked) => {
    if (checked) {
      setSelectedSellers(prev => [...prev, sellerId]);
    } else {
      setSelectedSellers(prev => prev.filter(id => id !== sellerId));
    }
  };

  // Stats calculation
  const stats = useMemo(() => {
    if (!sellers) return null;

    const totalSellers = sellers.length;
    const verifiedSellers = sellers.filter(s => s.isVerified).length;
    const suspendedSellers = sellers.filter(s => s.isSuspended).length;
    const activeSellers = totalSellers - suspendedSellers;
    const pendingVerification = sellers.filter(s => !s.isVerified && !s.isSuspended).length;

    return {
      totalSellers,
      verifiedSellers,
      suspendedSellers,
      activeSellers,
      pendingVerification,
      verificationRate: totalSellers > 0 ? ((verifiedSellers / totalSellers) * 100).toFixed(1) : 0
    };
  }, [sellers]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-96 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading sellers..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error shadow-lg">
        <div>
          <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h3 className="font-bold">Failed to load sellers</h3>
            <div className="text-xs">{error.message}</div>
          </div>
        </div>
        <button className="btn btn-sm btn-ghost" onClick={() => refetch()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Seller Management</h2>
          <p className="text-gray-600 mt-1">
            Manage and monitor all sellers on the platform
            {stats && ` • ${stats.totalSellers} total sellers`}
          </p>
        </div>
        <div className="flex gap-3">
          <Link 
            to="/dashboard/admin/verification" 
            className="btn btn-warning"
            onClick={(e) => {
              e.preventDefault();
              setVerificationFilter('unverified');
              setStatusFilter('active');
              toast.success('Showing unverified sellers');
            }}
          >
            ⚡ Pending Verifications ({stats?.pendingVerification || 0})
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="stat bg-white border border-gray-200 rounded-2xl shadow-sm">
            <div className="stat-figure text-primary">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div className="stat-title">Total Sellers</div>
            <div className="stat-value text-2xl">{stats.totalSellers}</div>
            <div className="stat-desc">{stats.activeSellers} active</div>
          </div>

          <div className="stat bg-white border border-gray-200 rounded-2xl shadow-sm">
            <div className="stat-figure text-success">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div className="stat-title">Verified</div>
            <div className="stat-value text-2xl">{stats.verifiedSellers}</div>
            <div className="stat-desc">{stats.verificationRate}% rate</div>
          </div>

          <div className="stat bg-white border border-gray-200 rounded-2xl shadow-sm">
            <div className="stat-figure text-warning">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="stat-title">Pending</div>
            <div className="stat-value text-2xl">{stats.pendingVerification}</div>
            <div className="stat-desc">Need verification</div>
          </div>

          <div className="stat bg-white border border-gray-200 rounded-2xl shadow-sm">
            <div className="stat-figure text-error">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div className="stat-title">Suspended</div>
            <div className="stat-value text-2xl">{stats.suspendedSellers}</div>
            <div className="stat-desc">Accounts restricted</div>
          </div>
        </div>
      )}

      {/* Filters and Actions */}
      <div className="card bg-white border border-gray-200 shadow-sm">
        <div className="card-body">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* Search */}
            <div className="form-control w-full lg:w-auto">
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Search sellers by name, email, or phone..."
                  className="input input-bordered w-full lg:w-96"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button className="btn btn-square">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Filters and Sort */}
            <div className="flex flex-wrap gap-2">
              <select 
                className="select select-bordered select-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>

              <select 
                className="select select-bordered select-sm"
                value={verificationFilter}
                onChange={(e) => setVerificationFilter(e.target.value)}
              >
                <option value="all">All Verification</option>
                <option value="verified">Verified</option>
                <option value="unverified">Unverified</option>
              </select>

              <select 
                className="select select-bordered select-sm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Name A-Z</option>
              </select>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedSellers.length > 0 && (
            <div className="flex items-center gap-3 mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <span className="text-sm font-medium text-blue-900">
                {selectedSellers.length} seller(s) selected
              </span>
              <select 
                className="select select-bordered select-sm"
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
              >
                <option value="">Bulk Actions</option>
                <option value="verify">Verify Selected</option>
                <option value="suspend">Suspend Selected</option>
                <option value="unsuspend">Unsuspend Selected</option>
              </select>
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => setShowBulkModal(true)}
                disabled={!bulkAction}
              >
                Apply
              </button>
              <button 
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedSellers([])}
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sellers Table */}
      <div className="card bg-white border border-gray-200 shadow-sm">
        <div className="card-body p-0">
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>
                    <label>
                      <input 
                        type="checkbox" 
                        className="checkbox checkbox-sm"
                        checked={selectedSellers.length === paginatedSellers.length && paginatedSellers.length > 0}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                      />
                    </label>
                  </th>
                  <th>Seller</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedSellers.map((seller) => (
                  <tr key={seller._id} className="hover">
                    <td>
                      <input 
                        type="checkbox" 
                        className="checkbox checkbox-sm"
                        checked={selectedSellers.includes(seller._id)}
                        onChange={(e) => handleSelectSeller(seller._id, e.target.checked)}
                      />
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="avatar">
                          <div className="w-10 h-10 rounded-full bg-primary text-primary-content flex items-center justify-center font-semibold">
                            {seller.name?.charAt(0)?.toUpperCase() || 'S'}
                          </div>
                        </div>
                        <div>
                          <div className="font-bold">{seller.name}</div>
                          <div className="text-sm text-gray-500">
                            {seller.isVerified ? (
                              <span className="text-success">✅ Verified</span>
                            ) : (
                              <span className="text-warning">⏳ Pending</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="text-sm">
                        <div>{seller.email}</div>
                        {seller.phone && (
                          <div className="text-gray-500">{seller.phone}</div>
                        )}
                      </div>
                    </td>
                    <td>
                      {seller.isSuspended ? (
                        <span className="badge badge-error">Suspended</span>
                      ) : (
                        <span className="badge badge-success">Active</span>
                      )}
                    </td>
                    <td>
                      <div className="text-sm">
                        {formatDate(seller.createdAt)}
                      </div>
                    </td>
                    <td>
                      <div className="flex gap-1">
                        {!seller.isVerified && (
                          <button
                            className="btn btn-success btn-xs"
                            onClick={() => handleVerifySeller(seller._id)}
                            disabled={actionLoading === `verify-${seller._id}`}
                          >
                            {actionLoading === `verify-${seller._id}` ? (
                              <span className="loading loading-spinner loading-xs"></span>
                            ) : (
                              'Verify'
                            )}
                          </button>
                        )}
                        
                        {!seller.isSuspended ? (
                          <button
                            className="btn btn-warning btn-xs"
                            onClick={() => handleSuspendSeller(seller._id, true)}
                            disabled={actionLoading === `suspend-${seller._id}`}
                          >
                            {actionLoading === `suspend-${seller._id}` ? (
                              <span className="loading loading-spinner loading-xs"></span>
                            ) : (
                              'Suspend'
                            )}
                          </button>
                        ) : (
                          <button
                            className="btn btn-info btn-xs"
                            onClick={() => handleSuspendSeller(seller._id, false)}
                            disabled={actionLoading === `suspend-${seller._id}`}
                          >
                            {actionLoading === `suspend-${seller._id}` ? (
                              <span className="loading loading-spinner loading-xs"></span>
                            ) : (
                              'Unsuspend'
                            )}
                          </button>
                        )}
                        
                        <Link 
                          to={`/profile/${seller._id}`}
                          className="btn btn-primary btn-xs"
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {paginatedSellers.length === 0 && (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">👥</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No sellers found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || statusFilter !== 'all' || verificationFilter !== 'all' 
                  ? 'Try adjusting your search or filters'
                  : 'No sellers have registered yet'
                }
              </p>
              {(searchTerm || statusFilter !== 'all' || verificationFilter !== 'all') && (
                <button 
                  className="btn btn-ghost"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('all');
                    setVerificationFilter('all');
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center p-4 border-t">
              <div className="text-sm text-gray-600">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredSellers.length)} of {filteredSellers.length} sellers
              </div>
              <div className="join">
                <button 
                  className="join-item btn btn-sm"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  «
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(page => 
                    page === 1 || 
                    page === totalPages || 
                    Math.abs(page - currentPage) <= 1
                  )
                  .map((page, index, array) => {
                    if (index > 0 && page - array[index - 1] > 1) {
                      return (
                        <React.Fragment key={`ellipsis-${page}`}>
                          <button className="join-item btn btn-sm btn-disabled">...</button>
                          <button
                            className={`join-item btn btn-sm ${currentPage === page ? 'btn-active' : ''}`}
                            onClick={() => setCurrentPage(page)}
                          >
                            {page}
                          </button>
                        </React.Fragment>
                      );
                    }
                    return (
                      <button
                        key={page}
                        className={`join-item btn btn-sm ${currentPage === page ? 'btn-active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    );
                  })}
                <button 
                  className="join-item btn btn-sm"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  »
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bulk Action Modal */}
      {showBulkModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg">Confirm Bulk Action</h3>
            <p className="py-4">
              Are you sure you want to {bulkAction} {selectedSellers.length} seller(s)? 
              This action will affect all selected sellers.
            </p>
            <div className="modal-action">
              <button 
                className="btn btn-primary"
                onClick={handleBulkAction}
                disabled={actionLoading === 'bulk'}
              >
                {actionLoading === 'bulk' ? (
                  <span className="loading loading-spinner"></span>
                ) : (
                  'Confirm'
                )}
              </button>
              <button 
                className="btn btn-ghost"
                onClick={() => setShowBulkModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}