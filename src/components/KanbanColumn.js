import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import CandidateCard from './CandidateCard';

const KanbanColumn = ({ stage, candidates }) => {
  const {
    isOver,
    setNodeRef,
  } = useDroppable({
    id: stage.id,
  });

  const style = {
    backgroundColor: isOver ? '#f0f9ff' : undefined,
    border: isOver ? '2px dashed #3b82f6' : '2px dashed transparent',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="kanban-column transition-colors"
    >
      <div className="kanban-header">
        <h3 className="font-semibold text-gray-800">{stage.title}</h3>
        <span className="kanban-count">{candidates.length}</span>
      </div>

      <div className="flex-1 space-y-3">
        <SortableContext 
          items={candidates.map(c => c.id)} 
          strategy={verticalListSortingStrategy}
        >
          {candidates.map((candidate) => (
            <CandidateCard 
              key={candidate.id} 
              candidate={candidate} 
            />
          ))}
        </SortableContext>

        {candidates.length === 0 && (
          <div className="text-center py-8 text-gray-400">
            <p className="text-sm">No candidates</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;