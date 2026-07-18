import { useEffect, useMemo, useState } from 'react';
import api from '../utils/api';
import Modal from '../components/Modal';
import Toast from '../components/Toast';

const statuses = ['Available', 'Reserved', 'Occupied', 'Maintenance'];

const ParkingSlotPage = () => {
  const [slots, setSlots] = useState([]);
  const [areas, setAreas] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(8);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [formData, setFormData] = useState({ slotNumber: '', areaId: '', status: 'Available' });
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const fetchSlots = async () => {
    try {
      const { data } = await api.get('/parking-slots');
      setSlots(data);
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Gagal memuat slot parkir', type: 'error' });
    }
  };

  const fetchAreas = async () => {
    try {
      const { data } = await api.get('/parking-areas');
      setAreas(data);
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Gagal memuat area', type: 'error' });
    }
  };

  useEffect(() => {
    fetchSlots();
    fetchAreas();
  }, []);

  const filteredSlots = useMemo(() => {
    return slots.filter((slot) => {
      const query = search.toLowerCase();
      const area = slot.areaId?.name || '';
      const matchSearch = slot.slotNumber.toLowerCase().includes(query) || area.toLowerCase().includes(query) || slot.status.toLowerCase().includes(query);
      const matchStatus = statusFilter ? slot.status === statusFilter : true;
      const matchArea = areaFilter ? slot.areaId?._id === areaFilter : true;
      return matchSearch && matchStatus && matchArea;
    });
  }, [slots, search, statusFilter, areaFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredSlots.length / pageSize));
  const pageItems = filteredSlots.slice((page - 1) * pageSize, page * pageSize);

  const openModal = (slot = null) => {
    if (slot) {
      setSelectedSlot(slot);
      setFormData({ slotNumber: slot.slotNumber, areaId: slot.areaId?._id || '', status: slot.status });
      setIsEditing(true);
    } else {
      setSelectedSlot(null);
      setFormData({ slotNumber: '', areaId: areas[0]?._id || '', status: 'Available' });
      setIsEditing(false);
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedSlot(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing && selectedSlot) {
        await api.put(`/parking-slots/${selectedSlot._id}`, formData);
        setToast({ message: 'Slot berhasil diperbarui', type: 'success' });
      } else {
        await api.post('/parking-slots', formData);
        setToast({ message: 'Slot berhasil ditambahkan', type: 'success' });
      }
      await fetchSlots();
      closeModal();
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Terjadi kesalahan', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Hapus slot parkir ini?');
    if (!confirmed) return;

    try {
      await api.delete(`/parking-slots/${id}`);
      setToast({ message: 'Slot berhasil dihapus', type: 'success' });
      await fetchSlots();
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Gagal menghapus slot', type: 'error' });
    }
  };

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Parking Slot</h2>
          <p>Kelola slot parkir berdasarkan area dan status.</p>
        </div>
      </div>

      <div className="page-actions">
        <div className="page-actions-left">
          <button className="btn-primary" onClick={() => openModal()}>Tambah Slot</button>
        </div>
        <div className="page-actions-right grid-filters">
          <input type="text" placeholder="Cari nomor slot atau area..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Semua Status</option>
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          <select value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)}>
            <option value="">Semua Area</option>
            {areas.map((area) => (
              <option key={area._id} value={area._id}>{area.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Nomor Slot</th>
              <th>Area</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((slot) => (
              <tr key={slot._id}>
                <td>{slot.slotNumber}</td>
                <td>{slot.areaId?.name || '-'}</td>
                <td>{slot.status}</td>
                <td className="actions">
                  <button className="btn-secondary" onClick={() => openModal(slot)}>Edit</button>
                  <button className="btn-danger" onClick={() => handleDelete(slot._id)}>Hapus</button>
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

      <Modal title={isEditing ? 'Edit Slot' : 'Tambah Slot'} open={modalOpen} onClose={closeModal}>
        <form className="modal-form" onSubmit={handleSubmit}>
          <label>
            Nomor Slot
            <input type="text" value={formData.slotNumber} onChange={(e) => setFormData({ ...formData, slotNumber: e.target.value })} required />
          </label>
          <label>
            Area
            <select value={formData.areaId} onChange={(e) => setFormData({ ...formData, areaId: e.target.value })} required>
              <option value="">Pilih Area</option>
              {areas.map((area) => (
                <option key={area._id} value={area._id}>{area.name}</option>
              ))}
            </select>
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

export default ParkingSlotPage;
