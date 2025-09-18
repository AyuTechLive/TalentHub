// API Service Layer - interfaces with MSW and database
import { dbOperations } from './database';

const BASE_URL = '/api';

// Simulate network delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

class ApiService {
  async request(url, options = {}) {
    // Add artificial delay
    await delay(Math.random() * 1000 + 200);
    
    const response = await fetch(`${BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Jobs API
  async getJobs(params = {}) {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });

    const queryString = searchParams.toString();
    return this.request(`/jobs${queryString ? `?${queryString}` : ''}`);
  }

  async getJob(id) {
    return this.request(`/jobs/${id}`);
  }

  async createJob(jobData) {
    return this.request('/jobs', {
      method: 'POST',
      body: JSON.stringify(jobData),
    });
  }

  async updateJob(id, updates) {
    return this.request(`/jobs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async reorderJobs(fromOrder, toOrder) {
    return this.request(`/jobs/reorder`, {
      method: 'PATCH',
      body: JSON.stringify({ fromOrder, toOrder }),
    });
  }

  // Candidates API
  async getCandidates(params = {}) {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });

    const queryString = searchParams.toString();
    return this.request(`/candidates${queryString ? `?${queryString}` : ''}`);
  }

  async getCandidate(id) {
    return this.request(`/candidates/${id}`);
  }

  async createCandidate(candidateData) {
    return this.request('/candidates', {
      method: 'POST',
      body: JSON.stringify(candidateData),
    });
  }

  async updateCandidate(id, updates) {
    return this.request(`/candidates/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async getCandidateTimeline(id) {
    return this.request(`/candidates/${id}/timeline`);
  }

  // Assessments API
  async getAssessment(jobId) {
    return this.request(`/assessments/${jobId}`);
  }

  async saveAssessment(jobId, assessmentData) {
    return this.request(`/assessments/${jobId}`, {
      method: 'PUT',
      body: JSON.stringify(assessmentData),
    });
  }

  async submitAssessment(jobId, responses) {
    return this.request(`/assessments/${jobId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ responses }),
    });
  }
}

export const apiService = new ApiService();