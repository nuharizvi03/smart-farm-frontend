import { Bar } from 'react-chartjs-2';
import './chartSetup';

const formatCurrency = (value) =>
  `Rs. ${Number(value || 0).toLocaleString('en-LK')}`;

const CropPerformanceChart = ({ data = [], loading = false }) => {
  const chartData = {
    labels: data.map((item) => item.crop_name),
    datasets: [
      {
        label: 'Profit',
        data: data.map((item) => Number(item.profit || 0)),
        backgroundColor: data.map((item) =>
          Number(item.profit) >= 0 ? '#168348' : '#D66A6A'
        ),
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context) => `Profit: ${formatCurrency(context.raw)}`,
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
          Crop Performance
        </h2>
        <p className="mt-1 text-sm text-[#82958a]">
          Crop-wise profitability and production comparison
        </p>
      </div>

      {loading ? (
        <p className="py-16 text-center text-sm text-[#82958a]">
          Loading crop performance...
        </p>
      ) : data.length === 0 ? (
        <p className="py-16 text-center text-sm text-[#82958a]">
          No crop performance records available yet.
        </p>
      ) : (
        <>
          <div className="h-72">
            <Bar data={chartData} options={options} />
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#e5eee8] text-xs text-[#82958a]">
                  <th className="px-3 py-3 font-semibold">Crop</th>
                  <th className="px-3 py-3 font-semibold">Season</th>
                  <th className="px-3 py-3 text-right font-semibold">
                    Yield
                  </th>
                  <th className="px-3 py-3 text-right font-semibold">
                    Revenue
                  </th>
                  <th className="px-3 py-3 text-right font-semibold">
                    Expenses
                  </th>
                  <th className="px-3 py-3 text-right font-semibold">
                    Margin
                  </th>
                </tr>
              </thead>

              <tbody>
                {data.map((crop) => (
                  <tr
                    key={crop.crop_id}
                    className="border-b border-[#f0f4f1] last:border-0"
                  >
                    <td className="px-3 py-3 font-semibold text-[#174b31]">
                      {crop.crop_name}
                    </td>

                    <td className="px-3 py-3 text-[#687b70]">
                      {crop.season || '-'}
                    </td>

                    <td className="px-3 py-3 text-right text-[#687b70]">
                      {Number(crop.total_yield || 0).toLocaleString('en-LK')}
                    </td>

                    <td className="px-3 py-3 text-right text-[#687b70]">
                      {formatCurrency(crop.total_revenue)}
                    </td>

                    <td className="px-3 py-3 text-right text-[#687b70]">
                      {formatCurrency(crop.total_expenses)}
                    </td>

                    <td className="px-3 py-3 text-right font-semibold text-[#174b31]">
                      {Number(crop.profit_margin || 0).toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-xs text-[#91a198]">
            Yield values are displayed in the units recorded in the harvest
            data. Crop-wise expenses currently include crop-specific expenses
            and recorded post-harvest losses.
          </p>
        </>
      )}
    </div>
  );
};

export default CropPerformanceChart;