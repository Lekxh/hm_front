/** 分 → 元，保留两位小数 */
export function centsToYuan(cents: number): string {
  return (cents / 100).toFixed(2)
}

/** 距离格式化（米 → 可读字符串） */
export function formatDistance(meters: number | undefined | null): string {
  if (meters == null) return ''
  if (meters < 1000) return `${Math.round(meters)}m`
  return `${(meters / 1000).toFixed(1)}km`
}

/** 日期格式化 */
export function formatDate(dateStr: string | undefined | null): string {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** 日期时间格式化 */
export function formatDateTime(dateStr: string | undefined | null): string {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${min}`
}

/** 店铺类型映射 */
const typeMap: Record<number, string> = {
  1: '美食',
  2: '咖啡',
  3: '娱乐',
  4: '购物',
  5: '生活服务',
  6: '运动健身',
  7: '酒店',
  8: '旅游景点',
}

export function getShopType(typeId: number): string {
  return typeMap[typeId] || '其他'
}

/** 倒计时（秒 → hh:mm:ss 或 mm:ss） */
export function formatCountdown(seconds: number): string {
  if (seconds <= 0) return '00:00'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
