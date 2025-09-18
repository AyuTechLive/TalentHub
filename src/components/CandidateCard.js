import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Link } from 'react-router-dom';
import { User, Calendar, Mail } from 'lucide-react';

const CandidateCard = ({ candidate, isDragging = false }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: candidate.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`kanban-card ${isDragging ? 'shadow-lg' : ''}`}
    >
      <Link 
        to={`/candidates/${candidate.id}`}
        className="block"
        onClick={(e) => {
          // Prevent navigation during drag
          if (isDragging) {
            e.preventDefault();
          }
        }}
      >
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
            <User size={14} className="text-blue-600" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="candidate-name truncate">{candidate.name}</div>
            <div className="candidate-email text-xs truncate mb-2">{candidate.email}</div>
            
            {candidate.skills && candidate.skills.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {candidate.skills.slice(0, 2).map((skill, index) => (
                  <span 
                    key={index} 
                    className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded"
                  >
                    {skill}
                  </span>
                ))}
                {candidate.skills.length > 2 && (
                  <span className="text-xs text-gray-500">
                    +{candidate.skills.length - 2}
                  </span>
                )}
              </div>
            )}
            
            <div className="flex items-center text-xs text-gray-500">
              <Calendar size={12} className="mr-1" />
              {new Date(candidate.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default CandidateCard;