import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export const chatWithAI = (message, history) => axios.post(`${API_URL}/chat`, { message, history });
export const getDashboardStats = () => axios.get(`${API_URL}/dashboard/stats`);
export const getKnowledgeGraph = () => axios.get(`${API_URL}/knowledge-graph`);
export const recommendPath = (profile) => axios.post(`${API_URL}/recommend-path`, profile);
