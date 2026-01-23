import { useState, useEffect } from 'react';
import { RefreshCw, CloudRain, LogOut } from 'lucide-react';
import { getAllLatestWeather, getWeatherHistory, login, logout, isLoggedIn } from './lib/pocketbase';
import CurrentWeatherCard from './components/CurrentWeatherCard';
import LocationDetail from './components/LocationDetail';
import Login from './components/Login';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(isLoggedIn());
  const [allWeatherData, setAllWeatherData] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [useFahrenheit, setUseFahrenheit] = useState(true); // Default to Fahrenheit

  const handleLogin = async (email, password) => {
    await login(email, password);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    logout();
    setIsAuthenticated(false);
    setAllWeatherData([]);
  };

  // Show login if not authenticated
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllLatestWeather();
      if (!data) return; // Handle cancelled request
      setAllWeatherData(data);
      setLastUpdated(new Date());

      setLoading(false);
    } catch (err) {
      // Ignore auto-cancel errors
      if (err.message?.includes('autocancelled')) {
        return;
      }
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Refresh every 5 minutes
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading && allWeatherData.length === 0) {
    return (
      <div className="container">
        <div className="loading">
          <CloudRain size={48} style={{ marginBottom: '1rem' }} />
          <p>Loading weather data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <header style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <CloudRain size={36} style={{ color: 'var(--color-primary)' }} />
            Molecular Weather
          </h1>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              onClick={() => setUseFahrenheit(!useFahrenheit)}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.5rem',
                background: 'var(--color-bg-card)',
                fontWeight: '600'
              }}
              title="Toggle temperature unit"
            >
              °{useFahrenheit ? 'F' : 'C'}
            </button>
            <button onClick={fetchData} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <RefreshCw size={16} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
              Refresh
            </button>
            <button 
              onClick={handleLogout} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.5rem',
                background: 'var(--color-bg-card)'
              }}
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </div>
        {lastUpdated && (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
            Last updated: {lastUpdated.toLocaleTimeString()}
          </p>
        )}
      </header>

      {error && (
        <div className="error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Show detail view if location selected, otherwise show overview */}
      {selectedLocation ? (
        <LocationDetail
          location={allWeatherData.find(d => d.location.name === selectedLocation)?.location}
          currentWeather={allWeatherData.find(d => d.location.name === selectedLocation)?.weather}
          onBack={() => setSelectedLocation(null)}
          useFahrenheit={useFahrenheit}
        />
      ) : (
        <>
          {/* Current Weather Cards */}
          <section style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>All Locations</h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>
              Click a location to view detailed 7-day history
            </p>
            <div className="grid grid-3">
              {allWeatherData.map((item) => (
                <div
                  key={item.location.id}
                  onClick={() => setSelectedLocation(item.location.name)}
                  style={{ cursor: 'pointer' }}
                >
                  <CurrentWeatherCard
                    location={item.location}
                    weather={item.weather}
                    useFahrenheit={useFahrenheit}
                  />
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default App;
