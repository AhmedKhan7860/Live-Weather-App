import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchCurrentWeather, fetchHourlyWeather } from "./currentweatherAPI";
import "./App.css";
import sunCloud from "./assets/Sun-Cloud.svg";
import rain from "./assets/Rain-Chance.svg";
import sunset from "./assets/Sunset.svg";
import sunrise from "./assets/Sunrise.svg";
import sun from "./assets/Sun.svg";
import hoodie from "./assets/Hoodie.png";
import trouser from "./assets/Joggers.png";
import { useDarkMode } from "./DarkModeContext";
import searchFeature from "./searchFeature";
import { Search, Shirt } from "lucide-react";

interface WeatherData {
  name: string;
  sys: { country: string };
  main: { temp: number; feels_like: number };
  weather: { main: string; description: string; icon: string }[];
}

interface ForecastData {
  day: string;
  temp: number;
  pop: number;
  weather: { description: string; icon: string };
  sunrise: string;
  sunset: string;
}

interface HourlyWeather {
  dt: number;
  main: { temp: number };
  weather: { description: string; icon: string }[];
  dt_txt: string;
}

const App = () => {
  const { isDarkMode, toggleTheme } = useDarkMode();
  const navigate = useNavigate();
  //const [isDarkMode, setIsDarkMode] = useState(false);
  const [weatherData, setWeatherData] = useState<ForecastData[] | null>(null);
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(
    null
  );
  const [hourlyForecast, setHourlyForecast] = useState<HourlyWeather[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  //const toggleTheme = () => setIsDarkMode(!isDarkMode);

  useEffect(() => {
    const loadWeather = async () => {
      setLoading(true);
      try {
        const currentData = await fetchCurrentWeather();
        setCurrentWeather(currentData);

        const hourlyData = await fetchHourlyWeather();
        if (hourlyData) {
          const dailyForecast: Record<string, any> = {};

          hourlyData.list.forEach((entry: any) => {
            const date = entry.dt_txt.split(" ")[0];

            if (!dailyForecast[date]) {
              dailyForecast[date] = {
                temp: [],
                pop: [],
                weather: entry.weather[0],
              };
            }

            dailyForecast[date].temp.push(entry.main.temp);
            dailyForecast[date].pop.push(entry.pop);
          });

          const processedData = Object.entries(dailyForecast).map(
            ([date, info]: any) => {
              const dayOfWeek = new Date(date).toLocaleDateString("en-US", {
                weekday: "long",
              });

              return {
                day: dayOfWeek,
                temp: Math.round(
                  info.temp.reduce((a: number, b: number) => a + b) /
                    info.temp.length
                ),
                pop: Math.round(
                  (info.pop.reduce((a: number, b: number) => a + b) /
                    info.pop.length) *
                    100
                ),
                weather: info.weather,
                sunrise: new Date(
                  hourlyData.city.sunrise * 1000
                ).toLocaleTimeString(),
                sunset: new Date(
                  hourlyData.city.sunset * 1000
                ).toLocaleTimeString(),
              };
            }
          );

          setWeatherData(processedData.slice(0, 5));
          setHourlyForecast(hourlyData.list.slice(0, 5)); // Next 5 hours
        } else {
          setError("Unable to fetch hourly weather data.");
        }
      } catch (err) {
        setError("An error occurred while fetching weather data.");
      } finally {
        setLoading(false);
      }
    };

    loadWeather();
  }, []);

  if (loading) return <p>Loading weather data...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className={`App ${isDarkMode ? "dark-mode" : "light-mode"}`}>
      <header className="app-header">
        <label className="switch">
          <input type="checkbox" checked={isDarkMode} onChange={toggleTheme} />
          <span className="slider round"></span>
        </label>
      </header>

      {currentWeather && (
        <div className="current-weather">
          {currentWeather.weather[0]?.main === "Clear" ? (
            <img
              src={sun}
              className="weatherImage"
              style={{ width: "150px", height: "150px" }}
            />
          ) : currentWeather.weather[0]?.main === "Rain" ? (
            <img
              src={rain}
              className="weatherImage"
              style={{ width: "150px", height: "150px" }}
            />
          ) : currentWeather.weather[0]?.main === "Clouds" ? (
            <img
              src={sunCloud}
              className="weatherImage"
              style={{ width: "150px", height: "150px" }}
            />
          ) : (
            <img
              src={sunCloud}
              className="weatherImage"
              style={{ width: "150px", height: "150px" }}
            />
          )}
          <div className="weather-info">
            <h2>
              {currentWeather.name}, {currentWeather.sys.country}
            </h2>
            <p>Temperature: {currentWeather.main.temp}°C</p>
            <p>Feels Like: {currentWeather.main.feels_like}°C</p>
            <p>Weather: {currentWeather.weather[0]?.description}</p>
          </div>
          <div className="nav">
            <Shirt
              size={40}
              className="shirt-icon"
              onClick={() => navigate("/weatherRecommendation")}
            />
            <Search
              size={40}
              className="search-icon"
              onClick={() => navigate("/searchFeature")}
            />
          </div>

          <img src={hoodie} className="hoodieAlter"></img>
          <img src={trouser} className="trouserAlter"></img>
        </div>
      )}

      {weatherData && (
        <div className="weather-container">
          <div className="hourly-container">
            {hourlyForecast.map((hour, index) => (
              <div className="hourly-card" key={index}>
                <p>
                  {new Date(hour.dt_txt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
                <img
                  src={
                    hour.weather[0]?.description.includes("rain")
                      ? rain
                      : hour.weather[0]?.description.includes("cloud")
                      ? sunCloud
                      : hour.weather[0]?.description.includes("thunderstorm")
                      ? rain
                      : hour.weather[0]?.description.includes("snow")
                      ? rain
                      : hour.weather[0]?.description.includes("mist") ||
                        hour.weather[0]?.description.includes("fog")
                      ? sunCloud
                      : sun
                  }
                  className="hourly-icon"
                />

                <p>{Math.round(hour.main.temp)}°C</p>
              </div>
            ))}
          </div>

          {weatherData.map((day, index) => (
            <div className="weather-card" key={index}>
              <h3>{day.day}</h3>
              <img src={sunCloud} />
              <p>{day.temp}°C</p>
              <p>
                <img src={sunrise} /> {day.sunrise}
              </p>
              <p>
                <img src={sunset} /> {day.sunset}
              </p>
              <p>
                <img src={rain} /> {day.pop}%
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default App;
