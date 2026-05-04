import axios, { AxiosInstance, AxiosRequestConfig } from 'axios'
import type { Result, PageResult } from '@/types'

const instance: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

instance.interceptors.response.use(
  (response) => {
    const result = response.data as Result<unknown>
    if (result.code === 0 || result.code === 200) {
      return result
    }
    return Promise.reject(new Error(result.message || '请求失败'))
  },
  (error) => {
    if (error.response) {
      switch (error.response.status) {
        case 401:
          localStorage.removeItem('token')
          window.location.href = '/login'
          break
        case 403:
          break
        case 404:
          break
        case 500:
          break
      }
    }
    return Promise.reject(error)
  }
)

export const api = {
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await instance.get<Result<T>>(url, config)
    return response.data as T
  },

  async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await instance.post<Result<T>>(url, data, config)
    return response.data as T
  },

  async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await instance.put<Result<T>>(url, data, config)
    return response.data as T
  },

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await instance.delete<Result<T>>(url, config)
    return response.data as T
  }
}

export const petApi = {
  getPets: (params?: Record<string, unknown>) =>
    api.get<PageResult<unknown>>('/pets', { params }),

  getPetById: (id: number) =>
    api.get<unknown>(`/pets/${id}`),

  getRecommendedPets: (limit = 10) =>
    api.get<unknown[]>(`/pets/recommended?limit=${limit}`),

  createPet: (data: unknown) =>
    api.post<unknown>('/pets', data),

  updatePet: (id: number, data: unknown) =>
    api.put<unknown>(`/pets/${id}`, data),

  getMatchingPets: (userId: number, limit = 10) =>
    api.get<unknown[]>(`/pets/matching?userId=${userId}&limit=${limit}`)
}

export const adopterApi = {
  createProfile: (data: unknown) =>
    api.post<unknown>('/adopter/profile', data),

  getMyProfile: (userId: number) =>
    api.get<unknown>(`/adopter/profile?userId=${userId}`),

  verifyProfile: (id: number, passed: boolean, comment?: string) =>
    api.put<unknown>(`/adopter/profile/${id}/verify`, {
      passed,
      comment
    }),

  checkVerifiedStatus: (userId: number) =>
    api.get<boolean>(`/adopter/profile/verify-status?userId=${userId}`)
}

export const applicationApi = {
  submitApplication: (userId: number, data: unknown) =>
    api.post<unknown>(`/applications?userId=${userId}`, data),

  getMyApplications: (userId: number, current = 1, size = 10) =>
    api.get<PageResult<unknown>>(
      `/applications/mine?userId=${userId}&current=${current}&size=${size}`
    ),

  getApplicationById: (id: number) =>
    api.get<unknown>(`/applications/${id}`),

  getApplicationProgress: (id: number) =>
    api.get<unknown>(`/applications/${id}/progress`),

  reviewApplication: (id: number, passed: boolean, comment?: string) =>
    api.put<unknown>(`/applications/${id}/review?passed=${passed}${comment ? `&comment=${comment}` : ''}`),

  scheduleHomeVisit: (id: number, visitDate: string) =>
    api.put<unknown>(`/applications/${id}/schedule-visit?visitDate=${visitDate}`),

  approveApplication: (id: number, comment?: string) =>
    api.put<unknown>(`/applications/${id}/approve${comment ? `?comment=${comment}` : ''}`),

  rejectApplication: (id: number, comment: string) =>
    api.put<unknown>(`/applications/${id}/reject?comment=${comment}`),

  cancelApplication: (id: number, userId: number) =>
    api.put<unknown>(`/applications/${id}/cancel?userId=${userId}`),

  completeAdoption: (id: number) =>
    api.put<unknown>(`/applications/${id}/complete`),

  getApplicationsByShelter: (shelterId: number, current = 1, size = 10) =>
    api.get<unknown[]>(`/applications/shelter/${shelterId}?current=${current}&size=${size}`)
}

export const followUpApi = {
  createFollowUp: (applicationId: number, data: unknown) =>
    api.post<unknown>(`/applications/${applicationId}/follow-up`, data),

  getFollowUps: (applicationId: number) =>
    api.get<unknown[]>(`/applications/${applicationId}/follow-ups`)
}

export const shelterApi = {
  getAllShelters: () =>
    api.get<unknown[]>('/shelters'),

  getNearbyShelters: (latitude?: number, longitude?: number, radiusKm = 50) => {
    let url = `/shelters/nearby?radiusKm=${radiusKm}`
    if (latitude !== undefined) url += `&latitude=${latitude}`
    if (longitude !== undefined) url += `&longitude=${longitude}`
    return api.get<unknown[]>(url)
  },

  getShelterById: (id: number) =>
    api.get<unknown>(`/shelters/${id}`)
}

export const statisticsApi = {
  getStatistics: (shelterId?: number) =>
    api.get<unknown>(`/stats${shelterId ? `?shelterId=${shelterId}` : ''}`)
}

export default api
