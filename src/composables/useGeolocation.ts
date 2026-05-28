import { ref } from 'vue'

export function useGeolocation() {
  const latitude = ref(31.23) // 默认上海
  const longitude = ref(121.47)
  const error = ref<string | null>(null)
  const loading = ref(false)

  function request() {
    if (!navigator.geolocation) {
      error.value = '浏览器不支持定位'
      return
    }

    loading.value = true
    error.value = null

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        latitude.value = pos.coords.latitude
        longitude.value = pos.coords.longitude
        loading.value = false
      },
      (err) => {
        error.value = err.message || '定位失败'
        loading.value = false
      },
      { timeout: 10000, enableHighAccuracy: false },
    )
  }

  return { latitude, longitude, error, loading, request }
}
