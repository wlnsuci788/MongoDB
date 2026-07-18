const StatisticCard = ({ title, value }) => {
  return (
    <div className="stat-card dashboard-card">
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
};

export default StatisticCard;
