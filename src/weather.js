import axios from "axios";

const COORDINATES = {
  latitude: 36.1022, // Open-Meteo를 호출할 기본값 한동대 좌표 (협업가이드 v2)
  longitude: 129.3898,
  name: "한동대학교",
};

const WEATHER_KEY = "sprout_weather_v2"; // 날씨 키
const ONE_HOUR = 60 * 60 * 1000; // 60 * 60 * 1000 밀리초 = 1시간

export const THRESHOLD = {
  chanceOfRain: 70, // 강수확률 : 화면 표시용, 계산에는 안씀
  precipitation: 5, // 강수량 : 이 이상이면 실외 물 주기 미룸
  et0High: 4, // 증발산량 : 이 이상이면 실외 흙이 빨리 마름
  hot: 28, // 최고기온 : 이 이상이면 실내도 빨리 마름
  cold: 5, // 최고기온 : 이 이하면 실내는 천천히 마름
  sunny: 20, // 일사량 : 이 이상이면 햇빛 강함
  dryDewPoint: -5, // 이슬점 : 이 이하면 공기 건조 (겨울 난방)
};

const EMPTY_DAY = {rainSum: null, rainProb: null, maxTemp: null, minTemp: null, radiation: null, et0: null, windMax: null};

// API 실패여도 안전하게 접근할 수 있도록 기본 구조 정의
const DEFAULT_WEATHER = {
  date: null,
  source: "default",
  current: {temp: null, dewPoint: null, humidity: null, weatherCode: null},
  yesterday: {...EMPTY_DAY},
  today: {...EMPTY_DAY},
  tomorrow: {...EMPTY_DAY},
};

function pickDay(daily, i){
  return{
    rainSum: daily?.precipitation_sum?.[i] ?? null,
    rainProb: daily?.precipitation_probability_max?.[i] ?? null,
    maxTemp: daily?.temperature_2m_max?.[i] ?? null,
    minTemp: daily?.temperature_2m_min?.[i] ?? null,
    radiation: daily?.shortwave_radiation_sum?.[i] ?? null,
    et0: daily?.et0_fao_evapotranspiration?.[i] ?? null,
    windMax: daily?.wind_speed_10m_max?.[i] ?? null,
  };
}

const todayKST = () => new Date().toLocaleDateString("sv-SE", {timeZone: "Asia/Seoul"});

function readCache(key){
  try{
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch{
    return null;
  }
}

export async function fetchWeather(coords = COORDINATES) {
  const cacheKey = WEATHER_KEY + "_" + coords.latitude + "_" + coords.longitude;
  const cache = readCache(cacheKey);
  const isToday = cache?.data?.date === todayKST();

  // 오늘 날짜 캐시이고 1시간 안이면 그대로 사용
  if (isToday && Date.now() - cache.timestamp < ONE_HOUR) {
    return { ...cache.data, source: "cache" };
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current=temperature_2m,dew_point_2m,relative_humidity_2m,weather_code&daily=precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min,shortwave_radiation_sum,et0_fao_evapotranspiration,wind_speed_10m_max&timezone=Asia%2FSeoul&past_days=1&forecast_days=2`;

  try {
    const response = await axios.get(url);
    const datas = response.data;

    const weatherData = {
      date: datas.daily?.time?.[1] ?? todayKST(), // [어제, 오늘, 내일] 중 오늘
      source: "live",
      current: {
        temp: datas.current?.temperature_2m ?? null,
        dewPoint: datas.current?.dew_point_2m ?? null,
        humidity: datas.current?.relative_humidity_2m ?? null,
        weatherCode: datas.current?.weather_code ?? null,
      },
      yesterday: pickDay(datas.daily, 0),
      today: pickDay(datas.daily, 1),
      tomorrow: pickDay(datas.daily, 2),
    };

    try {
      localStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), data: weatherData }));
    } catch {}

    return weatherData;
  } catch (error) {
    console.warn("날씨 데이터 불러오기를 실패했습니다");

    // 실패해도 '오늘 날짜' 캐시가 있으면 1시간이 지났어도 사용
    if (isToday) return { ...cache.data, source: "cache" };

    // 그것도 없으면 기본값 → 화면은 원래 주기로 계산
    return structuredClone(DEFAULT_WEATHER);
  }
}
