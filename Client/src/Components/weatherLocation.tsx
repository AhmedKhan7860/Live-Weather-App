import { useState } from "react";
import { getCoordinatesFromCity } from "../geoService";
import { fetchWeatherByCoordinates } from "../weatherService";

interface WeatherFeatureProps {
  onLocationSet: (coords: { lat: number; lon: number }) => void;
  styles: any; // Accept the styles prop
}

export default function WeatherFeature({
  onLocationSet,
  styles,
}: WeatherFeatureProps) {
  const [city, setCity] = useState("");
  const [weatherData, setWeatherData] = useState<any>(null);
  const [error, setError] = useState<string>("");

  const fetchWeather = async () => {
    try {
      setError("");
      const coords = await getCoordinatesFromCity(city);
      const weather = await fetchWeatherByCoordinates(coords.lat, coords.lng);
      setWeatherData(weather);

      onLocationSet({
        lat: weather.coord.lat,
        lon: weather.coord.lon,
      });
    } catch (err) {
      console.error(err);
      setError("Failed to fetch weather.");
    }
  };

  return (
    <div className={styles.weatherContainer}>
      {weatherData && (
        <div className={styles.weatherCard}>
          <div className={styles.weatherIconTemp}>
            <img
              src={`https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`}
              alt="Weather Icon"
            />
            <div className={styles.temp}>
              {Math.round(weatherData.main.temp)}°C
            </div>
          </div>
          <div className={styles.weatherDetails}>
            <div>{weatherData.weather[0].description}</div>
            <div>Feels like {Math.round(weatherData.main.feels_like)}°C</div>
            <div className={styles.location}>📍 {weatherData.name}</div>
            <div className="coords-info">
              {" "}
              Latitude: {weatherData.coord.lat} <br /> Longitude:{" "}
              {weatherData.coord.lon}{" "}
            </div>
          </div>
        </div>
      )}

      <div className={styles.searchSection}>
        <input
          type="text"
          placeholder="Enter a city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button className={styles.searchButton} onClick={fetchWeather}>
          Search Location
        </button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
