import api from './api';

export const assessmentService = {
  async submitPHQ9(responses) {
    const { data } = await api.post('/assessments/phq9', {
      responses: responses.map(Number),
    });
    return data;
  },
  async getHistory() {
    const { data } = await api.get('/assessments/history');
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/assessments/${id}`);
    return data;
  },
};
