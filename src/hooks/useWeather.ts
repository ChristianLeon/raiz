import { useEffect, useState } from "react";
import { getWeatherByCity } from "../services/weatherService";
import type { WeatherSummary } from "../types/weather";

export function useWeather(city = "Morelia") {
  const [weather, setWeather] = useState<WeatherSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadWeather() {
      try {
        setLoading(true);

        const data = await getWeatherByCity(city);

        if (active) {
          setWeather(data);
          setError("");
        }
      } catch {
        if (active) {
          setError("No se pudo cargar el clima.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadWeather();

    return () => {
      active = false;
    };
  }, [city]);

  return {
    weather,
    loading,
    error,
  };
}