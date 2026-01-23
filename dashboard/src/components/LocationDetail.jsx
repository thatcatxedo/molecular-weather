import { useState, useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { format, subDays, startOfDay, eachDayOfInterval } from 'date-fns';
import { ArrowLeft, Thermometer, Droplets, Wind, Snowflake, CloudRain } from 'lucide-react';
import { getWeatherHistory } from '../lib/pocketbase';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function LocationDetail({ location, currentWeather, onBack, useFahrenheit = true }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const data = await getWeatherHistory(location.name, days * 24);
        setHistory(data);
      } catch (err) {
        console.error('Failed to fetch history:', err);
      }
      setLoading(false);
    };
    fetchHistory();
  }, [location.name, days]);

  // Convert Celsius to Fahrenheit
  const toF = (c) => (c * 9/5) + 32;

  // Process data for daily aggregates
  const getDailyData = () => {
    if (!history.length) return [];
    
    const dailyMap = new Map();
    
    history.forEach(record => {
      const day = format(new Date(record.timestamp), 'yyyy-MM-dd');
      if (!dailyMap.has(day)) {
        dailyMap.set(day, {
          temps: [],
          humidity: [],
          descriptions: [],
          date: day
        });
      }
      const dayData = dailyMap.get(day);
      // Store temperature in the selected unit
      dayData.temps.push(useFahrenheit ? toF(record.temperature) : record.temperature);
      if (record.humidity) dayData.humidity.push(record.humidity);
      dayData.descriptions.push(record.description || '');
    });

    return Array.from(dailyMap.values())
      .map(day => ({
        date: day.date,
        minTemp: Math.min(...day.temps),
        maxTemp: Math.max(...day.temps),
        avgTemp: day.temps.reduce((a, b) => a + b, 0) / day.temps.length,
        avgHumidity: day.humidity.length ? day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length : null,
        hasSnow: day.descriptions.some(d => d.toLowerCase().includes('snow')),
        hasRain: day.descriptions.some(d => d.toLowerCase().includes('rain') || d.toLowerCase().includes('drizzle')),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  };

  const dailyData = getDailyData();

  // Temperature chart data
  const tempUnit = useFahrenheit ? '°F' : '°C';
  const tempChartData = {
    labels: dailyData.map(d => format(new Date(d.date), 'MMM d')),
    datasets: [
      {
        label: `High (${tempUnit})`,
        data: dailyData.map(d => d.maxTemp),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        tension: 0.3,
        fill: false,
      },
      {
        label: `Low (${tempUnit})`,
        data: dailyData.map(d => d.minTemp),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.3,
        fill: false,
      },
      {
        label: `Average (${tempUnit})`,
        data: dailyData.map(d => d.avgTemp),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        tension: 0.3,
        fill: true,
      },
    ],
  };

  // Precipitation chart (snow/rain indicators)
  const precipChartData = {
    labels: dailyData.map(d => format(new Date(d.date), 'MMM d')),
    datasets: [
      {
        label: 'Snow',
        data: dailyData.map(d => d.hasSnow ? 1 : 0),
        backgroundColor: '#60a5fa',
        borderRadius: 4,
      },
      {
        label: 'Rain',
        data: dailyData.map(d => d.hasRain ? 1 : 0),
        backgroundColor: '#3b82f6',
        borderRadius: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#f1f5f9' },
      },
      tooltip: {
        backgroundColor: 'rgba(30, 41, 59, 0.95)',
        titleColor: '#f1f5f9',
        bodyColor: '#cbd5e1',
      },
    },
    scales: {
      x: {
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(71, 85, 105, 0.3)' },
      },
      y: {
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(71, 85, 105, 0.3)' },
      },
    },
  };

  const precipChartOptions = {
    ...chartOptions,
    scales: {
      ...chartOptions.scales,
      y: {
        ...chartOptions.scales.y,
        max: 1.5,
        ticks: {
          ...chartOptions.scales.y.ticks,
          callback: (value) => value === 1 ? 'Yes' : value === 0 ? 'No' : '',
        },
      },
    },
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <button
          onClick={onBack}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'var(--color-bg-card)',
            marginBottom: '1rem',
          }}
        >
          <ArrowLeft size={16} />
          Back to Overview
        </button>
        
        <h2 style={{ fontSize: '1.75rem', fontWeight: '700', marginBottom: '0.5rem' }}>
          {location.name}
        </h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
          {location.latitude.toFixed(4)}°N, {Math.abs(location.longitude).toFixed(4)}°W
          {location.country && ` • ${location.country}`}
        </p>
      </div>

      {/* Current Conditions */}
      {currentWeather && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 className="card-title">Current Conditions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Thermometer size={24} style={{ color: 'var(--color-primary)' }} />
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>
                  {useFahrenheit 
                    ? `${Math.round(toF(currentWeather.temperature))}°F`
                    : `${Math.round(currentWeather.temperature)}°C`
                  }
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                  {useFahrenheit 
                    ? `${Math.round(currentWeather.temperature)}°C`
                    : `${Math.round(toF(currentWeather.temperature))}°F`
                  }
                </div>
              </div>
            </div>
            
            {currentWeather.humidity && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Droplets size={24} style={{ color: '#3b82f6' }} />
                <div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>
                    {currentWeather.humidity}%
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Humidity</div>
                </div>
              </div>
            )}
            
            {currentWeather.wind_speed && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Wind size={24} style={{ color: '#10b981' }} />
                <div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>
                    {currentWeather.wind_speed} m/s
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Wind</div>
                </div>
              </div>
            )}
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {currentWeather.description?.toLowerCase().includes('snow') ? (
                <Snowflake size={24} style={{ color: '#60a5fa' }} />
              ) : currentWeather.description?.toLowerCase().includes('rain') ? (
                <CloudRain size={24} style={{ color: '#3b82f6' }} />
              ) : (
                <CloudRain size={24} style={{ color: 'var(--color-text-muted)' }} />
              )}
              <div>
                <div style={{ fontSize: '1rem', fontWeight: '600', textTransform: 'capitalize' }}>
                  {currentWeather.description}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Conditions</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Time Range Selector */}
      <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
        {[7, 14, 30].map(d => (
          <button
            key={d}
            onClick={() => setDays(d)}
            style={{
              background: days === d ? 'var(--color-primary)' : 'var(--color-bg-card)',
              padding: '0.5rem 1rem',
            }}
          >
            {d} Days
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">Loading historical data...</div>
      ) : (
        <>
          {/* Daily Summary Table */}
          <div className="card" style={{ marginBottom: '1.5rem', overflowX: 'auto' }}>
            <h3 className="card-title">Daily Summary</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--color-text-muted)' }}>Date</th>
                  <th style={{ textAlign: 'right', padding: '0.75rem', color: 'var(--color-text-muted)' }}>High {tempUnit}</th>
                  <th style={{ textAlign: 'right', padding: '0.75rem', color: 'var(--color-text-muted)' }}>Low {tempUnit}</th>
                  <th style={{ textAlign: 'right', padding: '0.75rem', color: 'var(--color-text-muted)' }}>Avg {tempUnit}</th>
                  <th style={{ textAlign: 'center', padding: '0.75rem', color: 'var(--color-text-muted)' }}>Snow</th>
                  <th style={{ textAlign: 'center', padding: '0.75rem', color: 'var(--color-text-muted)' }}>Rain</th>
                </tr>
              </thead>
              <tbody>
                {dailyData.slice().reverse().map(day => (
                  <tr key={day.date} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '0.75rem' }}>{format(new Date(day.date), 'EEE, MMM d')}</td>
                    <td style={{ textAlign: 'right', padding: '0.75rem', color: '#f59e0b', fontWeight: '600' }}>
                      {Math.round(day.maxTemp)}°
                    </td>
                    <td style={{ textAlign: 'right', padding: '0.75rem', color: '#3b82f6', fontWeight: '600' }}>
                      {Math.round(day.minTemp)}°
                    </td>
                    <td style={{ textAlign: 'right', padding: '0.75rem', color: '#10b981' }}>
                      {Math.round(day.avgTemp)}°
                    </td>
                    <td style={{ textAlign: 'center', padding: '0.75rem' }}>
                      {day.hasSnow ? <Snowflake size={16} style={{ color: '#60a5fa' }} /> : '—'}
                    </td>
                    <td style={{ textAlign: 'center', padding: '0.75rem' }}>
                      {day.hasRain ? <CloudRain size={16} style={{ color: '#3b82f6' }} /> : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Temperature Chart */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 className="card-title">Temperature Trend ({days} Days)</h3>
            <div style={{ height: '300px' }}>
              <Line data={tempChartData} options={chartOptions} />
            </div>
          </div>

          {/* Precipitation Chart */}
          <div className="card">
            <h3 className="card-title">Precipitation ({days} Days)</h3>
            <div style={{ height: '200px' }}>
              <Bar data={precipChartData} options={precipChartOptions} />
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
              Shows days with reported snow or rain conditions
            </p>
          </div>
        </>
      )}
    </div>
  );
}
