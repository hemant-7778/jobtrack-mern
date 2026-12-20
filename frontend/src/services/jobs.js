import axios from 'axios'
import api from './api.js'

export function getJobs(params = {}, signal) {
  return api.get('/', { params, signal }).then((response) => response.data)
}

export function getJobStats(signal) {
  return api.get('/stats', { signal }).then((response) => response.data)
}

export function createJob(payload) {
  return api.post('/', payload).then((response) => response.data)
}

export function getJobById(id, signal) {
  return api.get(`/${encodeURIComponent(id)}`, { signal }).then((response) => response.data)
}

export function updateJob(id, payload) {
  return api.put(`/${encodeURIComponent(id)}`, payload).then((response) => response.data)
}

export function deleteJob(id) {
  return api.delete(`/${id}`).then((response) => response.data)
}

export function getRequestError(error) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message || 'Unable to load job applications.'
  }
  return error instanceof Error ? error.message : 'Unable to load job applications.'
}
