import axios from 'axios'

export async function fetchLabs() {
  const response = await axios.get('/api/labs', { timeout: 8000 })
  return response.data
}
