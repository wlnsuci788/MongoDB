import { useEffect, useMemo, useState } from 'react';
import api from '../utils/api';
import Modal from '../components/Modal';
import Toast from '../components/Toast';

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(6);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '', role: 'user' });
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Gagal memuat pengguna', type: 'error' });
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const query = search.toLowerCase();
      return (
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.phone?.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query)
      );
    });
  }, [users, search]);

  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const pageItems = filteredUsers.slice((page - 1) * pageSize, page * pageSize);

  const openModal = (user = null) => {
    if (user) {
      setSelectedUser(user);
      setFormData({ name: user.name, email: user.email, password: '', phone: user.phone || '', role: user.role });
      setIsEditing(true);
    } else {
      setSelectedUser(null);
      setFormData({ name: '', email: '', password: '', phone: '', role: 'user' });
      setIsEditing(false);
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedUser(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing && selectedUser) {
        await api.put(`/users/${selectedUser._id}`, formData);
        setToast({ message: 'Pengguna berhasil diperbarui', type: 'success' });
      } else {
        await api.post('/users', formData);
        setToast({ message: 'Pengguna berhasil ditambahkan', type: 'success' });
      }
      await fetchUsers();
      closeModal();
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Terjadi kesalahan', type: 'error' });
    }
  };

  const handleDelete = async (userId) => {
    const confirmed = window.confirm('Hapus pengguna ini?');
    if (!confirmed) return;

    try {
      await api.delete(`/users/${userId}`);
      setToast({ message: 'Pengguna berhasil dihapus', type: 'success' });
      await fetchUsers();
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Gagal menghapus pengguna', type: 'error' });
    }
  };

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Users</h2>
          <p>Kelola user aplikasi Smart Parking.</p>
        </div>
      </div>

      <div className="page-actions">
        <div className="page-actions-left">
          <button className="btn-primary" onClick={() => openModal()}>Tambah User</button>
        </div>
        <div className="page-actions-right">
          <input
            type="text"
            placeholder="Cari nama, email, nomor HP, role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Email</th>
              <th>Nomor HP</th>
              <th>Role</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.phone || '-'}</td>
                <td>{user.role}</td>
                <td className="actions">
                  <button className="btn-secondary" onClick={() => openModal(user)}>Edit</button>
                  <button className="btn-danger" onClick={() => handleDelete(user._id)}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage((prev) => Math.max(prev - 1, 1))}>
          Prev
        </button>
        <span>{page} / {pageCount}</span>
        <button disabled={page === pageCount} onClick={() => setPage((prev) => Math.min(prev + 1, pageCount))}>
          Next
        </button>
      </div>

      <Modal title={isEditing ? 'Edit User' : 'Tambah User'} open={modalOpen} onClose={closeModal}>
        <form className="modal-form" onSubmit={handleSubmit}>
          <label>
            Nama
            <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          </label>
          <label>
            Email
            <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
          </label>
          <label>
            Password {isEditing ? '(kosongkan jika tidak diubah)' : ''}
            <input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} placeholder={isEditing ? 'Biarkan kosong jika tidak diubah' : ''} />
          </label>
          <label>
            Nomor HP
            <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
          </label>
          <label>
            Role
            <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={closeModal}>Batal</button>
            <button type="submit" className="btn-primary">Simpan</button>
          </div>
        </form>
      </Modal>

      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />
    </div>
  );
};

export default UsersPage;
