import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, User, Mail, Phone, Calendar, Briefcase, Clock, MessageCircle, Plus, AtSign } from 'lucide-react';
import { apiService } from '../services/api';
import { dbOperations } from '../services/database';

const CandidateDetail = () => {
  const { id } = useParams();
  const [candidate, setCandidate] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [mentionSuggestions] = useState([
    'John Smith', 'Sarah Johnson', 'Mike Chen', 'Lisa Davis', 'Tom Wilson'
  ]);

  useEffect(() => {
    loadCandidateData();
  }, [id]);

  const loadCandidateData = async () => {
    try {
      setLoading(true);
      
      // Load candidate
      const candidateData = await dbOperations.getCandidate(id);
      setCandidate(candidateData);
      
      // Load timeline
      const timelineData = await dbOperations.getCandidateTimeline(id);
      setTimeline(timelineData);
      
      // Load associated job
      if (candidateData?.jobId) {
        const jobData = await dbOperations.getJob(candidateData.jobId);
        setJob(jobData);
      }
    } catch (error) {
      console.error('Error loading candidate data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStageChange = async (newStage) => {
    try {
      await dbOperations.updateCandidateStage(id, newStage, `Stage changed to ${newStage}`);
      await loadCandidateData(); // Reload to get updated timeline
    } catch (error) {
      console.error('Error updating stage:', error);
      alert('Failed to update stage');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    try {
      // In a real app, this would add a note to the database
      // For now, we'll simulate by adding a timeline entry
      await dbOperations.candidateTimeline.add({
        candidateId: parseInt(id),
        fromStage: candidate.stage,
        toStage: candidate.stage,
        timestamp: new Date(),
        notes: noteText,
        type: 'note'
      });
      
      setNoteText('');
      setShowNoteForm(false);
      await loadCandidateData();
    } catch (error) {
      console.error('Error adding note:', error);
      alert('Failed to add note');
    }
  };

  const renderMentions = (text) => {
    if (!text) return text;
    
    // Simple @mention rendering (just for display)
    return text.replace(/@(\w+)/g, '<span class="text-blue-600 bg-blue-100 px-1 rounded">@$1</span>');
  };

  const getStageColor = (stage) => {
    const colors = {
      applied: 'bg-blue-100 text-blue-800',
      screen: 'bg-yellow-100 text-yellow-800',
      tech: 'bg-purple-100 text-purple-800',
      offer: 'bg-green-100 text-green-800',
      hired: 'bg-green-200 text-green-900',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[stage] || 'bg-gray-100 text-gray-800';
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return '1 day ago';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    return new Date(date).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
        <span className="ml-2">Loading candidate...</span>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Candidate not found.</p>
        <Link to="/candidates" className="btn btn-primary mt-4">
          <ArrowLeft size={16} />
          Back to Candidates
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Link to="/candidates" className="btn btn-ghost">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{candidate.name}</h1>
            <p className="text-gray-600">Candidate Profile</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <select
            value={candidate.stage}
            onChange={(e) => handleStageChange(e.target.value)}
            className={`form-select ${getStageColor(candidate.stage)} border-0 font-medium`}
          >
            <option value="applied">Applied</option>
            <option value="screen">Screening</option>
            <option value="tech">Technical</option>
            <option value="offer">Offer</option>
            <option value="hired">Hired</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Candidate Info */}
        <div className="lg:col-span-1">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Contact Information</h3>
            </div>
            <div className="card-body space-y-4">
              <div className="flex items-center space-x-3">
                <User size={20} className="text-gray-400" />
                <div>
                  <p className="font-medium">{candidate.name}</p>
                  <p className="text-sm text-gray-600">Full Name</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Mail size={20} className="text-gray-400" />
                <div>
                  <p className="font-medium">{candidate.email}</p>
                  <p className="text-sm text-gray-600">Email</p>
                </div>
              </div>
              
              {candidate.phone && (
                <div className="flex items-center space-x-3">
                  <Phone size={20} className="text-gray-400" />
                  <div>
                    <p className="font-medium">{candidate.phone}</p>
                    <p className="text-sm text-gray-600">Phone</p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-3">
                <Calendar size={20} className="text-gray-400" />
                <div>
                  <p className="font-medium">{new Date(candidate.createdAt).toLocaleDateString()}</p>
                  <p className="text-sm text-gray-600">Applied Date</p>
                </div>
              </div>
              
              {job && (
                <div className="flex items-center space-x-3">
                  <Briefcase size={20} className="text-gray-400" />
                  <div>
                    <Link 
                      to={`/jobs/${job.id}`}
                      className="font-medium text-blue-600 hover:text-blue-800"
                    >
                      {job.title}
                    </Link>
                    <p className="text-sm text-gray-600">Applied Position</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Skills */}
          {candidate.skills && candidate.skills.length > 0 && (
            <div className="card mt-6">
              <div className="card-header">
                <h3 className="card-title">Skills</h3>
              </div>
              <div className="card-body">
                <div className="flex flex-wrap gap-2">
                  {candidate.skills.map((skill, index) => (
                    <span key={index} className="tag tag-primary">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Experience */}
          {candidate.experience && (
            <div className="card mt-6">
              <div className="card-header">
                <h3 className="card-title">Experience</h3>
              </div>
              <div className="card-body">
                <p className="text-lg font-semibold">{candidate.experience} years</p>
                <p className="text-sm text-gray-600">Professional Experience</p>
              </div>
            </div>
          )}
        </div>

        {/* Timeline */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h3 className="card-title">Activity Timeline</h3>
                <button
                  onClick={() => setShowNoteForm(!showNoteForm)}
                  className="btn btn-sm btn-primary"
                >
                  <Plus size={16} />
                  Add Note
                </button>
              </div>
            </div>
            <div className="card-body">
              {/* Add Note Form */}
              {showNoteForm && (
                <form onSubmit={handleAddNote} className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <textarea
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add a note... (Use @mentions for team members)"
                    className="form-textarea mb-3"
                    rows={3}
                  />
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      <AtSign size={14} className="inline mr-1" />
                      Available: {mentionSuggestions.join(', ')}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowNoteForm(false);
                          setNoteText('');
                        }}
                        className="btn btn-sm btn-ghost"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-sm btn-primary">
                        Add Note
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Timeline Items */}
              <div className="space-y-4">
                {timeline.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No activity recorded yet.</p>
                ) : (
                  timeline.map((item, index) => (
                    <div key={index} className="flex space-x-4">
                      <div className="flex-shrink-0">
                        <div className={`
                          w-10 h-10 rounded-full flex items-center justify-center
                          ${item.type === 'note' ? 'bg-blue-100' : 'bg-green-100'}
                        `}>
                          {item.type === 'note' ? (
                            <MessageCircle size={16} className="text-blue-600" />
                          ) : (
                            <Clock size={16} className="text-green-600" />
                          )}
                        </div>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          {item.type === 'note' ? (
                            <p className="text-sm font-medium text-gray-900">Note added</p>
                          ) : (
                            <p className="text-sm font-medium text-gray-900">
                              Stage changed from <span className="text-blue-600">{item.fromStage}</span> to <span className="text-green-600">{item.toStage}</span>
                            </p>
                          )}
                          <span className="text-xs text-gray-500">{formatTimeAgo(item.timestamp)}</span>
                        </div>
                        
                        {item.notes && (
                          <div 
                            className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg"
                            dangerouslySetInnerHTML={{ __html: renderMentions(item.notes) }}
                          />
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDetail;