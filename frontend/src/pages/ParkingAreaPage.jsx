import { useEffect, useMemo, useState } from 'react';
import api from '../utils/api';
import Modal from '../components/Modal';
import Toast from '../components/Toast';

const ParkingAreaPage = () => {
  const [areas, setAreas] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(6);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedArea, setSelectedArea] = useState(null);
  const [formData, setFormData] = useState({ name: '', location: '', totalSlots: '', description: '' });
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const fetchAreas = async () => {
    try {
      const { data } = await api.get('/parking-areas');
      setAreas(data);
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Gagal memuat area parkir', type: 'error' });
    }
  };

  useEffect(() => {
    fetchAreas();
  }, []);

  const filteredAreas = useMemo(() => {
    return areas.filter((area) => {
      const query = search.toLowerCase();
      return (
        area.name.toLowerCase().includes(query) ||
        area.location.toLowerCase().includes(query) ||
        area.description?.toLowerCase().includes(query)
      );
    });
  }, [areas, search]);

  const pageCount = Math.max(1, Math.ceil(filteredAreas.length / pageSize));
  const pageItems = filteredAreas.slice((page - 1) * pageSize, page * pageSize);

  const openModal = (area = null) => {
    if (area) {
      setSelectedArea(area);
      setFormData({
        name: area.name,
        location: area.location,
        totalSlots: area.totalSlots,
        description: area.description || '',
      });
      setIsEditing(true);
    } else {
      setSelectedArea(null);
      setFormData({ name: '', location: '', totalSlots: '', description: '' });
      setIsEditing(false);
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedArea(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing && selectedArea) {
        await api.put(`/parking-areas/${selectedArea._id}`, formData);
        setToast({ message: 'Area parkir berhasil diperbarui', type: 'success' });
      } else {
        await api.post('/parking-areas', {
          ...formData,
          totalSlots: Number(formData.totalSlots),
        });
        setToast({ message: 'Area parkir berhasil ditambahkan', type: 'success' });
      }
      await fetchAreas();
      closeModal();
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Terjadi kesalahan', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Hapus area parkir ini?');
    if (!confirmed) return;

    try {
      await api.delete(`/parking-areas/${id}`);
      setToast({ message: 'Area parkir berhasil dihapus', type: 'success' });
      await fetchAreas();
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Gagal menghapus area parkir', type: 'error' });
    }
  };

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Parking Area</h2>
          <p>Kelola area parkir dan informasi slot yang tersedia.</p>
        </div>
      </div>

      <div className="page-actions">
        <div className="page-actions-left">
          <button className="btn-primary" onClick={() => openModal()}>Tambah Area</button>
        </div>
        <div className="page-actions-right">
          <input type="text" placeholder="Cari area atau lokasi..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Nama Area</th>
              <th>Lokasi</th>
              <th>Jumlah Slot</th>
              <th>Deskripsi</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((area) => (
              <tr key={area._id}>
                <td>{area.name}</td>
                <td>{area.location}</td>
                <td>{area.totalSlots}</td>
                <td>{area.description || '-'}</td>
                <td className="actions">
                  <button className="btn-secondary" onClick={() => openModal(area)}>Edit</button>
                  <button className="btn-danger" onClick={() => handleDelete(area._id)}>Hapus</button>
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

      <Modal title={isEditing ? 'Edit Area Parkir' : 'Tambah Area Parkir'} open={modalOpen} onClose={closeModal}>
        <form className="modal-form" onSubmit={handleSubmit}>
          <label>
            Nama Area
            <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          </label>
          <label>
            Lokasi
            <input type="text" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} required />
          </label>
          <label>
            Jumlah Slot
            <input type="number" value={formData.totalSlots} onChange={(e) => setFormData({ ...formData, totalSlots: e.target.value })} required />
          </label>
          <label>
            Deskripsi
            <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={4} />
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

export default ParkingAreaPage;
