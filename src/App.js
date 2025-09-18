import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DndContext } from '@dnd-kit/core';
import Layout from './components/Layout';
import JobsBoard from './pages/JobsBoard';
import JobDetail from './pages/JobDetail';
import CandidatesList from './pages/CandidatesList';
import CandidateDetail from './pages/CandidateDetail';
import KanbanBoard from './pages/KanbanBoard';
import AssessmentBuilder from './pages/AssessmentBuilder';
import AssessmentForm from './pages/AssessmentForm';
import { initializeDatabase } from './services/database';
import './styles/globals.css';

function App() {
  useEffect(() => {
    // Initialize database and MSW on app start
    const initialize = async () => {
      try {
        await initializeDatabase();
        
        // Initialize MSW
        const { worker } = await import('./mocks/browser');
        await worker.start({
          onUnhandledRequest: 'bypass',
        });
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    };

    initialize();
  }, []);

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/jobs" replace />} />
            <Route path="jobs" element={<JobsBoard />} />
            <Route path="jobs/:jobId" element={<JobDetail />} />
            <Route path="candidates" element={<CandidatesList />} />
            <Route path="candidates/:id" element={<CandidateDetail />} />
            <Route path="kanban" element={<KanbanBoard />} />
            <Route path="assessments/:jobId" element={<AssessmentBuilder />} />
            <Route path="assessments/:jobId/form" element={<AssessmentForm />} />
          </Route>
        </Routes>
      </div>
    </Router>
  );
}

export default App;