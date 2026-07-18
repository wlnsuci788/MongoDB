import StatisticCard from '../components/StatisticCard';
import ChartCard from '../components/ChartCard';

const DashboardPage = () => {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Smart Parking Dashboard</h2>
          <p>Ringkasan area parkir, slot, reservasi, dan pendapatan harian.</p>
        </div>
      </div>

      <div className="grid-4">
        <StatisticCard title="Total Pengguna" value="128" />
        <StatisticCard title="Total Area Parkir" value="12" />
        <StatisticCard title="Total Slot" value="320" />
        <StatisticCard title="Slot Tersedia" value="86" />
      </div>

      <div className="grid-3">
        <StatisticCard title="Slot Terisi" value="234" />
        <StatisticCard title="Reservasi Hari Ini" value="47" />
        <StatisticCard title="Pendapatan Hari Ini" value="Rp 1.840.000" />
      </div>

      <div className="charts-grid">
        <ChartCard title="Kendaraan per Hari" />
        <ChartCard title="Pendapatan per Bulan" />
        <ChartCard title="Persentase Slot" />
      </div>
    </div>
  );
};

export default DashboardPage;
