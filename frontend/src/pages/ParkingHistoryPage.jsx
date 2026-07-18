import { useEffect, useMemo, useState } from 'react';
import api from '../utils/api';
import Toast from '../components/Toast';

const ParkingHistoryPage = () => {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(8);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const fetchLogs = async () => {
    try {
      const { data } = await api.get('/parking-logs');
      setLogs(data);
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Gagal memuat riwayat parkir', type: 'error' });
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const query = search.toLowerCase();
      const reservation = log.reservationId || {};
      const userName = reservation.userId?.name || '';
      const vehicle = reservation.vehicleNumber || '';
      const area = reservation.slotId?.areaId?.name || '';
      const slot = reservation.slotId?.slotNumber || '';
      const status = reservation.status || '';
      return (
        userName.toLowerCase().includes(query) ||
        vehicle.toLowerCase().includes(query) ||
        area.toLowerCase().includes(query) ||
        slot.toLowerCase().includes(query) ||
        status.toLowerCase().includes(query)
      );
    }).filter((log) => {
      if (!statusFilter) return true;
      return log.reservationId?.status === statusFilter;
    });
  }, [logs, search, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const pageItems = filteredLogs.slice((page - 1) * pageSize, page * pageSize);

  const exportCsv = () => {
    const header = 'User,Kendaraan,Area,Slot,Check In,Check Out,Durasi,Total Biaya\n';
    const rows = logs.map((log) => {
      const res = log.reservationId || {};
      const user = res.userId?.name || '-';
      const vehicle = res.vehicleNumber || '-';
      const area = res.slotId?.areaId?.name || '-';
      const slot = res.slotId?.slotNumber || '-';
      const checkIn = res.checkIn ? new Date(res.checkIn).toLocaleString() : '-';
      const checkOut = res.checkOut ? new Date(res.checkOut).toLocaleString() : '-';
      const durasi = log.duration ? `${log.duration} jam` : '-';
      const fee = log.totalFee ? `Rp ${log.totalFee.toLocaleString()}` : '-';
      return `${user},${vehicle},${area},${slot},${checkIn},${checkOut},${durasi},${fee}`;
    });
    const blob = new Blob([header + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'parking_history.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPdf = () => {
    window.print();
  };

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Parking History</h2>
          <p>Riwayat parkir lengkap dengan durasi dan biaya.</p>
        </div>
      </div>

      <div className="page-actions">
        <div className="page-actions-left">
          <button className="btn-secondary" onClick={exportCsv}>Export Excel</button>
          <button className="btn-secondary" onClick={exportPdf}>Export PDF</button>
        </div>
        <div className="page-actions-right grid-filters">
          <input type="text" placeholder="Cari user, kendaraan, area, slot..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Semua Status</option>
            <option value="Booked">Booked</option>
            <option value="Active">Checked In</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Kendaraan</th>
              <th>Area</th>
              <th>Slot</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Durasi</th>
              <th>Total Biaya</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((log) => {
              const res = log.reservationId || {};
              return (
                <tr key={log._id}>
                  <td>{res.userId?.name || '-'}</td>
                  <td>{res.vehicleNumber || '-'}</td>
                  <td>{res.slotId?.areaId?.name || '-'}</td>
                  <td>{res.slotId?.slotNumber || '-'}</td>
                  <td>{res.checkIn ? new Date(res.checkIn).toLocaleString() : '-'}</td>
                  <td>{res.checkOut ? new Date(res.checkOut).toLocaleString() : '-'}</td>
                  <td>{log.duration ? `${log.duration} jam` : '-'}</td>
                  <td>{log.totalFee ? `Rp ${log.totalFee.toLocaleString()}` : '-'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage((prev) => Math.max(prev - 1, 1))}>Prev</button>
        <span>{page} / {pageCount}</span>
        <button disabled={page === pageCount} onClick={() => setPage((prev) => Math.min(prev + 1, pageCount))}>Next</button>
      </div>

      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />
    </div>
  );
};

export default ParkingHistoryPage;
