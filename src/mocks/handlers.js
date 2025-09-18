import { rest } from 'msw';
import { dbOperations } from '../services/database';

// Helper to simulate errors
const shouldSimulateError = () => Math.random() < 0.08; // 8% error rate

// Helper to add delay
const addDelay = () => new Promise(resolve => 
  setTimeout(resolve, Math.random() * 1000 + 200)
);

export const handlers = [
  // Jobs endpoints
  rest.get('/api/jobs', async (req, res, ctx) => {
    await addDelay();
    
    try {
      const search = req.url.searchParams.get('search') || '';
      const status = req.url.searchParams.get('status') || '';
      const page = parseInt(req.url.searchParams.get('page')) || 1;
      const pageSize = parseInt(req.url.searchParams.get('pageSize')) || 10;
      const sort = req.url.searchParams.get('sort') || 'order';

      const filters = { search, status: status === 'all' ? '' : status };
      const jobs = await dbOperations.getJobs(filters);

      // Apply sorting
      if (sort === 'title') {
        jobs.sort((a, b) => a.title.localeCompare(b.title));
      } else if (sort === 'createdAt') {
        jobs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } else {
        jobs.sort((a, b) => a.order - b.order);
      }

      return res(ctx.json(jobs));
    } catch (error) {
      return res(ctx.status(500), ctx.json({ error: error.message }));
    }
  }),

  rest.get('/api/jobs/:id', async (req, res, ctx) => {
    await addDelay();
    
    try {
      const { id } = req.params;
      const job = await dbOperations.getJob(id);
      
      if (!job) {
        return res(ctx.status(404), ctx.json({ error: 'Job not found' }));
      }
      
      return res(ctx.json(job));
    } catch (error) {
      return res(ctx.status(500), ctx.json({ error: error.message }));
    }
  }),

  rest.post('/api/jobs', async (req, res, ctx) => {
    await addDelay();
    
    if (shouldSimulateError()) {
      return res(ctx.status(500), ctx.json({ error: 'Failed to create job' }));
    }
    
    try {
      const jobData = await req.json();
      const newJob = await dbOperations.createJob(jobData);
      
      return res(ctx.status(201), ctx.json(newJob));
    } catch (error) {
      return res(ctx.status(500), ctx.json({ error: error.message }));
    }
  }),

  rest.patch('/api/jobs/:id', async (req, res, ctx) => {
    await addDelay();
    
    if (shouldSimulateError()) {
      return res(ctx.status(500), ctx.json({ error: 'Failed to update job' }));
    }
    
    try {
      const { id } = req.params;
      const updates = await req.json();
      const updatedJob = await dbOperations.updateJob(id, updates);
      
      if (!updatedJob) {
        return res(ctx.status(404), ctx.json({ error: 'Job not found' }));
      }
      
      return res(ctx.json(updatedJob));
    } catch (error) {
      return res(ctx.status(500), ctx.json({ error: error.message }));
    }
  }),

  rest.patch('/api/jobs/reorder', async (req, res, ctx) => {
    await addDelay();
    
    // Simulate occasional failure for testing rollback (10% failure rate)
    if (Math.random() < 0.1) {
      return res(ctx.status(500), ctx.json({ error: 'Reorder operation failed' }));
    }
    
    try {
      const { fromOrder, toOrder } = await req.json();
      await dbOperations.reorderJobs(fromOrder, toOrder);
      
      return res(ctx.json({ success: true }));
    } catch (error) {
      return res(ctx.status(500), ctx.json({ error: error.message }));
    }
  }),

  // Assessment endpoints
  rest.get('/api/assessments/:jobId', async (req, res, ctx) => {
    await addDelay();
    
    try {
      const { jobId } = req.params;
      const assessment = await dbOperations.getAssessment(jobId);
      
      if (!assessment) {
        // Return empty assessment structure if none exists
        return res(ctx.json({
          jobId: parseInt(jobId),
          title: '',
          description: '',
          sections: []
        }));
      }
      
      return res(ctx.json(assessment));
    } catch (error) {
      return res(ctx.status(500), ctx.json({ error: error.message }));
    }
  }),

  rest.put('/api/assessments/:jobId', async (req, res, ctx) => {
    await addDelay();
    
    if (shouldSimulateError()) {
      return res(ctx.status(500), ctx.json({ error: 'Failed to save assessment' }));
    }
    
    try {
      const { jobId } = req.params;
      const assessmentData = await req.json();
      
      const savedAssessment = await dbOperations.saveAssessment(jobId, assessmentData);
      
      return res(ctx.json(savedAssessment));
    } catch (error) {
      return res(ctx.status(500), ctx.json({ error: error.message }));
    }
  }),

  rest.post('/api/assessments/:jobId/submit', async (req, res, ctx) => {
    await addDelay();
    
    if (shouldSimulateError()) {
      return res(ctx.status(500), ctx.json({ error: 'Failed to submit assessment' }));
    }
    
    try {
      const { jobId } = req.params;
      const { responses } = await req.json();
      
      return res(ctx.json({
        success: true,
        submittedAt: new Date(),
        message: 'Assessment submitted successfully'
      }));
    } catch (error) {
      return res(ctx.status(500), ctx.json({ error: error.message }));
    }
  }),
];