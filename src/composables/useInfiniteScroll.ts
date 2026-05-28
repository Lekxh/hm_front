import { ref, onMounted, onUnmounted, type Ref } from 'vue'

export function useInfiniteScroll(loadMore: () => void, options?: { rootMargin?: string }) {
  const sentinelRef: Ref<HTMLElement | null> = ref(null)
  const loading = ref(false)
  const finished = ref(false)

  let observer: IntersectionObserver | null = null

  function setupObserver() {
    if (!sentinelRef.value) return
    observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !loading.value && !finished.value) {
          loadMore()
        }
      },
      { rootMargin: options?.rootMargin || '200px' },
    )
    observer.observe(sentinelRef.value)
  }

  function reset() {
    loading.value = false
    finished.value = false
  }

  onMounted(() => {
    setupObserver()
  })

  onUnmounted(() => {
    observer?.disconnect()
  })

  return { sentinelRef, loading, finished, reset }
}
