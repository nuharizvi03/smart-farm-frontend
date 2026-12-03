import { Bar } from 'react-chartjs-2';
import './chartSetup';

const formatCurrency = (value) =>
  `Rs. ${Number(value || 0).toLocaleString('en-LK')}`;

const RevenueExpensesChart = ({ data = [], loading = false }) => {
  const chartData = {
    labels: data.map((item) => item.crop_name),
    datasets: [
      {
        label: 'Revenue',
        data: data.map((item) => Number(item.total_revenue || 0)),
        backgroundColor: '#168348',
        borderRadius: 6,
      },
      {
        label: 'Expenses',
        data: data.map((item) => Number(item.total_expenses || 0)),
        backgroundColor: '#E5A33D',
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.dataset.label}: ${formatCurrency(context.raw)}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => `Rs. ${Number(value).toLocaleString('en-LK')}`,
        },
      },
    },
  };

  return (
    <div className="rounded-2xl border border-[#e5eee8] bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-base font-bold text-[#174b31]">
          Revenue vs Expenses
        </h2>
        <p className="mt-1 text-sm text-[#82958a]">
          Financial comparison across crops
        </p>
      </div>

      {loading ? (
        <p className="py-16 text-center text-sm text-[#82958a]">
          Loading chart...
        </p>
      ) : data.length === 0 ? (
        <p className="py-16 text-center text-sm text-[#82958a]">
          No crop financial data available yet.
        </p>
      ) : (
        <div className="h-72">
          <Bar data={chartData} options={options} />
        </div>
      )}
    </div>
  );
};

export default RevenueExpensesChart;