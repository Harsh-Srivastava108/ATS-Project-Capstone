export default function StatsCards({ stats }) {
  return (
    <div className="stats-grid">
      <div>Total: {stats.total}</div>
      <div>Pending: {stats.pending}</div>
      <div>Shortlisted: {stats.shortlisted}</div>
      <div>Rejected: {stats.rejected}</div>
    </div>
  );
}