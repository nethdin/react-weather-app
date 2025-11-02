import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import { useState, useEffect } from "react";

function App() {
  const [city, setCity] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState([]);
  const [localTime, setLocalTime] = useState("");
  const [timezoneOffset, setTimezoneOffset] = useState(null);
  const [unit, setUnit] = useState("metric");
  const [backgroundUrl, setBackgroundUrl] = useState("");
  const apiKey = "308079d813718ec558551dde14ca74c1"; // 🔑 OpenWeatherMap API key
  const unsplashKey = "fzjmdJrpYnrBIskS8zhjZa2GAXA9ooNp3NFTYQzLuPY"; // 🖼 Replace with your Unsplash Access Key

  // ✅ Toggle unit (°C ↔ °F)
  const toggleUnit = () => {
    const newUnit = unit === "metric" ? "imperial" : "metric";
    setUnit(newUnit);
    if (weatherData?.coord) {
      fetchWeatherData(
        `https://api.openweathermap.org/data/2.5/weather?lat=${weatherData.coord.lat}&lon=${weatherData.coord.lon}&appid=${apiKey}&units=${newUnit}`
      );
      fetchForecastData(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${weatherData.coord.lat}&lon=${weatherData.coord.lon}&appid=${apiKey}&units=${newUnit}`
      );
    }
  };

  // ✅ Fetch weather by city
  const getWeather = async () => {
    if (!city) {
      alert("Please enter a city name!");
      return;
    }
    await fetchWeatherData(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${unit}`
    );
    await fetchForecastData(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=${unit}`
    );
    fetchBackgroundImage(city);
  };

  // ✅ Fetch by location
  const getWeatherByLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          await fetchWeatherData(
            `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=${unit}`
          );
          await fetchForecastData(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=${unit}`
          );
          fetchBackgroundImage("sky landscape");
        },
        () => alert("Unable to retrieve your location. Please allow access.")
      );
    } else alert("Geolocation not supported.");
  };

  // ✅ Fetch OpenWeatherMap weather
  const fetchWeatherData = async (url) => {
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data.cod === "404") {
        alert("City not found!");
        setWeatherData(null);
        return;
      }
      setWeatherData(data);
      setTimezoneOffset(data.timezone);
      updateLocalTime(data.timezone);
      fetchBackgroundImage(data.weather[0].main);
    } catch (err) {
      console.error(err);
    }
  };

  // ✅ Fetch forecast
  const fetchForecastData = async (url) => {
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data.cod === "404") return;
      const daily = data.list.filter((i) => i.dt_txt.includes("12:00:00"));
      setForecastData(daily);
    } catch (err) {
      console.error(err);
    }
  };

  // 🕒 Local time updater
  const updateLocalTime = (offset) => {
    const nowUTC = new Date();
    const local = new Date(nowUTC.getTime() + offset * 1000);
    const formatted = local.toLocaleTimeString("en-US", {
      weekday: "long",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    setLocalTime(formatted);
  };

  // ⏱ Live time
  useEffect(() => {
    if (timezoneOffset === null) return;
    const interval = setInterval(() => updateLocalTime(timezoneOffset), 1000);
    return () => clearInterval(interval);
  }, [timezoneOffset]);

  // 🖼 Fetch background image from Unsplash
  const fetchBackgroundImage = async (query) => {
    try {
      const res = await fetch(
        `https://api.unsplash.com/photos/random?query=${query}&orientation=landscape&client_id=${unsplashKey}`
      );
      const data = await res.json();
      setBackgroundUrl(data.urls?.regular || "");
    } catch (err) {
      console.error("Error fetching Unsplash image:", err);
    }
  };

  const unitSymbol = unit === "metric" ? "°C" : "°F";

  return (
    <div
      className="container-fluid text-center py-5 text-light"
      style={{
        backgroundImage: `url(${backgroundUrl})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100vh",
        transition: "background 0.8s ease",
      }}
    >
      <div className="bg-dark bg-opacity-50 p-4 rounded-4 shadow-lg">
        <h1 className="mb-4 fw-bold"> 🌤 Neth Weather App</h1>

        <div className="input-group mb-3 w-50 mx-auto">
          <input
            type="text"
            className="form-control"
            placeholder="Enter city name"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button className="btn btn-primary" onClick={getWeather}>
            Get Weather
          </button>
        </div>

        <div className="d-flex justify-content-center gap-2 mb-3">
          <button className="btn btn-outline-light" onClick={getWeatherByLocation}>
            📍 Use My Location
          </button>
          <button className="btn btn-warning text-dark fw-semibold" onClick={toggleUnit}>
            Toggle °C / °F
          </button>
        </div>

        {/* ---------- CURRENT WEATHER ---------- */}
        {weatherData && weatherData.main && weatherData.sys && (
          <div
            className="card p-4 mx-auto shadow-lg mb-4"
            style={{ maxWidth: "400px" }}
          >
            <h3>
              {weatherData.name}, {weatherData.sys?.country}
            </h3>
            {localTime && <p className="text-muted">🕒 Local Time: {localTime}</p>}
            <h4>
              🌡 {weatherData.main?.temp} {unitSymbol}
            </h4>
            <p>
              <img
                src={`https://openweathermap.org/img/wn/${weatherData.weather?.[0]?.icon}@2x.png`}
                alt="weather icon"
              />
              <br />
              {weatherData.weather?.[0]?.description}
            </p>
            <p>
              💨 Wind: {weatherData.wind?.speed} {unit === "metric" ? "m/s" : "mph"}
            </p>
            <p>💧 Humidity: {weatherData.main?.humidity}%</p>
          </div>
        )}

        {/* ---------- 5-DAY FORECAST ---------- */}
        {forecastData.length > 0 && (
          <div className="container">
            <h4 className="text-light mb-3">📅 5-Day Forecast</h4>
            <div className="d-flex flex-wrap justify-content-center gap-3">
              {forecastData.map((item, index) => (
                <div
                  key={index}
                  className="forecast-card p-3 shadow rounded text-dark"
                >
                  <h6>
                    {new Date(item.dt_txt).toLocaleDateString("en-US", {
                      weekday: "long",
                    })}
                  </h6>
                  <img
                    src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                    alt="forecast icon"
                  />
                  <p className="m-0">
                    🌡 {item.main.temp.toFixed(1)} {unitSymbol}
                  </p>
                  <small className="text-capitalize">
                    {item.weather[0].description}
                  </small>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
