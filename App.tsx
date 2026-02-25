import { useState } from 'react';
import { StyleSheet, View, Text, TextInput, Button, ActivityIndicator }  from 'react-native';
import Constants from 'expo-constants';

type WeatherResponse = {
  name: string;
  weather: {
    main: string;
    description: string;
  }[];
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  wind: {
    speed: number;
  };
};

export default function App() {
  const [city, setCity] = useState<string>('');
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const baseUrl = Constants.expoConfig?.extra?.base_url;
  const apiKey = Constants.expoConfig?.extra?.api_key;

  const fetchWeather = () => {
    if (!city) return;

    setLoading(true);
    setError(null);

    const url = baseUrl + '?q=' + city + '&appid=' + apiKey +'&units=metric&lang=fi';

    fetch(url)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Kaupunkia ei löytynyt');
        }
        return res.json();
      })
      .then((json: WeatherResponse) => setWeather(json))
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  };

  const getRecommendation = (): string => {
    if (!weather) return '';

    const temp = weather.main.temp;
    const wind = weather.wind.speed;
    const condition = weather.weather[0].main;

    if (temp < -10) return '🥶 Kylmä';
    if (temp > 28) return '🥵 Kuuma';
    if (wind > 12) return '🌬️ Kova tuuli';
    if (condition === 'Rain') return '🌧️ Vesisade';
    if (condition === 'Snow') return '🌨️ Lumisade';

    return '🌞 Sää näyttää hyvältä!';
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>WeatherApp</Text>

      <TextInput
        style={styles.input}
        placeholder="Syötä kaupunki"
        value={city}
        onChangeText={setCity}
      />

      <Button title="Hae sää" onPress={fetchWeather} />

      {loading && <ActivityIndicator style={styles.loader} />}

      {error && <Text style={styles.error}>{error}</Text>}

      {weather && (
        <View style={styles.card}>
          <Text style={styles.city}>{weather.name}</Text>
          <Text>Lämpötila: {weather.main.temp} °C</Text>
          <Text>Tuntuu kuin: {weather.main.feels_like} °C</Text>
          <Text>Kosteus: {weather.main.humidity} %</Text>
          <Text>Tuuli: {weather.wind.speed} m/s</Text>
          <Text>Kuvaus: {weather.weather[0].description}</Text>

          <Text style={styles.recommendation}>
            {getRecommendation()}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  loader: {
    marginVertical: 10,
  },
  error: {
    color: 'red',
    marginTop: 10,
    textAlign: 'center',
  },
  card: {
    marginTop: 20,
    alignItems: 'center',
  },
  city: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  recommendation: {
    marginTop: 12,
    fontWeight: 'bold',
    fontSize: 15,
  },
});