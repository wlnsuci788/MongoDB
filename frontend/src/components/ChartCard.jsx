import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const dailyData = [
  { day: 'Sen', kendaraan: 30 },
  { day: 'Sel', kendaraan: 45 },
  { day: 'Rab', kendaraan: 38 },
  { day: 'Kam', kendaraan: 52 },
  { day: 'Jum', kendaraan: 61 },
  { day: 'Sab', kendaraan: 56 },
  { day: 'Min', kendaraan: 48 },
];

const monthlyData = [
  { month: 'Jan', pendapatan: 1200000 },
  { month: 'Feb', pendapatan: 1450000 },
  { month: 'Mar', pendapatan: 1600000 },
  { month: 'Apr', pendapatan: 1750000 },
  { month: 'Mei', pendapatan: 1900000 },
  { month: 'Jun', pendapatan: 2050000 },
];

const slotData = [
  { name: 'Terisi', value: 234 },
  { name: 'Kosong', value: 86 },
];

const COLORS = ['#5A8DEE', '#2ED8B6'];

const ChartCard = ({ title }) => {
  const renderChart = () => {
    if (title.includes('Kendaraan')) {
      return (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={dailyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2f3e59" />
            <XAxis dataKey="day" stroke="#9bb0d3" />
            <YAxis stroke="#9bb0d3" />
            <Tooltip formatter={(value) => `${value} kendaraan`} />
            <Line type="monotone" dataKey="kendaraan" stroke="#5A8DEE" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      );
    }

    if (title.includes('Pendapatan')) {
      return (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2f3e59" />
            <XAxis dataKey="month" stroke="#9bb0d3" />
            <YAxis stroke="#9bb0d3" tickFormatter={(value) => `Rp ${value / 1000000}jt`} />
            <Tooltip formatter={(value) => `Rp ${value.toLocaleString()}`} />
            <Line type="monotone" dataKey="pendapatan" stroke="#2ED8B6" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      );
    }

    return (
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={slotData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={80}
            innerRadius={45}
            paddingAngle={4}
          >
            {slotData.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Legend verticalAlign="bottom" wrapperStyle={{ color: '#9bb0d3', fontSize: '12px' }} />
          <Tooltip formatter={(value) => `${value} slot`} />
        </PieChart>
      </ResponsiveContainer>
    );
  };

  return (
    <div className="chart-card dashboard-card">
      <div className="card-header">
        <h3>{title}</h3>
      </div>
      {renderChart()}
    </div>
  );
};

export default ChartCard;
