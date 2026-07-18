import { useEffect, useMemo, useState } from 'react';
import api from '../utils/api';
import Modal from '../components/Modal';
import Toast from '../components/Toast';

const statuses = ['Booked', 'Active', 'Completed', 'Cancelled'];

const ReservationPage = () => {
  const [reservations, setReservations] = useState([]);
  const [users, setUsers] = useState([]);
  const [slots, setSlots] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(6);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [formData, setFormData] = useState({ userId: '', slotId: '', vehicleNumber: '', bookingDate: '', checkIn: '', checkOut: '', status: 'Booked' });
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Gagal memuat user', type: 'error' });
    }
  };

  const fetchSlots = async () => {
    try {
      const { data } = await api.get('/parking-slots');
      setSlots(data);
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Gagal memuat slot', type: 'error' });
    }
  };

  const fetchReservations = async () => {
    try {
      const { data } = await api.get('/reservations');
      setReservations(data);
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Gagal memuat reservasi', type: 'error' });
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchSlots();
    fetchReservations();
  }, []);

  const filteredReservations = useMemo(() => {
    return reservations.filter((reservation) => {
      const query = search.toLowerCase();
      const userName = reservation.userId?.name || '';
      const slotNumber = reservation.slotId?.slotNumber || '';
      return (
        userName.toLowerCase().includes(query) ||
        slotNumber.toLowerCase().includes(query) ||
        reservation.vehicleNumber.toLowerCase().includes(query) ||
        reservation.status.toLowerCase().includes(query)
      );
    }).filter((reservation) => (statusFilter ? reservation.status === statusFilter : true));
  }, [reservations, search, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredReservations.length / pageSize));
  const pageItems = filteredReservations.slice((page - 1) * pageSize, page * pageSize);

  const openModal = (reservation = null) => {
    if (reservation) {
      setSelectedReservation(reservation);
      setFormData({
        userId: reservation.userId?._id || '',
        slotId: reservation.slotId?._id || '',
        vehicleNumber: reservation.vehicleNumber,
        bookingDate: reservation.bookingDate ? reservation.bookingDate.split('T')[0] : '',
        checkIn: reservation.checkIn ? reservation.checkIn.split('T')[0] : '',
        checkOut: reservation.checkOut ? reservation.checkOut.split('T')[0] : '',
        status: reservation.status,
      });
      setIsEditing(true);
    } else {
      setSelectedReservation(null);
      setFormData({ userId: '', slotId: '', vehicleNumber: '', bookingDate: '', checkIn: '', checkOut: '', status: 'Booked' });
      setIsEditing(false);
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedReservation(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        bookingDate: formData.bookingDate || undefined,
        checkIn: formData.checkIn || undefined,
        checkOut: formData.checkOut || undefined,
      };
      if (isEditing && selectedReservation) {
        await api.put(`/reservations/${selectedReservation._id}`, payload);
        setToast({ message: 'Reservasi berhasil diperbarui', type: 'success' });
      } else {
        await api.post('/reservations', payload);
        setToast({ message: 'Reservasi berhasil dibuat', type: 'success' });
      }
      await fetchReservations();
      closeModal();
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Terjadi kesalahan', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Hapus reservasi ini?');
    if (!confirmed) return;

    try {
      await api.delete(`/reservations/${id}`);
      setToast({ message: 'Reservasi berhasil dihapus', type: 'success' });
      await fetchReservations();
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Gagal menghapus reservasi', type: 'error' });
    }
  };

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Reservation</h2>
          <p>Kelola reservasi pengguna dan status parkir.</p>
        </div>
      </div>

      <div className="page-actions">
        <div className="page-actions-left">
          <button className="btn-primary" onClick={() => openModal()}>Tambah Reservasi</button>
        </div>
        <div className="page-actions-right grid-filters">
          <input type="text" placeholder="Cari nama user, slot, nomor kendaraan..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Semua Status</option>
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Area/Slot</th>
              <th>Kendaraan</th>
              <th>Booking</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((reservation) => (
              <tr key={reservation._id}>
                <td>{reservation.userId?.name || '-'}</td>
                <td>{reservation.slotId?.slotNumber || '-'} / {reservation.slotId?.areaId?.name || '-'}</td>
                <td>{reservation.vehicleNumber}</td>
                <td>{reservation.bookingDate ? new Date(reservation.bookingDate).toLocaleDateString() : '-'}</td>
                <td>{reservation.status}</td>
                <td className="actions">
                  <button className="btn-secondary" onClick={() => openModal(reservation)}>Edit</button>
                  <button className="btn-danger" onClick={() => handleDelete(reservation._id)}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage((prev) => Math.max(prev - 1, 1))}>Prev</button>
        <span>{page} / {pageCount}</span>
        <button disabled={page === pageCount} onClick={() => setPage((prev) => Math.min(prev + 1, pageCount))}>Next</button>
      </div>

      <Modal title={isEditing ? 'Edit Reservasi' : 'Tambah Reservasi'} open={modalOpen} onClose={closeModal}>
        <form className="modal-form" onSubmit={handleSubmit}>
          <label>
            Nama User
            <select value={formData.userId} onChange={(e) => setFormData({ ...formData, userId: e.target.value })} required>
              <option value="">Pilih user</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>{user.name} ({user.email})</option>
              ))}
            </select>
          </label>
          <label>
            Slot
            <select value={formData.slotId} onChange={(e) => setFormData({ ...formData, slotId: e.target.value })} required>
              <option value="">Pilih slot</option>
              {slots.map((slot) => (
                <option key={slot._id} value={slot._id}>{slot.slotNumber} - {slot.areaId?.name || '-'}</option>
              ))}
            </select>
          </label>
          <label>
            Nomor Kendaraan
            <input type="text" value={formData.vehicleNumber} onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })} required />
          </label>
          <label>
            Tanggal Booking
            <input type="date" value={formData.bookingDate} onChange={(e) => setFormData({ ...formData, bookingDate: e.target.value })} required />
          </label>
          <label>
            Jam Masuk
            <input type="datetime-local" value={formData.checkIn} onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })} />
          </label>
          <label>
            Jam Keluar
            <input type="datetime-local" value={formData.checkOut} onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })} />
          </label>
          <label>
            Status
            <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
              {statuses.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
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

export default ReservationPage;
