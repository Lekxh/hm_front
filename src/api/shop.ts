import client from './client'
import type { ApiResponse, PageResult, Shop, ShopForm } from '@/types'

export function createShop(body: ShopForm) {
  return client.post<any, ApiResponse<Shop>>('/shop', body)
}

export function updateShop(body: ShopForm) {
  return client.put<any, ApiResponse<Shop>>('/shop', body)
}

export function deleteShop(id: number) {
  return client.delete<any, ApiResponse<null>>(`/shop/${id}`)
}

export function getShopDetail(id: number) {
  return client.get<any, ApiResponse<Shop>>(`/shop/${id}`)
}

export function getShopList(params: { typeId?: number; page?: number; size?: number }) {
  return client.get<any, ApiResponse<PageResult<Shop>>>('/shop/list', { params })
}

export function getNearbyShops(params: { longitude: number; latitude: number; typeId?: number; limit?: number }) {
  return client.get<any, ApiResponse<Shop[]>>('/shop/nearby', { params })
}

export function getHotShops(params: { typeId?: number; limit?: number }) {
  return client.get<any, ApiResponse<Shop[]>>('/shop/hot', { params })
}
