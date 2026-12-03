import { Line } from 'react-chartjs-2';
import './chartSetup';

const ProfitTrendChart = ({ data = [], loading = false }) => {
  const chartData = {
    labels: data.map((item) => item.label),
    datasets: [
      {
        label: 'Revenue',
        data: data.map((item) => Number(item.revenue || 0)),
        borderColor: '#168348',
        backgroundColor: '#168348',
        tension: 0.35,
      },
      {
        label: 'Expenses',
        data: data.map((item) => Number(item.total_expenses || 0)),
        borderColor: '#E5A33D',
        backgroundColor: '#E5A33D',
        tension: 0.35,
      },
      {
        label: 'Profit',
        data: data.map((item) => Number(item.profit || 0)),
        borderColor: '#4387B8',
        backgroundColor: '#4387B8',
        tension: 0.35,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'bottom',
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.dataset.label}: Rs. ${Number(context.raw || 0).toLocaleString('en-LK')}`,
        },
      },
    },
    scales: {
      y: {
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
          Monthly Profit Trend
        </h2>
        <p className="mt-1 text-sm text-[#82958a]">
          Monthly revenue, expenses and profit
        </p>
      </div>

      {loading ? (
        <p className="py-16 text-center text-sm text-[#82958a]">
          Loading chart...
        </p>
      ) : data.length === 0 ? (
        <p className="py-16 text-center text-sm text-[#82958a]">
          No monthly financial data available yet.
        </p>
      ) : (
        <div className="h-72">
          <Line data={chartData} options={options} />
        </div>
      )}
    </div>
  );
};

export default ProfitTrendChart;