import { useState } from 'react'
import styles from './WeatherData.module.css'
import { ChartIcon } from '../components/Icons'

// Helper to map Open-Meteo WMO weather codes to text
function getWeatherDescription(code) {
  const codes = {
    0: 'Clear sky',
    1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
    45: 'Fog', 48: 'Depositing rime fog',
    51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
    61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
    71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow',
    95: 'Thunderstorm', 96: 'Thunderstorm with slight hail', 99: 'Thunderstorm with heavy hail'
  }
  return codes[code] || 'Unknown conditions'
}

export default function WeatherData() {
  const [city, setCity] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [weather, setWeather] = useState(null)
  const [locationName, setLocationName] = useState('')

  const fetchWeather = async (e) => {
    e.preventDefault()
    if (!city.trim()) return

    setLoading(true)
    setError(null)
    setWeather(null)

    try {
      // 1. Geocoding API to get lat/lon for the city
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`)
      if (!geoRes.ok) throw new Error('Failed to search for location')
      const geoData = await geoRes.json()

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('City not found. Please try another search.')
      }

      const loc = geoData.results[0]
      const lat = loc.latitude
      const lon = loc.longitude
      setLocationName(`${loc.name}${loc.admin1 ? `, ${loc.admin1}` : ''}, ${loc.country}`)

      // 2. Weather API to get current conditions
      const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code&timezone=auto`)
      if (!weatherRes.ok) throw new Error('Failed to fetch weather data')
      const weatherData = await weatherRes.json()

      setWeather({
        temperature: weatherData.current.temperature_2m,
        humidity: weatherData.current.relative_humidity_2m,
        description: getWeatherDescription(weatherData.current.weather_code)
      })

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.headerIcon}><ChartIcon size={24} /></div>
        <div>
          <h1 className={styles.title}>Weather Data</h1>
          <p className={styles.subtitle}>Current and historical weather conditions for any location</p>
        </div>
      </div>

      <form className={styles.searchForm} onSubmit={fetchWeather}>
        <input 
          type="text" 
          className={styles.searchInput}
          placeholder="Enter a city name (e.g. Bellary)..." 
          value={city}
          onChange={e => setCity(e.target.value)}
        />
        <button type="submit" className={styles.searchBtn} disabled={loading || !city.trim()}>
          {loading ? 'Searching...' : 'Get Weather'}
        </button>
      </form>

      {error && (
        <div className={styles.error}>
          {error}
        </div>
      )}

      {weather && !loading && (
        <div className={styles.weatherCard}>
          <h2 className={styles.cardTitle}>
            Current Weather
            <span className={styles.locationName}>— {locationName}</span>
          </h2>
          <div className={styles.dataGrid}>
            <div className={styles.dataItem}>
              <span className={styles.dataLabel}>Temperature</span>
              <span className={styles.dataValue}>{weather.temperature}°C</span>
            </div>
            <div className={styles.dataItem}>
              <span className={styles.dataLabel}>Humidity</span>
              <span className={styles.dataValue}>{weather.humidity}%</span>
            </div>
            <div className={styles.dataItem}>
              <span className={styles.dataLabel}>Conditions</span>
              <span className={`${styles.dataValue} ${styles.weatherDesc}`}>{weather.description}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
