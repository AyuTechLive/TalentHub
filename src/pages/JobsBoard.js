import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, Search, Filter, Archive, ArchiveRestore, Edit, GripVertical, ClipboardList } from 'lucide-react';
import SortableJobItem from '../components/SortableJobItem';
import JobModal from '../components/JobModal';
import { apiService } from '../services/api';

const JobsBoard = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all'
  });
  const [showJobModal, setShowJobModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [sortBy, setSortBy] = useState('order');
  const [isReordering, setIsReordering] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    applyFiltersAndPagination();
  }, [jobs, filters, currentPage, sortBy]);

  const loadJobs = async () => {
    try {
      setLoading(true);
      const data = await apiService.getJobs(filters);
      setJobs(data);
    } catch (error) {
      console.error('Error loading jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndPagination = () => {
    let filtered = [...jobs];

    // Apply search filter
    if (filters.search) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        job.tags.some(tag => tag.toLowerCase().includes(filters.search.toLowerCase()))
      );
    }

    // Apply status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(job => job.status === filters.status);
    }

    // Apply sorting
    if (sortBy === 'order') {
      filtered.sort((a, b) => a.order - b.order);
    } else if (sortBy === 'title') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'createdAt') {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    setFilteredJobs(filtered);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    
    if (!over) return;
    
    if (active.id !== over.id) {
      const oldIndex = jobs.findIndex(job => job.id === active.id);
      const newIndex = jobs.findIndex(job => job.id === over.id);
      
      if (oldIndex === -1 || newIndex === -1) return;
      
      const reorderedJobs = arrayMove(jobs, oldIndex, newIndex);
      
      // Optimistic update
      const updatedJobs = reorderedJobs.map((job, index) => ({
        ...job,
        order: index + 1
      }));
      setJobs(updatedJobs);
      setIsReordering(true);
      
      try {
        await apiService.reorderJobs(jobs[oldIndex].order, jobs[newIndex].order);
        await loadJobs(); // Reload to get consistent state
      } catch (error) {
        console.error('Reorder failed, rolling back:', error);
        // Rollback on failure
        setJobs([...jobs]);
        alert('Failed to reorder jobs. Please try again.');
      } finally {
        setIsReordering(false);
      }
    }
  };

  const handleCreateJob = async (jobData) => {
    try {
      await apiService.createJob(jobData);
      await loadJobs();
      setShowJobModal(false);
    } catch (error) {
      console.error('Error creating job:', error);
      alert('Failed to create job');
    }
  };

  const handleUpdateJob = async (jobData) => {
    try {
      await apiService.updateJob(editingJob.id, jobData);
      await loadJobs();
      setShowJobModal(false);
      setEditingJob(null);
    } catch (error) {
      console.error('Error updating job:', error);
      alert('Failed to update job');
    }
  };

  const handleArchiveJob = async (jobId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'archived' : 'active';
      await apiService.updateJob(jobId, { status: newStatus });
      await loadJobs();
    } catch (error) {
      console.error('Error updating job status:', error);
      alert('Failed to update job status');
    }
  };

  const handleEditJob = (job) => {
    setEditingJob(job);
    setShowJobModal(true);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const paginatedJobs = filteredJobs.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const totalPages = Math.ceil(filteredJobs.length / pageSize);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
        <span className="ml-2">Loading jobs...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Jobs Board</h1>
        <button
          onClick={() => setShowJobModal(true)}
          className="btn btn-primary"
        >
          <Plus size={16} />
          Create Job
        </button>
      </div>

      {/* Filters */}
      <div className="filters">
        <div className="form-group">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search jobs..."
              className="form-input pl-10"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <select
            className="form-select"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="form-group">
          <select
            className="form-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="order">Order</option>
            <option value="title">Title</option>
            <option value="createdAt">Created Date</option>
          </select>
        </div>
      </div>

      {/* Jobs List */}
      <div className="card">
        <div className="card-body">
          {paginatedJobs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No jobs found. {filters.search || filters.status !== 'all' ? 'Try adjusting your filters.' : 'Create your first job!'}
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={paginatedJobs.map(job => job.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2">
                  {paginatedJobs.map((job) => (
                    <SortableJobItem
                      key={job.id}
                      job={job}
                      onEdit={handleEditJob}
                      onArchive={handleArchiveJob}
                      disabled={isReordering}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="btn btn-ghost"
          >
            Previous
          </button>
          
          <span className="pagination-info">
            Page {currentPage} of {totalPages} ({filteredJobs.length} jobs)
          </span>
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="btn btn-ghost"
          >
            Next
          </button>
        </div>
      )}

      {/* Job Modal */}
      {showJobModal && (
        <JobModal
          job={editingJob}
          onClose={() => {
            setShowJobModal(false);
            setEditingJob(null);
          }}
          onSave={editingJob ? handleUpdateJob : handleCreateJob}
        />
      )}
    </div>
  );
};

export default JobsBoard;