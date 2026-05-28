import client from './client'
import type { ApiResponse, Voucher, VoucherForm } from '@/types'

export function createVoucher(body: VoucherForm) {
  return client.post<any, ApiResponse<Voucher>>('/voucher', body)
}

export function createSeckillVoucher(body: VoucherForm) {
  return client.post<any, ApiResponse<Voucher>>('/voucher/seckill', body)
}

export function seckillOrder(voucherId: number) {
  return client.post<any, ApiResponse<{ id: number }>>(`/voucher/seckill/${voucherId}`)
}

export function getVouchersByShop(shopId: number) {
  return client.get<any, ApiResponse<Voucher[]>>(`/voucher/list/${shopId}`)
}
