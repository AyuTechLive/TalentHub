import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Edit, Archive, ArchiveRestore, Users, ClipboardList, Calendar, Tag } from 'lucide-react';
import { dbOperations } from '../services/database';
import { apiService } from '../services/api';
import JobModal from '../components/JobModal';

const JobDetail = () => {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showJobModal, setShowJobModal] = useState(false);

  useEffect(() => {
    loadJobData();
  }, [jobId]);

  const loadJobData = async () => {
    try {
      setLoading(true);
      
      // Load job details
      const jobData = await dbOperations.getJob(jobId);
      setJob(jobData);
      
      // Load candidates for this job
      const allCandidates = await dbOperations.getCandidates();
      const jobCandidates = allCandidates.filter(c => c.jobId === parseInt(jobId));
      setCandidates(jobCandidates);
      
    } catch (error) {
      console.error('Error loading job data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateJob = async (jobData) => {
    try {
      await apiService.updateJob(jobId, jobData);
      await loadJobData();
      setShowJobModal(false);
    } catch (error) {
      console.error('Error updating job:', error);
      alert('Failed to update job');
    }
  };

  const handleArchiveJob = async () => {
    try {
      const newStatus = job.status === 'active' ? 'archived' : 'active';
      await apiService.updateJob(jobId, { status: newStatus });
      await loadJobData();
    } catch (error) {
      console.error('Error updating job status:', error);
      alert('Failed to update job status');
    }
  };

  const getCandidatesByStage = () => {
    const stages = ['applied', 'screen', 'tech', 'offer', 'hired', 'rejected'];
    return stages.reduce((acc, stage) => {
      acc[stage] = candidates.filter(c => c.stage === stage);
      return acc;
    }, {});
  };

  const getStageColor = (stage) => {
    const colors = {
      applied: 'text-blue-600',
      screen: 'text-yellow-600',
      tech: 'text-purple-600',
      offer: 'text-green-600',
      hired: 'text-green-700',
      rejected: 'text-red-600'
    };
    return colors[stage] || 'text-gray-600';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
        <span className="ml-2">Loading job...</span>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Job not found.</p>
        <Link to="/jobs" className="btn btn-primary mt-4">
          <ArrowLeft size={16} />
          Back to Jobs
        </Link>
      </div>
    );
  }

  const candidatesByStage = getCandidatesByStage();

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Link to="/jobs" className="btn btn-ghost">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
              <span className={`
                px-3 py-1 text-sm font-medium rounded-full
                ${job.status === 'active' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
                }
              `}>
                {job.status}
              </span>
            </div>
            <p className="text-gray-600">/{job.slug}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Link
            to={`/assessments/${jobId}`}
            className="btn btn-secondary"
          >
            <ClipboardList size={16} />
            Assessment
          </Link>
          
          <button
            onClick={() => setShowJobModal(true)}
            className="btn btn-secondary"
          >
            <Edit size={16} />
            Edit
          </button>
          
          <button
            onClick={handleArchiveJob}
            className={`btn ${job.status === 'active' ? 'btn-ghost' : 'btn-success'}`}
          >
            {job.status === 'active' ? (
              <>
                <Archive size={16} />
                Archive
              </>
            ) : (
              <>
                <ArchiveRestore size={16} />
                Unarchive
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Job Details */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Job Description</h3>
            </div>
            <div className="card-body">
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">About this role</h4>
                  <p className="text-gray-700 whitespace-pre-line">{job.description}</p>
                </div>
                
                {job.requirements && job.requirements.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Requirements</h4>
                    <ul className="list-disc list-inside space-y-2">
                      {job.requirements.map((requirement, index) => (
                        <li key={index} className="text-gray-700">{requirement}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {job.tags && job.tags.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Skills & Technologies</h4>
                    <div className="flex flex-wrap gap-2">
                      {job.tags.map((tag, index) => (
                        <span key={index} className="tag tag-primary">
                          <Tag size={12} className="mr-1" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center space-x-6 text-sm text-gray-600">
                    <span className="flex items-center">
                      <Calendar size={16} className="mr-2" />
                      Created: {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center">
                      <Calendar size={16} className="mr-2" />
                      Updated: {new Date(job.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Candidates Summary */}
        <div className="lg:col-span-1">
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h3 className="card-title">Candidates</h3>
                <span className="text-sm text-gray-600">{candidates.length} total</span>
              </div>
            </div>
            <div className="card-body">
              <div className="space-y-4">
                {Object.entries(candidatesByStage).map(([stage, stageCandidates]) => (
                  <div key={stage} className="flex items-center justify-between">
                    <span className={`font-medium capitalize ${getStageColor(stage)}`}>
                      {stage}
                    </span>
                    <span className="text-gray-900 font-semibold">
                      {stageCandidates.length}
                    </span>
                  </div>
                ))}
              </div>
              
              {candidates.length > 0 && (
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <Link 
                    to="/candidates" 
                    className="btn btn-ghost w-full"
                  >
                    <Users size={16} />
                    View All Candidates
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Recent Candidates */}
          {candidates.length > 0 && (
            <div className="card mt-6">
              <div className="card-header">
                <h3 className="card-title">Recent Candidates</h3>
              </div>
              <div className="card-body">
                <div className="space-y-3">
                  {candidates
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .slice(0, 5)
                    .map((candidate) => (
                      <Link
                        key={candidate.id}
                        to={`/candidates/${candidate.id}`}
                        className="block p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{candidate.name}</p>
                            <p className="text-sm text-gray-600">{candidate.email}</p>
                          </div>
                          <span className={`
                            px-2 py-1 text-xs font-medium rounded-full
                            ${candidate.stage === 'applied' ? 'bg-blue-100 text-blue-800' : ''}
                            ${candidate.stage === 'screen' ? 'bg-yellow-100 text-yellow-800' : ''}
                            ${candidate.stage === 'tech' ? 'bg-purple-100 text-purple-800' : ''}
                            ${candidate.stage === 'offer' ? 'bg-green-100 text-green-800' : ''}
                            ${candidate.stage === 'hired' ? 'bg-green-200 text-green-900' : ''}
                            ${candidate.stage === 'rejected' ? 'bg-red-100 text-red-800' : ''}
                          `}>
                            {candidate.stage}
                          </span>
                        </div>
                      </Link>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Job Modal */}
      {showJobModal && (
        <JobModal
          job={job}
          onClose={() => setShowJobModal(false)}
          onSave={handleUpdateJob}
        />
      )}
    </div>
  );
};

export default JobDetail;