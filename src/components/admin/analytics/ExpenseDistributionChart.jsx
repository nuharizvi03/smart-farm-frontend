import { Doughnut } from 'react-chartjs-2';
import './chartSetup';

const ExpenseDistributionChart = ({ data = [], loading = false }) => {
  const chartData = {
    labels: data.map((item) => item.category),
    datasets: [
      {
        data: data.map((item) => Number(item.amount || 0)),
        backgroundColor: [
          '#168348',
          '#E5A33D',
          '#4387B8',
          '#9B79C7',
          '#D66A6A',
          '#65AFA2',
          '#89969D',
        ],
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 7,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: {
        position: 'bottom',
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const amount = Number(context.raw || 0);
            const percentage = data[context.dataIndex]?.percentage ?? 0;

            return `${context.label}: Rs. ${amount.toLocaleString('en-LK')} (${percentage}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="rounded-2xl border border-[#e5eee8] bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-base font-bold text-[#174b31]">
          Expense Distribution
        </h2>
        <p className="mt-1 text-sm text-[#82958a]">
          Breakdown of expenses by category
        </p>
      </div>

      {loading ? (
        <p className="py-16 text-center text-sm text-[#82958a]">
          Loading chart...
        </p>
      ) : data.length === 0 ? (
        <p className="py-16 text-center text-sm text-[#82958a]">
          No expense records available yet.
        </p>
      ) : (
        <div className="h-72">
          <Doughnut data={chartData} options={options} />
        </div>
      )}
    </div>
  );
};

export default ExpenseDistributionChart;