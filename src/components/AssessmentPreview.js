import React from 'react';
import { FileText, AlertCircle } from 'lucide-react';

const AssessmentPreview = ({ assessment }) => {
  const renderQuestion = (question, questionIndex) => {
    const inputId = `question-${question.id}`;
    
    switch (question.type) {
      case 'single-choice':
        return (
          <div className="space-y-2">
            {question.options?.map((option, index) => (
              <label key={index} className="flex items-center space-x-2">
                <input
                  type="radio"
                  name={inputId}
                  value={option}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        );
      
      case 'multi-choice':
        return (
          <div className="space-y-2">
            {question.options?.map((option, index) => (
              <label key={index} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name={`${inputId}-${index}`}
                  value={option}
                  className="text-blue-600 focus:ring-blue-500 rounded"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        );
      
      case 'short-text':
        return (
          <div>
            <input
              type="text"
              className="form-input w-full"
              placeholder="Your answer..."
              maxLength={question.maxLength}
            />
            {question.maxLength && (
              <div className="text-xs text-gray-500 mt-1">
                Maximum {question.maxLength} characters
              </div>
            )}
          </div>
        );
      
      case 'long-text':
        return (
          <div>
            <textarea
              className="form-textarea w-full"
              rows={4}
              placeholder="Your answer..."
              maxLength={question.maxLength}
            />
            {question.maxLength && (
              <div className="text-xs text-gray-500 mt-1">
                Maximum {question.maxLength} characters
              </div>
            )}
          </div>
        );
      
      case 'numeric':
        return (
          <div>
            <input
              type="number"
              className="form-input w-32"
              placeholder="Enter number..."
              min={question.min}
              max={question.max}
            />
            {(question.min !== undefined || question.max !== undefined) && (
              <div className="text-xs text-gray-500 mt-1">
                Valid range: {question.min || 0} to {question.max || '∞'}
              </div>
            )}
          </div>
        );
      
      case 'file':
        return (
          <div>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <FileText size={32} className="mx-auto text-gray-400 mb-2" />
              <div className="text-gray-600">
                <label className="cursor-pointer text-blue-600 hover:text-blue-700">
                  Choose file to upload
                  <input type="file" className="hidden" accept={question.acceptedTypes?.join(',')} />
                </label>
                <p className="text-sm mt-1">or drag and drop</p>
              </div>
              {question.acceptedTypes && (
                <div className="text-xs text-gray-500 mt-2">
                  Supported formats: {question.acceptedTypes.join(', ')}
                </div>
              )}
            </div>
          </div>
        );
      
      default:
        return (
          <div className="text-gray-500 italic">
            Question type "{question.type}" preview not available
          </div>
        );
    }
  };

  if (!assessment.sections || assessment.sections.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <AlertCircle size={48} className="mx-auto mb-4 text-gray-300" />
        <p>No sections added yet.</p>
        <p className="text-sm">Add sections and questions to see the preview.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Assessment Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          {assessment.title || 'Untitled Assessment'}
        </h1>
        {assessment.description && (
          <p className="text-gray-600 text-lg">
            {assessment.description}
          </p>
        )}
      </div>

      {/* Assessment Form */}
      <form className="space-y-8">
        {assessment.sections.map((section, sectionIndex) => (
          <div key={section.id} className="bg-white border border-gray-200 rounded-lg">
            {/* Section Header */}
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-xl font-semibold text-gray-900">
                {section.title}
              </h2>
            </div>

            {/* Section Questions */}
            <div className="px-6 py-6 space-y-6">
              {section.questions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>No questions in this section yet.</p>
                </div>
              ) : (
                section.questions.map((question, questionIndex) => (
                  <div key={question.id} className="question-preview">
                    <div className="flex items-start space-x-3 mb-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-800 text-sm font-medium rounded-full flex items-center justify-center">
                        {questionIndex + 1}
                      </span>
                      <div className="flex-1">
                        <h3 className="text-lg font-medium text-gray-900 mb-3">
                          {question.question}
                          {question.required && (
                            <span className="text-red-500 ml-1">*</span>
                          )}
                        </h3>
                        {renderQuestion(question, questionIndex)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}

        {/* Submit Button */}
        <div className="text-center pt-6">
          <button
            type="button"
            className="btn btn-primary btn-lg"
            disabled
          >
            Submit Assessment
          </button>
          <p className="text-sm text-gray-500 mt-2">
            This is a preview - the form is not functional
          </p>
        </div>
      </form>
    </div>
  );
};

export default AssessmentPreview;