import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Edit, Trash2 } from 'lucide-react';

const SortableQuestion = ({ question, onEdit, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: question.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getQuestionTypeLabel = (type) => {
    const labels = {
      'single-choice': 'Single Choice',
      'multi-choice': 'Multiple Choice',
      'short-text': 'Short Text',
      'long-text': 'Long Text',
      'numeric': 'Numeric',
      'file': 'File Upload'
    };
    return labels[type] || type;
  };

  const renderQuestionPreview = () => {
    switch (question.type) {
      case 'single-choice':
        return (
          <div className="mt-2">
            {question.options?.slice(0, 3).map((option, index) => (
              <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                <input type="radio" disabled className="opacity-50" />
                <span>{option}</span>
              </div>
            ))}
            {question.options?.length > 3 && (
              <div className="text-xs text-gray-500 mt-1">
                +{question.options.length - 3} more options
              </div>
            )}
          </div>
        );
      
      case 'multi-choice':
        return (
          <div className="mt-2">
            {question.options?.slice(0, 3).map((option, index) => (
              <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                <input type="checkbox" disabled className="opacity-50" />
                <span>{option}</span>
              </div>
            ))}
            {question.options?.length > 3 && (
              <div className="text-xs text-gray-500 mt-1">
                +{question.options.length - 3} more options
              </div>
            )}
          </div>
        );
      
      case 'short-text':
        return (
          <div className="mt-2">
            <input 
              type="text" 
              disabled 
              className="form-input opacity-50 w-full max-w-md" 
              placeholder="Short text answer..."
            />
            {question.maxLength && (
              <div className="text-xs text-gray-500 mt-1">
                Max {question.maxLength} characters
              </div>
            )}
          </div>
        );
      
      case 'long-text':
        return (
          <div className="mt-2">
            <textarea 
              disabled 
              className="form-textarea opacity-50 w-full max-w-md" 
              rows={3}
              placeholder="Long text answer..."
            />
            {question.maxLength && (
              <div className="text-xs text-gray-500 mt-1">
                Max {question.maxLength} characters
              </div>
            )}
          </div>
        );
      
      case 'numeric':
        return (
          <div className="mt-2">
            <input 
              type="number" 
              disabled 
              className="form-input opacity-50 w-32" 
              placeholder="Number..."
            />
            {(question.min !== undefined || question.max !== undefined) && (
              <div className="text-xs text-gray-500 mt-1">
                Range: {question.min || 0} - {question.max || '∞'}
              </div>
            )}
          </div>
        );
      
      case 'file':
        return (
          <div className="mt-2">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center text-gray-500 opacity-50">
              <div className="text-sm">Choose file to upload</div>
              {question.acceptedTypes && (
                <div className="text-xs mt-1">
                  Accepted: {question.acceptedTypes.join(', ')}
                </div>
              )}
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        question-item border border-gray-200 rounded-lg bg-white
        ${isDragging ? 'opacity-50 shadow-lg' : ''}
      `}
    >
      <div className="question-header">
        <div className="flex items-center space-x-3">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
          >
            <GripVertical size={16} />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-blue-600">
                {getQuestionTypeLabel(question.type)}
              </span>
              {question.required && (
                <span className="text-xs text-red-500">Required</span>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={onEdit}
              className="btn btn-sm btn-ghost text-blue-600 hover:text-blue-800"
              title="Edit Question"
            >
              <Edit size={14} />
            </button>
            <button
              onClick={onDelete}
              className="btn btn-sm btn-ghost text-red-600 hover:text-red-800"
              title="Delete Question"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
      
      <div className="question-body">
        <div className="font-medium text-gray-900 mb-2">
          {question.question}
        </div>
        {renderQuestionPreview()}
      </div>
    </div>
  );
};

export default SortableQuestion;