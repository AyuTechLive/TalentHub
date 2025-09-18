import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DndContext, DragOverlay, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Users, ArrowLeft } from 'lucide-react';
import KanbanColumn from '../components/KanbanColumn';
import CandidateCard from '../components/CandidateCard';
import { dbOperations } from '../services/database';

const STAGES = [
  { id: 'applied', title: 'Applied', color: 'bg-blue-100' },
  { id: 'screen', title: 'Screening', color: 'bg-yellow-100' },
  { id: 'tech', title: 'Technical', color: 'bg-purple-100' },
  { id: 'offer', title: 'Offer', color: 'bg-green-100' },
  { id: 'hired', title: 'Hired', color: 'bg-green-200' },
  { id: 'rejected', title: 'Rejected', color: 'bg-red-100' }
];

const KanbanBoard = () => {
  const [candidatesByStage, setCandidatesByStage] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeCandidate, setActiveCandidate] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = async () => {
    try {
      setLoading(true);
      const candidates = await dbOperations.getCandidates();
      
      // Group candidates by stage
      const grouped = candidates.reduce((acc, candidate) => {
        const stage = candidate.stage;
        if (!acc[stage]) {
          acc[stage] = [];
        }
        acc[stage].push(candidate);
        return acc;
      }, {});

      // Ensure all stages have arrays
      STAGES.forEach(stage => {
        if (!grouped[stage.id]) {
          grouped[stage.id] = [];
        }
      });

      setCandidatesByStage(grouped);
    } catch (error) {
      console.error('Error loading candidates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (event) => {
    const { active } = event;
    const candidate = findCandidate(active.id);
    setActiveCandidate(candidate);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveCandidate(null);

    if (!over) return;

    const activeCandidate = findCandidate(active.id);
    const overStage = over.id;

    if (!activeCandidate || activeCandidate.stage === overStage) return;

    // Optimistic update
    const newCandidatesByStage = { ...candidatesByStage };
    
    // Remove from old stage
    newCandidatesByStage[activeCandidate.stage] = newCandidatesByStage[activeCandidate.stage].filter(
      c => c.id !== activeCandidate.id
    );
    
    // Add to new stage
    const updatedCandidate = { ...activeCandidate, stage: overStage };
    newCandidatesByStage[overStage] = [...newCandidatesByStage[overStage], updatedCandidate];
    
    setCandidatesByStage(newCandidatesByStage);

    try {
      // Update in database
      await dbOperations.updateCandidateStage(
        activeCandidate.id, 
        overStage, 
        `Moved from ${activeCandidate.stage} to ${overStage} via Kanban`
      );
    } catch (error) {
      console.error('Error updating candidate stage:', error);
      // Rollback on error
      await loadCandidates();
      alert('Failed to update candidate stage');
    }
  };

  const findCandidate = (id) => {
    for (const stage of STAGES) {
      const candidate = candidatesByStage[stage.id]?.find(c => c.id === parseInt(id));
      if (candidate) return candidate;
    }
    return null;
  };

  const getTotalCount = () => {
    return Object.values(candidatesByStage).reduce((total, candidates) => total + candidates.length, 0);
  };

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
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Link to="/candidates" className="btn btn-ghost">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Kanban Board</h1>
            <p className="text-gray-600">{getTotalCount()} candidates across all stages</p>
          </div>
        </div>
        <Link to="/candidates" className="btn btn-primary">
          <Users size={16} />
          List View
        </Link>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="kanban-board">
          {STAGES.map((stage) => (
            <KanbanColumn
              key={stage.id}
              stage={stage}
              candidates={candidatesByStage[stage.id] || []}
            />
          ))}
        </div>

        <DragOverlay>
          {activeCandidate ? (
            <CandidateCard candidate={activeCandidate} isDragging />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

export default KanbanBoard;