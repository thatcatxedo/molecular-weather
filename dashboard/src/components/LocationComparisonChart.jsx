import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function LocationComparisonChart({ allWeatherData }) {
  if (!allWeatherData || allWeatherData.length === 0) {
    return (
      <div className="card">
        <h3 className="card-title">Location Comparison</h3>
        <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>
          No data available
        </p>
      </div>
    );
  }

  const locationsWithData = allWeatherData.filter(item => item.weather);

  const data = {
    labels: locationsWithData.map(item => item.location.name),
    datasets: [
      {
        label: 'Temperature (°C)',
        data: locationsWithData.map(item => item.weather.temperature),
        backgroundColor: 'rgba(59, 130, 246, 0.7)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
      },
      {
        label: 'Humidity (%)',
        data: locationsWithData.map(item => item.weather.humidity || 0),
        backgroundColor: 'rgba(16, 185, 129, 0.7)',
        borderColor: 'rgb(16, 185, 129)',
        borderWidth: 1,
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
        },
        grid: {
          display: false,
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
      <h3 className="card-title">Location Comparison</h3>
      <div style={{ height: '300px' }}>
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}
