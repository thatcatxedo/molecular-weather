import { Cloud, Droplets, Wind, Gauge } from 'lucide-react';
import { format } from 'date-fns';

export default function CurrentWeatherCard({ location, weather, useFahrenheit = true }) {
  if (!weather) {
    return (
      <div className="card">
        <h3 className="card-title">{location.name}</h3>
        <p style={{ color: 'var(--color-text-muted)' }}>No data available</p>
      </div>
    );
  }

  return (
    <div className="card" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div>
          <h3 className="card-title" style={{ marginBottom: '0.25rem' }}>{location.name}</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
            {format(new Date(weather.timestamp), 'MMM d, h:mm a')}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '3rem', fontWeight: '700', lineHeight: 1 }}>
            {useFahrenheit 
              ? `${Math.round((weather.temperature * 9/5) + 32)}°F`
              : `${Math.round(weather.temperature)}°C`
            }
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
            {useFahrenheit 
              ? `${Math.round(weather.temperature)}°C`
              : `${Math.round((weather.temperature * 9/5) + 32)}°F`
            }
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <Cloud size={20} style={{ color: 'var(--color-primary)' }} />
        <span style={{ fontSize: '1.125rem', textTransform: 'capitalize' }}>
          {weather.description}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
        {weather.humidity && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Droplets size={18} style={{ color: 'var(--color-primary)' }} />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Humidity</div>
              <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>{weather.humidity}%</div>
            </div>
          </div>
        )}
        {weather.wind_speed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Wind size={18} style={{ color: 'var(--color-primary)' }} />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Wind</div>
              <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>{weather.wind_speed} m/s</div>
            </div>
          </div>
        )}
        {weather.pressure && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Gauge size={18} style={{ color: 'var(--color-primary)' }} />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Pressure</div>
              <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>{weather.pressure} hPa</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
