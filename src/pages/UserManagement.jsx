import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/Modal';
import { AVAILABLE_PERMISSIONS } from '../constants/theme';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Check,
  X,
  Edit2,
  Trash2,
  Key,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Mail,
  UserCheck,
  UserX,
  RefreshCw,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export const UserManagement = ({ onShowToast }) => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'cashier',
    pin_code: '',
    permissions: {},
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/users');
      setUsers(res?.data || []);
    } catch (err) {
      onShowToast(err.message || 'Gagal mengambil data staf/kasir', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Toggle user status (is_active)
  const handleToggleStatus = async (userToToggle) => {
    if (userToToggle.id === currentUser?.id) {
      onShowToast('Anda tidak dapat menonaktifkan akun sendiri yang sedang login.', 'error');
      return;
    }

    const nextStatus = !userToToggle.is_active;

    // Optimistic UI update
    setUsers((prev) =>
      prev.map((u) => (u.id === userToToggle.id ? { ...u, is_active: nextStatus ? 1 : 0 } : u))
    );

    try {
      await api.patch(`/auth/users/${userToToggle.id}/status`, {
        is_active: nextStatus,
      });
      onShowToast(
        `User "${userToToggle.name}" berhasil diubah menjadi ${nextStatus ? 'Aktif' : 'Nonaktif'}.`,
        'success'
      );
    } catch (err) {
      // Revert if error
      setUsers((prev) =>
        prev.map((u) => (u.id === userToToggle.id ? { ...u, is_active: userToToggle.is_active } : u))
      );
      onShowToast(err.message || 'Gagal memperbarui status user', 'error');
    }
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'cashier',
      pin_code: '',
      permissions: {
        can_discount: false,
        can_refund: false,
        can_open_drawer: true,
        can_view_reports: false,
        can_manage_stock: false,
        can_expense: true,
      },
    });
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      password: '', // Leave blank unless changing
      role: user.role || 'cashier',
      pin_code: user.pin_code || '',
      permissions: user.permissions || {},
    });
    setIsEditModalOpen(true);
  };

  // Open Delete Modal
  const handleOpenDelete = (user) => {
    setSelectedUser(user);
    setIsDeleteModalOpen(true);
  };

  // Submit Add User
  const handleSubmitAdd = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      onShowToast('Nama, email, dan password wajib diisi.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/auth/users', formData);
      onShowToast(`Kasir/Staf "${formData.name}" berhasil ditambahkan.`, 'success');
      setIsAddModalOpen(false);
      fetchUsers();
    } catch (err) {
      onShowToast(err.message || 'Gagal menambahkan staf baru.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Edit User
  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      onShowToast('Nama dan email wajib diisi.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        pin_code: formData.pin_code,
        permissions: formData.permissions,
      };
      if (formData.password) {
        payload.password = formData.password;
      }

      await api.put(`/auth/users/${selectedUser.id}`, payload);
      onShowToast(`Data user "${formData.name}" berhasil diperbarui.`, 'success');
      setIsEditModalOpen(false);
      fetchUsers();
    } catch (err) {
      onShowToast(err.message || 'Gagal memperbarui data user.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Delete User
  const handleSubmitDelete = async () => {
    if (!selectedUser) return;
    try {
      setSubmitting(true);
      await api.delete(`/auth/users/${selectedUser.id}`);
      onShowToast(`User "${selectedUser.name}" berhasil dihapus.`, 'success');
      setIsDeleteModalOpen(false);
      fetchUsers();
    } catch (err) {
      onShowToast(err.message || 'Gagal menghapus user.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle permission checkbox in form
  const handleTogglePermission = (permId) => {
    setFormData((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [permId]: !prev.permissions?.[permId],
      },
    }));
  };

  // Filter users
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'active'
        ? Boolean(u.is_active)
        : !u.is_active;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-brand-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-[#0A3981] tracking-tight">
              Manajemen Staf & User Kasir
            </h2>
            <span className="text-xs font-bold bg-[#E8F1FD] text-[#0A3981] px-2.5 py-0.5 rounded-full">
              {users.length} Akun Terdaftar
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Atur status aktif/nonaktif, hak akses (permissions), dan PIN kasir untuk login aplikasi mobile.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={fetchUsers}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="Muat ulang data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleOpenAdd}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0A3981] hover:bg-[#1565C0] text-white rounded-xl text-xs font-bold transition shadow-brand-sm"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tambah Staf / Kasir Baru</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-brand-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama atau email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0A3981] focus:border-transparent text-slate-800 placeholder-slate-400"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {/* Status Filter */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-lg transition ${
                statusFilter === 'all'
                  ? 'bg-white text-[#0A3981] shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1 rounded-lg transition flex items-center gap-1 ${
                statusFilter === 'active'
                  ? 'bg-white text-emerald-700 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Aktif
            </button>
            <button
              onClick={() => setStatusFilter('inactive')}
              className={`px-3 py-1 rounded-lg transition flex items-center gap-1 ${
                statusFilter === 'inactive'
                  ? 'bg-white text-rose-700 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              Nonaktif
            </button>
          </div>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
          >
            <option value="all">Semua Role</option>
            <option value="owner">Owner (Pemilik)</option>
            <option value="admin">Administrator</option>
            <option value="cashier">Kasir</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-brand-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-6">Nama & Akun</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">PIN Kasir</th>
                <th className="py-3.5 px-4">Hak Akses (Permissions)</th>
                <th className="py-3.5 px-4 text-center">Status Aktif</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#0A3981]" />
                    <p className="text-xs font-medium">Memuat data staf...</p>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-600">Tidak ada user ditemukan</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Coba ubah kata kunci pencarian atau filter status Anda.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isOwner = u.role === 'owner';
                  const isAdmin = u.role === 'admin';
                  const isSelf = u.id === currentUser?.id;
                  const isActive = Boolean(u.is_active);

                  return (
                    <tr key={u.id} className="hover:bg-slate-50/60 transition">
                      {/* Name & Avatar */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm ${
                              isOwner
                                ? 'bg-[#0A3981] text-white'
                                : isAdmin
                                ? 'bg-[#1565C0] text-white'
                                : 'bg-[#E8F1FD] text-[#0A3981]'
                            }`}
                          >
                            {u.name?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-slate-800 text-sm leading-tight">
                                {u.name}
                              </p>
                              {isSelf && (
                                <span className="text-[10px] bg-blue-100 text-[#0A3981] font-bold px-1.5 py-0.2 rounded">
                                  Anda
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                              <Mail className="w-3 h-3 text-slate-400" />
                              <span>{u.email}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                            isOwner
                              ? 'bg-purple-100 text-purple-800 border border-purple-200'
                              : isAdmin
                              ? 'bg-blue-100 text-blue-800 border border-blue-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          <Shield className="w-3 h-3" />
                          {isOwner ? 'Owner' : isAdmin ? 'Admin' : 'Kasir'}
                        </span>
                      </td>

                      {/* PIN Code */}
                      <td className="py-4 px-4">
                        {u.pin_code ? (
                          <span className="font-mono text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-md font-semibold tracking-wider">
                            {u.pin_code}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs italic">Tanpa PIN</span>
                        )}
                      </td>

                      {/* Permissions */}
                      <td className="py-4 px-4 max-w-xs">
                        {isOwner ? (
                          <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                            Akses Penuh (Super Admin)
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {AVAILABLE_PERMISSIONS.map((perm) => {
                              const hasPerm = u.permissions?.[perm.id];
                              if (!hasPerm) return null;
                              return (
                                <span
                                  key={perm.id}
                                  title={perm.desc}
                                  className="text-[10px] font-medium bg-[#E8F1FD] text-[#0A3981] px-1.5 py-0.5 rounded border border-blue-200"
                                >
                                  {perm.label.split(' ')[0]}
                                </span>
                              );
                            })}
                            {!Object.values(u.permissions || {}).some(Boolean) && (
                              <span className="text-[11px] text-slate-400 italic">Standar Kasir</span>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Status Toggle Switcher (CORE REQUIREMENT) */}
                      <td className="py-4 px-4 text-center">
                        <div className="inline-flex flex-col items-center gap-1">
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleToggleStatus(u)}
                            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              isActive ? 'bg-[#16A34A]' : 'bg-slate-300'
                            } ${isSelf ? 'opacity-40 cursor-not-allowed' : ''}`}
                            title={isSelf ? 'Tidak bisa menonaktifkan akun sendiri' : 'Klik untuk ubah status aktif/nonaktif'}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                                isActive ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                          <span
                            className={`text-[10px] font-bold ${
                              isActive ? 'text-emerald-600' : 'text-slate-400'
                            }`}
                          >
                            {isActive ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEdit(u)}
                            className="p-1.5 text-slate-500 hover:text-[#0A3981] hover:bg-[#E8F1FD] rounded-lg transition"
                            title="Edit Data User & PIN"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {!isOwner && !isSelf && (
                            <button
                              onClick={() => handleOpenDelete(u)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                              title="Hapus User"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Tambah Staf Baru */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Tambah Kasir / Staf Baru"
        subtitle="Akun ini dapat digunakan untuk login di aplikasi KasirMobile"
      >
        <form onSubmit={handleSubmitAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Lengkap Kasir / Staf <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Budi Santoso"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Login <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="budi@tokoberkah.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password <span className="text-rose-500">*</span>
              </label>
              <input
                type="password"
                required
                placeholder="Minimal 6 karakter"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Role Jabatan</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              >
                <option value="cashier">Kasir (Cashier)</option>
                <option value="admin">Administrator Toko</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                PIN Kasir (6 Angka)
              </label>
              <input
                type="text"
                maxLength="6"
                placeholder="Contoh: 123456"
                value={formData.pin_code}
                onChange={(e) => setFormData({ ...formData, pin_code: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              />
            </div>
          </div>

          {/* Permissions Checklist */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Hak Akses Kasir (Permissions):
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
              {AVAILABLE_PERMISSIONS.map((perm) => {
                const checked = Boolean(formData.permissions?.[perm.id]);
                return (
                  <label
                    key={perm.id}
                    className="flex items-start gap-2 cursor-pointer text-xs p-1.5 rounded-lg hover:bg-white transition"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleTogglePermission(perm.id)}
                      className="mt-0.5 rounded text-[#0A3981] focus:ring-[#0A3981]"
                    />
                    <div>
                      <p className="font-semibold text-slate-800 leading-tight">{perm.label}</p>
                      <p className="text-[10px] text-slate-500 leading-tight">{perm.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold text-white bg-[#0A3981] hover:bg-[#1565C0] rounded-xl transition shadow-brand-sm disabled:opacity-50"
            >
              {submitting ? 'Menyimpan...' : 'Simpan User Baru'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Edit Staf */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Staf / Kasir"
        subtitle={`Memperbarui data akun untuk ${selectedUser?.name}`}
      >
        <form onSubmit={handleSubmitEdit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password Baru (Opsional)
              </label>
              <input
                type="password"
                placeholder="Kosongkan jika tidak diubah"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Role Jabatan</label>
              <select
                disabled={selectedUser?.role === 'owner'}
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981] disabled:bg-slate-100"
              >
                {selectedUser?.role === 'owner' && <option value="owner">Owner (Pemilik Toko)</option>}
                <option value="cashier">Kasir (Cashier)</option>
                <option value="admin">Administrator Toko</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                PIN Kasir (6 Angka)
              </label>
              <input
                type="text"
                maxLength="6"
                placeholder="Contoh: 123456"
                value={formData.pin_code}
                onChange={(e) => setFormData({ ...formData, pin_code: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              />
            </div>
          </div>

          {selectedUser?.role !== 'owner' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Hak Akses Kasir (Permissions):
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                {AVAILABLE_PERMISSIONS.map((perm) => {
                  const checked = Boolean(formData.permissions?.[perm.id]);
                  return (
                    <label
                      key={perm.id}
                      className="flex items-start gap-2 cursor-pointer text-xs p-1.5 rounded-lg hover:bg-white transition"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleTogglePermission(perm.id)}
                        className="mt-0.5 rounded text-[#0A3981] focus:ring-[#0A3981]"
                      />
                      <div>
                        <p className="font-semibold text-slate-800 leading-tight">{perm.label}</p>
                        <p className="text-[10px] text-slate-500 leading-tight">{perm.desc}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold text-white bg-[#0A3981] hover:bg-[#1565C0] rounded-xl transition shadow-brand-sm disabled:opacity-50"
            >
              {submitting ? 'Memperbarui...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Hapus User */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Hapus Akun Kasir / Staf"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold">Peringatan Penghapusan Akun</p>
              <p className="mt-0.5 text-rose-700">
                Apakah Anda yakin ingin menghapus user <strong>{selectedUser?.name}</strong>? Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitDelete}
              className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition disabled:opacity-50"
            >
              {submitting ? 'Menghapus...' : 'Ya, Hapus User'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
