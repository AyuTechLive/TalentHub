import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Link } from 'react-router-dom';
import { GripVertical, Edit, Archive, ArchiveRestore, ClipboardList } from 'lucide-react';

const SortableJobItem = ({ job, onEdit, onArchive, disabled }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: job.id,
    disabled: disabled
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-lg
        ${isDragging ? 'opacity-50' : ''}
        ${disabled ? 'opacity-50' : ''}
      `}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
      >
        <GripVertical size={20} />
      </div>

      {/* Job Info */}
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-2">
          <Link
            to={`/jobs/${job.id}`}
            className="text-lg font-semibold text-gray-900 hover:text-blue-600"
          >
            {job.title}
          </Link>
          <span className={`
            px-2 py-1 text-xs font-medium rounded-full
            ${job.status === 'active' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-gray-100 text-gray-800'
            }
          `}>
            {job.status}
          </span>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>Order: {job.order}</span>
          <span>•</span>
          <span>Created: {new Date(job.createdAt).toLocaleDateString()}</span>
          {job.tags && job.tags.length > 0 && (
            <>
              <span>•</span>
              <div className="flex flex-wrap gap-1">
                {job.tags.slice(0, 3).map((tag, index) => (
                  <span key={index} className="tag tag-primary">
                    {tag}
                  </span>
                ))}
                {job.tags.length > 3 && (
                  <span className="text-gray-500">+{job.tags.length - 3} more</span>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Link
          to={`/assessments/${job.id}`}
          className="btn btn-sm btn-ghost"
          title="Assessment"
        >
          <ClipboardList size={16} />
        </Link>
        
        <button
          onClick={() => onEdit(job)}
          className="btn btn-sm btn-ghost"
          title="Edit"
        >
          <Edit size={16} />
        </button>
        
        <button
          onClick={() => onArchive(job.id, job.status)}
          className="btn btn-sm btn-ghost"
          title={job.status === 'active' ? 'Archive' : 'Unarchive'}
        >
          {job.status === 'active' ? (
            <Archive size={16} />
          ) : (
            <ArchiveRestore size={16} />
          )}
        </button>
      </div>
    </div>
  );
};

export default SortableJobItem;