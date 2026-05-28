// ── Common ──
export interface ApiResponse<T> {
  code: number
  msg: string
  data: T
}

export interface PageResult<T> {
  records: T[]
  total: number
  size: number
  current: number
}

// ── User ──
export interface User {
  id: number
  phone: string
  nickName: string
  avatar?: string
}

export interface LoginParams {
  phone: string
  code?: string
  password?: string
}

// ── Shop ──
export interface Shop {
  id: number
  name: string
  address: string
  typeId: number
  tags: string
  avatar?: string
  score: number
  priceAvg: number
  sold: number
  longitude: number
  latitude: number
  status: number
  distance?: number
  images?: string
  openHours?: string
  phone?: string
}

export interface ShopForm {
  id?: number
  name: string
  address: string
  typeId: number
  tags?: string
  avatar?: string
  score?: number
  priceAvg?: number
  sold?: number
  longitude: number
  latitude: number
  status?: number
}

// ── Blog ──
export interface Blog {
  id: number
  shopId: number
  shopName?: string
  userId: number
  nickName?: string
  avatar?: string
  title: string
  images?: string
  content: string
  liked: number
  comments: number
  isLiked: boolean
  isFav: boolean
  createTime: string
}

export interface BlogForm {
  shopId: number
  title: string
  content: string
  images?: string
}

// ── Voucher ──
export interface Voucher {
  id: number
  shopId: number
  title: string
  subTitle: string
  rules: string
  payValue: number // 分
  actualValue: number // 分
  stock: number
  type: number // 1=普通券, 2=秒杀券
  status: number
  beginTime: string
  endTime: string
}

export interface VoucherForm {
  shopId: number
  title: string
  subTitle: string
  rules: string
  payValue: number
  actualValue: number
  stock: number
  beginTime: string
  endTime: string
}

// ── Agent ──
export interface AgentChatResponse {
  reply: string
  toolsCalled: string[]
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  toolsCalled?: string[]
  timestamp: number
}
