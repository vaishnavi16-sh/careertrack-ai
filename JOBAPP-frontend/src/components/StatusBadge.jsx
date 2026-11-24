export default function StatusBadge({ status }) {
  const styles = {
    Applied: 'bg-blue-50 text-blue-700 border-blue-200',
    Screening: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    Interview: 'bg-purple-50 text-purple-700 border-purple-200',
    Offer: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Accepted: 'bg-green-50 text-green-700 border-green-200',
    Rejected: 'bg-red-50 text-red-700 border-red-200',
  };

  const dotColors = {
    Applied: 'bg-blue-500',
    Screening: 'bg-yellow-500',
    Interview: 'bg-purple-500',
    Offer: 'bg-indigo-500',
    Accepted: 'bg-green-500',
    Rejected: 'bg-red-500',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${
        styles[status] || 'bg-gray-50 text-gray-700 border-gray-200'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          dotColors[status] || 'bg-gray-400'
        }`}
      />
      {status}
    </span>
  );
}
