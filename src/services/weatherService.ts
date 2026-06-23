import type { WeatherSummary } from "../types/weather";

export async function getWeatherByCity(city: string): Promise<WeatherSummary> {
  const geoResponse = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      city
    )}&count=1&language=es&format=json`
  );

  const geoData = await geoResponse.json();

  if (!geoData.results?.length) {
    throw new Error("Ciudad no encontrada");
  }

  const location = geoData.results[0];

  const weatherResponse = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,precipitation,rain&daily=precipitation_probability_max&timezone=auto`
  );

  const weatherData = await weatherResponse.json();

  const temperature = Math.round(weatherData.current.temperature_2m);
  const precipitation = weatherData.current.precipitation ?? 0;
  const rainProbability =
    weatherData.daily.precipitation_probability_max?.[0] ?? 0;

  let wateringAdvice =
    "Condiciones normales. Revisa humedad antes de regar.";

  if (temperature >= 30 && rainProbability < 30) {
    wateringAdvice =
      "Día caluroso y con baja probabilidad de lluvia. Revisa macetas y plantas al sol.";
  }

  if (rainProbability >= 60 || precipitation > 0) {
    wateringAdvice =
      "Hay probabilidad de lluvia o humedad. Evita regar por rutina y revisa el sustrato.";
  }

  return {
    city: location.name,
    temperature,
    rainProbability,
    precipitation,
    wateringAdvice,
  };
}