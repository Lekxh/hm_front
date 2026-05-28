import client from './client'
import type { ApiResponse, PageResult, Blog, BlogForm } from '@/types'

export function publishBlog(body: BlogForm) {
  return client.post<any, ApiResponse<Blog>>('/blog', body)
}

export function getBlogDetail(id: number) {
  return client.get<any, ApiResponse<Blog>>(`/blog/${id}`)
}

export function likeBlog(blogId: number) {
  return client.put<any, ApiResponse<null>>(`/blog/like/${blogId}`)
}

export function unlikeBlog(blogId: number) {
  return client.delete<any, ApiResponse<null>>(`/blog/like/${blogId}`)
}

export function favBlog(blogId: number) {
  return client.put<any, ApiResponse<null>>(`/blog/fav/${blogId}`)
}

export function unfavBlog(blogId: number) {
  return client.delete<any, ApiResponse<null>>(`/blog/fav/${blogId}`)
}

export function getBlogsByShop(shopId: number, page: number, size: number) {
  return client.get<any, ApiResponse<PageResult<Blog>>>(`/blog/list/${shopId}`, { params: { page, size } })
}

export function getFeed(lastId: number, limit: number) {
  return client.get<any, ApiResponse<Blog[]>>('/blog/feed', { params: { lastId, limit } })
}

export function getMyLiked(page: number, size: number) {
  return client.get<any, ApiResponse<PageResult<Blog>>>('/blog/liked', { params: { page, size } })
}

export function getMyFav(page: number, size: number) {
  return client.get<any, ApiResponse<PageResult<Blog>>>('/blog/fav', { params: { page, size } })
}
