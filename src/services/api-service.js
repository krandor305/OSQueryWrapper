import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Fetch all queries with optional filters
async function getQueries(filters = {}) {
  try {
    const response = await apiClient.get('/queries', { params: filters });
    return response.data;
  } catch (error) {
    console.error('Error fetching queries:', error);
    throw error;
  }
}

// Fetch a specific query by ID
async function getQueryById(queryId) {
  try {
    const response = await apiClient.get(`/query/${queryId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching query:', error);
    throw error;
  }
}

export {
  getQueries,
  getQueryById,
};
