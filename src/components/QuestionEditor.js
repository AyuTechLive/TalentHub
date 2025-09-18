import React, { useState, useEffect } from 'react';
import { X, Plus, Minus } from 'lucide-react';

const QUESTION_TYPES = [
  { value: 'single-choice', label: 'Single Choice' },
  { value: 'multi-choice', label: 'Multiple Choice' },
  { value: 'short-text', label: 'Short Text' },
  { value: 'long-text', label: 'Long Text' },
  { value: 'numeric', label: 'Numeric' },
  { value: 'file', label: 'File Upload' }
];

const QuestionEditor = ({ question, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    type: 'single-choice',
    question: '',
    required: true,
    options: [''],
    maxLength: 100,
    min: 0,
    max: 100,
    acceptedTypes: ['.pdf', '.doc', '.docx'],
    conditional: null
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (question) {
      setFormData({
        type: question.type || 'single-choice',
        question: question.question || '',
        required: question.required !== undefined ? question.required : true,
        options: question.options || [''],
        maxLength: question.maxLength || 100,
        min: question.min || 0,
        max: question.max || 100,
        acceptedTypes: question.acceptedTypes || ['.pdf', '.doc', '.docx'],
        conditional: question.conditional || null
      });
    }
  }, [question]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const addOption = () => {
    setFormData(prev => ({
      ...prev,
      options: [...prev.options, '']
    }));
  };

  const removeOption = (index) => {
    if (formData.options.length > 1) {
      setFormData(prev => ({
        ...prev,
        options: prev.options.filter((_, i) => i !== index)
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.question.trim()) {
      newErrors.question = 'Question is required';
    }

    if (['single-choice', 'multi-choice'].includes(formData.type)) {
      const validOptions = formData.options.filter(opt => opt.trim());
      if (validOptions.length < 2) {
        newErrors.options = 'At least 2 options are required';
      }
    }

    if (formData.type === 'numeric') {
      if (formData.min >= formData.max) {
        newErrors.range = 'Minimum value must be less than maximum value';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    // Clean up data based on question type
    const cleanedData = { ...formData };
    
    if (!['single-choice', 'multi-choice'].includes(formData.type)) {
      delete cleanedData.options;
    } else {
      cleanedData.options = formData.options.filter(opt => opt.trim());
    }

    if (!['short-text', 'long-text'].includes(formData.type)) {
      delete cleanedData.maxLength;
    }

    if (formData.type !== 'numeric') {
      delete cleanedData.min;
      delete cleanedData.max;
    }

    if (formData.type !== 'file') {
      delete cleanedData.acceptedTypes;
    }

    onSave(cleanedData);
  };

  const renderTypeSpecificFields = () => {
    switch (formData.type) {
      case 'single-choice':
      case 'multi-choice':
        return (
          <div className="form-group">
            <label className="form-label">Options</label>
            <div className="space-y-2">
              {formData.options.map((option, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    className="form-input flex-1"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}...`}
                  />
                  {formData.options.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeOption(index)}
                      className="btn btn-sm btn-ghost text-red-600"
                    >
                      <Minus size={16} />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addOption}
                className="btn btn-sm btn-ghost text-blue-600"
              >
                <Plus size={16} />
                Add Option
              </button>
            </div>
            {errors.options && (
              <p className="text-red-500 text-sm mt-1">{errors.options}</p>
            )}
          </div>
        );

      case 'short-text':
      case 'long-text':
        return (
          <div className="form-group">
            <label className="form-label">Maximum Length</label>
            <input
              type="number"
              className="form-input"
              value={formData.maxLength}
              onChange={(e) => handleChange('maxLength', parseInt(e.target.value) || 0)}
              min="1"
              max="10000"
            />
            <p className="text-sm text-gray-600 mt-1">
              Maximum number of characters allowed
            </p>
          </div>
        );

      case 'numeric':
        return (
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Minimum Value</label>
              <input
                type="number"
                className="form-input"
                value={formData.min}
                onChange={(e) => handleChange('min', parseInt(e.target.value) || 0)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Maximum Value</label>
              <input
                type="number"
                className="form-input"
                value={formData.max}
                onChange={(e) => handleChange('max', parseInt(e.target.value) || 0)}
              />
            </div>
            {errors.range && (
              <div className="col-span-2">
                <p className="text-red-500 text-sm">{errors.range}</p>
              </div>
            )}
          </div>
        );

      case 'file':
        return (
          <div className="form-group">
            <label className="form-label">Accepted File Types</label>
            <div className="space-y-2">
              {formData.acceptedTypes.map((type, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    className="form-input flex-1"
                    value={type}
                    onChange={(e) => {
                      const newTypes = [...formData.acceptedTypes];
                      newTypes[index] = e.target.value;
                      handleChange('acceptedTypes', newTypes);
                    }}
                    placeholder=".pdf, .doc, .jpg..."
                  />
                  {formData.acceptedTypes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const newTypes = formData.acceptedTypes.filter((_, i) => i !== index);
                        handleChange('acceptedTypes', newTypes);
                      }}
                      className="btn btn-sm btn-ghost text-red-600"
                    >
                      <Minus size={16} />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  handleChange('acceptedTypes', [...formData.acceptedTypes, '']);
                }}
                className="btn btn-sm btn-ghost text-blue-600"
              >
                <Plus size={16} />
                Add Type
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width: '600px' }}>
        <div className="modal-header">
          <h3 className="text-lg font-semibold">
            {question ? 'Edit Question' : 'Add Question'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="space-y-4">
              {/* Question Type */}
              <div className="form-group">
                <label className="form-label">Question Type</label>
                <select
                  className="form-select"
                  value={formData.type}
                  onChange={(e) => handleChange('type', e.target.value)}
                >
                  {QUESTION_TYPES.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Question Text */}
              <div className="form-group">
                <label className="form-label">Question *</label>
                <textarea
                  className={`form-textarea ${errors.question ? 'border-red-500' : ''}`}
                  rows={3}
                  value={formData.question}
                  onChange={(e) => handleChange('question', e.target.value)}
                  placeholder="Enter your question..."
                />
                {errors.question && (
                  <p className="text-red-500 text-sm mt-1">{errors.question}</p>
                )}
              </div>

              {/* Required */}
              <div className="form-group">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="mr-2"
                    checked={formData.required}
                    onChange={(e) => handleChange('required', e.target.checked)}
                  />
                  <span className="form-label mb-0">Required</span>
                </label>
              </div>

              {/* Type-specific fields */}
              {renderTypeSpecificFields()}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              {question ? 'Update Question' : 'Add Question'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuestionEditor;