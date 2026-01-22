import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { format } from 'date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function TemperatureTrendChart({ weatherHistory, locationName }) {
  if (!weatherHistory || weatherHistory.length === 0) {
    return (
      <div className="card">
        <h3 className="card-title">Temperature Trend - {locationName}</h3>
        <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>
          No historical data available
        </p>
      </div>
    );
  }

  // Reverse to show oldest to newest
  const sortedData = [...weatherHistory].reverse();

  const data = {
    labels: sortedData.map(w => format(new Date(w.timestamp), 'MMM d, HH:mm')),
    datasets: [
      {
        label: `Temperature (°${sortedData[0]?.temperature_unit || 'C'})`,
        data: sortedData.map(w => w.temperature),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 3,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        labels: {
          color: '#f1f5f9',
        },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(30, 41, 59, 0.95)',
        titleColor: '#f1f5f9',
        bodyColor: '#cbd5e1',
        borderColor: '#475569',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#94a3b8',
          maxRotation: 45,
          minRotation: 45,
        },
        grid: {
          color: 'rgba(71, 85, 105, 0.3)',
        },
      },
      y: {
        ticks: {
          color: '#94a3b8',
        },
        grid: {
          color: 'rgba(71, 85, 105, 0.3)',
        },
      },
    },
  };

  return (
    <div className="card">
      <h3 className="card-title">Temperature Trend - {locationName}</h3>
      <div style={{ height: '300px' }}>
        <Line data={data} options={options} />
      </div>
    </div>
  );
}
