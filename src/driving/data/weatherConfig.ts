export interface WeatherKeyframe {
  dist: number
  label: string
  skyColor: string
  fogColor: string
  fogDensity: number
  rainIntensity: number
  mistIntensity: number
  starVisibility: number
  moonIntensity: number
  roadWetness: number
}

export const WEATHER_KEYFRAMES: WeatherKeyframe[] = [
  {
    dist: 0,
    label: 'Clear midnight',
    skyColor: '#071020',
    fogColor: '#0b1526',
    fogDensity: 0.0026,
    rainIntensity: 0,
    mistIntensity: 0.05,
    starVisibility: 0.35,
    moonIntensity: 0.75,
    roadWetness: 0.1,
  },
  {
    dist: 320,
    label: 'City glow',
    skyColor: '#0a1426',
    fogColor: '#121c2e',
    fogDensity: 0.0032,
    rainIntensity: 0,
    mistIntensity: 0.12,
    starVisibility: 0.25,
    moonIntensity: 0.85,
    roadWetness: 0.12,
  },
  {
    dist: 620,
    label: 'Bridge haze',
    skyColor: '#081223',
    fogColor: '#131f33',
    fogDensity: 0.0042,
    rainIntensity: 0,
    mistIntensity: 0.28,
    starVisibility: 0.4,
    moonIntensity: 0.9,
    roadWetness: 0.18,
  },
  {
    dist: 900,
    label: 'Light rain',
    skyColor: '#060d1b',
    fogColor: '#0e1726',
    fogDensity: 0.0052,
    rainIntensity: 0.55,
    mistIntensity: 0.35,
    starVisibility: 0.2,
    moonIntensity: 0.65,
    roadWetness: 0.78,
  },
  {
    dist: 1200,
    label: 'Forest rain & mist',
    skyColor: '#040914',
    fogColor: '#0b1320',
    fogDensity: 0.0072,
    rainIntensity: 0.88,
    mistIntensity: 0.62,
    starVisibility: 0.1,
    moonIntensity: 0.55,
    roadWetness: 0.95,
  },
  {
    dist: 1500,
    label: 'Clearing mist',
    skyColor: '#050b18',
    fogColor: '#0d1729',
    fogDensity: 0.0038,
    rainIntensity: 0.2,
    mistIntensity: 0.25,
    starVisibility: 0.65,
    moonIntensity: 1.0,
    roadWetness: 0.5,
  },
  {
    dist: 1800,
    label: 'Clear starry sky',
    skyColor: '#020612',
    fogColor: '#060d1d',
    fogDensity: 0.0014,
    rainIntensity: 0,
    mistIntensity: 0.0,
    starVisibility: 1.0,
    moonIntensity: 1.35,
    roadWetness: 0.15,
  },
]
