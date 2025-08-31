import axios from "axios";

const API_KEY = "58fabd314ab2ed7d3f952ad388c18a84";
const BASE_URL = "https://api.openweathermap.org/data/2.5";
const latestURL = "https://pro.openweathermap.org/data/2.5/forecast/hourly"


const getUserLocation = (): Promise<{ lat: number; lon: number }> => {
  return new Promise((resolve, reject) => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
        },
        (error) => reject(error)
      );
    } else {
      reject(new Error("Geolocation not supported"));
    }
  });
};


export const fetchCurrentWeather = async () => {
  try {
    const { lat, lon } = await getUserLocation();

    const response = await axios.get(`${BASE_URL}/weather`, {
      params: { lat, lon, appid: API_KEY, units: "metric" },
    });

    return response.data;
  } catch (error) {
    console.error("Error fetching weather:", error);
    return null;
  }
};

export const fetchHourlyWeather = async () => {
  try {
    const { lat, lon } = await getUserLocation();
    const response = await axios.get(`${latestURL}`, {
      params: { lat, lon, appid: API_KEY, units: "metric" },
    });

    return response.data; 
  } catch (error) {
    console.error("Error fetching weather:", error);
    return null;
  }
};


