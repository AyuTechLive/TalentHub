import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FixedSizeList as List } from 'react-window';
import { Search, Filter, User, Mail, Calendar, Briefcase } from 'lucide-react';
import { apiService } from '../services/api';
import { dbOperations } from '../services/database';

const ITEM_HEIGHT = 80;
const CONTAINER_HEIGHT = 600;

const CandidateItem = ({ index, style, data }) => {
  const candidate = data[index];
  
  return (
    <div style={style}>
      <Link
        to={`/candidates/${candidate.id}`}
        className="block p-4 border-b border-gray-200 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <User size={20} className="text-blue-600" />
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900">{candidate.name}</h3>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span className="flex items-center">
                  <Mail size={14} className="mr-1" />
                  {candidate.email}
                </span>
                <span className="flex items-center">
                  <Calendar size={14} className="mr-1" />
                  {new Date(candidate.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <span className={`
              px-3 py-1 text-xs font-medium rounded-full
              ${candidate.stage === 'applied' ? 'bg-blue-100 text-blue-800' : ''}
              ${candidate.stage === 'screen' ? 'bg-yellow-100 text-yellow-800' : ''}
              ${candidate.stage === 'tech' ? 'bg-purple-100 text-purple-800' : ''}
              ${candidate.stage === 'offer' ? 'bg-green-100 text-green-800' : ''}
              ${candidate.stage === 'hired' ? 'bg-green-200 text-green-900' : ''}
              ${candidate.stage === 'rejected' ? 'bg-red-100 text-red-800' : ''}
            `}>
              {candidate.stage.charAt(0).toUpperCase() + candidate.stage.slice(1)}
            </span>
            {candidate.skills && candidate.skills.length > 0 && (
              <div className="text-sm text-gray-500">
                {candidate.skills.slice(0, 2).join(', ')}
                {candidate.skills.length > 2 && ` +${candidate.skills.length - 2}`}
              </div>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};

const CandidatesList = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    stage: ''
  });

  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = async () => {
    try {
      setLoading(true);
      // Load all candidates directly from database for client-side filtering
      const data = await dbOperations.getCandidates();
      setCandidates(data);
    } catch (error) {
      console.error('Error loading candidates:', error);
    } finally {
      setLoading(false);
    }
  };

  // Client-side filtering and search
  const filteredCandidates = useMemo(() => {
    return candidates.filter(candidate => {
      const matchesSearch = !filters.search || 
        candidate.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        candidate.email.toLowerCase().includes(filters.search.toLowerCase());
      
      const matchesStage = !filters.stage || candidate.stage === filters.stage;
      
      return matchesSearch && matchesStage;
    });
  }, [candidates, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const stageCounts = useMemo(() => {
    const counts = candidates.reduce((acc, candidate) => {
      acc[candidate.stage] = (acc[candidate.stage] || 0) + 1;
      return acc;
    }, {});
    
    return {
      all: candidates.length,
      ...counts
    };
  }, [candidates]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
        <span className="ml-2">Loading candidates...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Candidates ({filteredCandidates.length})
        </h1>
        <Link to="/kanban" className="btn btn-primary">
          <Briefcase size={16} />
          Kanban View
        </Link>
      </div>

      {/* Filters */}
      <div className="filters mb-6">
        <div className="form-group">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search by name or email..."
              className="form-input pl-10"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <select
            className="form-select"
            value={filters.stage}
            onChange={(e) => handleFilterChange('stage', e.target.value)}
          >
            <option value="">All Stages ({stageCounts.all})</option>
            <option value="applied">Applied ({stageCounts.applied || 0})</option>
            <option value="screen">Screening ({stageCounts.screen || 0})</option>
            <option value="tech">Technical ({stageCounts.tech || 0})</option>
            <option value="offer">Offer ({stageCounts.offer || 0})</option>
            <option value="hired">Hired ({stageCounts.hired || 0})</option>
            <option value="rejected">Rejected ({stageCounts.rejected || 0})</option>
          </select>
        </div>
      </div>

      {/* Stage Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
        {[
          { key: 'all', label: 'Total', color: 'bg-gray-100 text-gray-800' },
          { key: 'applied', label: 'Applied', color: 'bg-blue-100 text-blue-800' },
          { key: 'screen', label: 'Screening', color: 'bg-yellow-100 text-yellow-800' },
          { key: 'tech', label: 'Technical', color: 'bg-purple-100 text-purple-800' },
          { key: 'offer', label: 'Offer', color: 'bg-green-100 text-green-800' },
          { key: 'hired', label: 'Hired', color: 'bg-green-200 text-green-900' },
          { key: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-800' }
        ].map(stage => (
          <div
            key={stage.key}
            className={`p-4 rounded-lg text-center cursor-pointer transition-colors ${
              filters.stage === stage.key || (stage.key === 'all' && !filters.stage)
                ? stage.color
                : 'bg-white border border-gray-200 hover:bg-gray-50'
            }`}
            onClick={() => handleFilterChange('stage', stage.key === 'all' ? '' : stage.key)}
          >
            <div className="text-2xl font-bold">{stageCounts[stage.key] || 0}</div>
            <div className="text-sm font-medium">{stage.label}</div>
          </div>
        ))}
      </div>

      {/* Candidates List */}
      <div className="card">
        <div className="card-body p-0">
          {filteredCandidates.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <User size={48} className="mx-auto mb-4 text-gray-300" />
              <p>No candidates found.</p>
              {filters.search || filters.stage ? (
                <p className="text-sm">Try adjusting your filters.</p>
              ) : null}
            </div>
          ) : (
            <List
              height={CONTAINER_HEIGHT}
              itemCount={filteredCandidates.length}
              itemSize={ITEM_HEIGHT}
              itemData={filteredCandidates}
            >
              {CandidateItem}
            </List>
          )}
        </div>
      </div>

      {/* Results Info */}
      {filteredCandidates.length > 0 && (
        <div className="mt-4 text-sm text-gray-600 text-center">
          Showing {filteredCandidates.length} of {candidates.length} candidates
          {filters.search && (
            <span> matching "{filters.search}"</span>
          )}
          {filters.stage && (
            <span> in {filters.stage} stage</span>
          )}
        </div>
      )}
    </div>
  );
};

export default CandidatesList;