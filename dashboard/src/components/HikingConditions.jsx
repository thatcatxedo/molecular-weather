import { Thermometer, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Cloud, Snowflake } from 'lucide-react';

export default function HikingConditions({ weatherHistory, locationName }) {
  if (!weatherHistory || weatherHistory.length < 2) {
    return (
      <div className="card">
        <h3 className="card-title">🥾 Hiking Conditions - {locationName}</h3>
        <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>
          Collecting data...
        </p>
      </div>
    );
  }

  const latest = weatherHistory[0];
  const tempC = latest.temperature;
  const tempF = (tempC * 9/5) + 32;
  
  // Calculate 24h trend
  const old24h = weatherHistory[weatherHistory.length - 1];
  const tempChange = tempC - old24h.temperature;
  const isWarming = tempChange > 0;
  
  // Determine freezing status
  const isFreezing = tempC <= 0;
  const isNearlyFreezing = tempC > 0 && tempC < 5;
  
  // Check recent conditions
  const recentTemps = weatherHistory.slice(0, Math.min(24, weatherHistory.length));
  const avgTemp = recentTemps.reduce((sum, w) => sum + w.temperature, 0) / recentTemps.length;
  const minTemp = Math.min(...recentTemps.map(w => w.temperature));
  const maxTemp = Math.max(...recentTemps.map(w => w.temperature));
  
  // Hiking recommendation
  let recommendation = {
    status: 'good',
    icon: CheckCircle,
    color: 'var(--color-success)',
    message: 'Good conditions for hiking'
  };
  
  if (isFreezing) {
    recommendation = {
      status: 'caution',
      icon: Snowflake,
      color: 'var(--color-warning)',
      message: 'Below freezing - expect icy conditions'
    };
  } else if (isNearlyFreezing) {
    recommendation = {
      status: 'watch',
      icon: AlertTriangle,
      color: 'var(--color-warning)',
      message: 'Near freezing - monitor conditions'
    };
  }
  
  // Snow conditions check
  const hasSnowDesc = latest.description.toLowerCase().includes('snow');
  
  return (
    <div className="card" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)' }}>
      <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        🥾 Hiking Conditions - {locationName}
      </h3>
      
      {/* Status Badge */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '1rem',
        background: 'rgba(255,255,255,0.05)',
        borderRadius: '8px',
        marginBottom: '1rem',
        borderLeft: `4px solid ${recommendation.color}`
      }}>
        <recommendation.icon size={24} style={{ color: recommendation.color }} />
        <div>
          <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
            Trail Status
          </div>
          <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>
            {recommendation.message}
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
        {/* Current Temperature */}
        <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Thermometer size={18} style={{ color: isFreezing ? '#60a5fa' : 'var(--color-primary)' }} />
            <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Current</span>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '700' }}>
            {Math.round(tempC)}°C
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
            {Math.round(tempF)}°F
          </div>
        </div>

        {/* 24h Trend */}
        <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            {isWarming ? (
              <TrendingUp size={18} style={{ color: 'var(--color-success)' }} />
            ) : (
              <TrendingDown size={18} style={{ color: '#60a5fa' }} />
            )}
            <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>24h Trend</span>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: isWarming ? 'var(--color-success)' : '#60a5fa' }}>
            {tempChange > 0 ? '+' : ''}{Math.round(tempChange * 10) / 10}°
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
            {isWarming ? 'Warming up' : 'Cooling down'}
          </div>
        </div>
      </div>

      {/* Temperature Range */}
      <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
          24-Hour Range
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Low</div>
            <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#60a5fa' }}>
              {Math.round(minTemp)}°C
            </div>
          </div>
          <div style={{ flex: 1, height: '4px', background: 'linear-gradient(to right, #60a5fa, #f59e0b)', margin: '0 1rem', borderRadius: '2px' }} />
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>High</div>
            <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--color-warning)' }}>
              {Math.round(maxTemp)}°C
            </div>
          </div>
        </div>
      </div>

      {/* Conditions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
          {hasSnowDesc ? (
            <>
              <Snowflake size={16} style={{ color: '#60a5fa' }} />
              <span style={{ fontSize: '0.875rem' }}>Snow reported</span>
            </>
          ) : (
            <>
              <Cloud size={16} style={{ color: 'var(--color-text-muted)' }} />
              <span style={{ fontSize: '0.875rem' }}>{latest.description}</span>
            </>
          )}
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Avg 24h:</span>
          <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>{Math.round(avgTemp)}°C</span>
        </div>
      </div>

      {/* Hiking Tips */}
      <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '6px', borderLeft: '3px solid var(--color-primary)' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--color-primary)', marginBottom: '0.25rem' }}>
          💡 Tip
        </div>
        <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
          {isFreezing && 'Trail may have ice. Consider microspikes and check conditions before hiking.'}
          {!isFreezing && isNearlyFreezing && 'Temperatures are marginal. Morning and evening may be icy.'}
          {!isFreezing && !isNearlyFreezing && isWarming && 'Warming trend! Good time for planning a trip.'}
          {!isFreezing && !isNearlyFreezing && !isWarming && 'Conditions are good but watch for changing weather.'}
        </div>
      </div>
    </div>
  );
}
