import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, Send, AlertCircle, CheckCircle, FileText } from 'lucide-react';
import { apiService } from '../services/api';

const AssessmentForm = () => {
  const { jobId } = useParams();
  const [assessment, setAssessment] = useState(null);
  const [responses, setResponses] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [currentSection, setCurrentSection] = useState(0);

  useEffect(() => {
    loadAssessment();
  }, [jobId]);

  const loadAssessment = async () => {
    try {
      setLoading(true);
      const data = await apiService.getAssessment(jobId);
      setAssessment(data);
      
      // Initialize responses
      const initialResponses = {};
      data.sections?.forEach(section => {
        section.questions.forEach(question => {
          if (question.type === 'multi-choice') {
            initialResponses[question.id] = [];
          } else {
            initialResponses[question.id] = '';
          }
        });
      });
      setResponses(initialResponses);
    } catch (error) {
      console.error('Error loading assessment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResponseChange = (questionId, value, questionType) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: value
    }));

    // Clear error if exists
    if (errors[questionId]) {
      setErrors(prev => ({
        ...prev,
        [questionId]: null
      }));
    }
  };

  const handleMultiChoiceChange = (questionId, option, checked) => {
    setResponses(prev => {
      const currentValues = prev[questionId] || [];
      if (checked) {
        return {
          ...prev,
          [questionId]: [...currentValues, option]
        };
      } else {
        return {
          ...prev,
          [questionId]: currentValues.filter(val => val !== option)
        };
      }
    });

    // Clear error if exists
    if (errors[questionId]) {
      setErrors(prev => ({
        ...prev,
        [questionId]: null
      }));
    }
  };

  const validateSection = (sectionIndex) => {
    if (!assessment?.sections[sectionIndex]) return true;
    
    const section = assessment.sections[sectionIndex];
    const newErrors = {};

    section.questions.forEach(question => {
      if (question.required) {
        const response = responses[question.id];
        
        if (!response || 
            (Array.isArray(response) && response.length === 0) ||
            (typeof response === 'string' && !response.trim())) {
          newErrors[question.id] = 'This field is required';
        }
      }

      // Validate numeric range
      if (question.type === 'numeric' && responses[question.id]) {
        const value = parseFloat(responses[question.id]);
        if (question.min !== undefined && value < question.min) {
          newErrors[question.id] = `Value must be at least ${question.min}`;
        }
        if (question.max !== undefined && value > question.max) {
          newErrors[question.id] = `Value must be at most ${question.max}`;
        }
      }

      // Validate text length
      if (['short-text', 'long-text'].includes(question.type) && responses[question.id]) {
        if (question.maxLength && responses[question.id].length > question.maxLength) {
          newErrors[question.id] = `Text exceeds maximum length of ${question.maxLength} characters`;
        }
      }
    });

    setErrors(prev => ({ ...prev, ...newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const handleNextSection = () => {
    if (validateSection(currentSection)) {
      setCurrentSection(prev => Math.min(prev + 1, assessment.sections.length - 1));
    }
  };

  const handlePrevSection = () => {
    setCurrentSection(prev => Math.max(prev - 1, 0));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all sections
    let allValid = true;
    for (let i = 0; i < assessment.sections.length; i++) {
      if (!validateSection(i)) {
        allValid = false;
      }
    }

    if (!allValid) {
      alert('Please complete all required fields');
      return;
    }

    try {
      setSubmitting(true);
      await apiService.submitAssessment(jobId, responses);
      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting assessment:', error);
      alert('Failed to submit assessment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderQuestion = (question) => {
    const value = responses[question.id] || '';
    const error = errors[question.id];
    const hasError = !!error;

    switch (question.type) {
      case 'single-choice':
        return (
          <div className="space-y-3">
            {question.options?.map((option, index) => (
              <label key={index} className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={option}
                  checked={value === option}
                  onChange={(e) => handleResponseChange(question.id, e.target.value, question.type)}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-gray-900">{option}</span>
              </label>
            ))}
          </div>
        );
      
      case 'multi-choice':
        return (
          <div className="space-y-3">
            {question.options?.map((option, index) => (
              <label key={index} className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={(value || []).includes(option)}
                  onChange={(e) => handleMultiChoiceChange(question.id, option, e.target.checked)}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500 rounded"
                />
                <span className="text-gray-900">{option}</span>
              </label>
            ))}
          </div>
        );
      
      case 'short-text':
        return (
          <div>
            <input
              type="text"
              className={`form-input w-full ${hasError ? 'border-red-500' : ''}`}
              value={value}
              onChange={(e) => handleResponseChange(question.id, e.target.value, question.type)}
              placeholder="Your answer..."
              maxLength={question.maxLength}
            />
            {question.maxLength && (
              <div className="text-xs text-gray-500 mt-1">
                {value.length}/{question.maxLength} characters
              </div>
            )}
          </div>
        );
      
      case 'long-text':
        return (
          <div>
            <textarea
              className={`form-textarea w-full ${hasError ? 'border-red-500' : ''}`}
              rows={4}
              value={value}
              onChange={(e) => handleResponseChange(question.id, e.target.value, question.type)}
              placeholder="Your answer..."
              maxLength={question.maxLength}
            />
            {question.maxLength && (
              <div className="text-xs text-gray-500 mt-1">
                {value.length}/{question.maxLength} characters
              </div>
            )}
          </div>
        );
      
      case 'numeric':
        return (
          <div>
            <input
              type="number"
              className={`form-input w-32 ${hasError ? 'border-red-500' : ''}`}
              value={value}
              onChange={(e) => handleResponseChange(question.id, e.target.value, question.type)}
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
            <div className={`border-2 border-dashed rounded-lg p-6 text-center ${hasError ? 'border-red-500' : 'border-gray-300'}`}>
              <FileText size={32} className="mx-auto text-gray-400 mb-2" />
              <div className="text-gray-600">
                <label className="cursor-pointer text-blue-600 hover:text-blue-700">
                  Choose file to upload
                  <input 
                    type="file" 
                    className="hidden" 
                    accept={question.acceptedTypes?.join(',')}
                    onChange={(e) => {
                      const file = e.target.files[0];
                      handleResponseChange(question.id, file?.name || '', question.type);
                    }}
                  />
                </label>
                <p className="text-sm mt-1">or drag and drop</p>
              </div>
              {question.acceptedTypes && (
                <div className="text-xs text-gray-500 mt-2">
                  Supported formats: {question.acceptedTypes.join(', ')}
                </div>
              )}
              {value && (
                <div className="mt-2 text-sm text-green-600">
                  Selected: {value}
                </div>
              )}
            </div>
          </div>
        );
      
      default:
        return (
          <div className="text-gray-500 italic">
            Question type "{question.type}" not supported
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
        <span className="ml-2">Loading assessment...</span>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="text-center py-12">
        <AlertCircle size={48} className="mx-auto mb-4 text-gray-300" />
        <p className="text-gray-500">Assessment not found.</p>
        <Link to={`/assessments/${jobId}`} className="btn btn-primary mt-4">
          <ArrowLeft size={16} />
          Back to Builder
        </Link>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <CheckCircle size={64} className="mx-auto mb-6 text-green-500" />
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Assessment Submitted!</h1>
        <p className="text-gray-600 text-lg mb-8">
          Thank you for completing the assessment. Your responses have been recorded.
        </p>
        <div className="space-x-4">
          <Link to={`/assessments/${jobId}`} className="btn btn-primary">
            Back to Builder
          </Link>
          <Link to="/jobs" className="btn btn-secondary">
            View Jobs
          </Link>
        </div>
      </div>
    );
  }

  const totalSections = assessment.sections?.length || 0;
  const currentSectionData = assessment.sections?.[currentSection];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Link to={`/assessments/${jobId}`} className="btn btn-ghost">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Assessment Form</h1>
            <p className="text-gray-600">{assessment.title}</p>
          </div>
        </div>
        
        {totalSections > 1 && (
          <div className="text-sm text-gray-600">
            Section {currentSection + 1} of {totalSections}
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {totalSections > 1 && (
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Progress</span>
            <span className="text-sm text-gray-500">{Math.round(((currentSection + 1) / totalSections) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentSection + 1) / totalSections) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Assessment Description */}
      {assessment.description && currentSection === 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <p className="text-blue-900">{assessment.description}</p>
        </div>
      )}

      {/* Current Section */}
      {currentSectionData && (
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          <div className="bg-white border border-gray-200 rounded-lg mb-8">
            {/* Section Header */}
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-xl font-semibold text-gray-900">
                {currentSectionData.title}
              </h2>
            </div>

            {/* Section Questions */}
            <div className="px-6 py-6 space-y-8">
              {currentSectionData.questions.map((question, questionIndex) => (
                <div key={question.id} className="space-y-3">
                  <div className="flex items-start space-x-3">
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
                      {renderQuestion(question)}
                      {errors[question.id] && (
                        <div className="flex items-center space-x-2 mt-2 text-red-600">
                          <AlertCircle size={16} />
                          <span className="text-sm">{errors[question.id]}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <div>
              {currentSection > 0 && (
                <button
                  type="button"
                  onClick={handlePrevSection}
                  className="btn btn-secondary"
                >
                  <ArrowLeft size={16} />
                  Previous
                </button>
              )}
            </div>
            
            <div className="space-x-4">
              {currentSection < totalSections - 1 ? (
                <button
                  type="button"
                  onClick={handleNextSection}
                  className="btn btn-primary"
                >
                  Next
                  <ArrowLeft size={16} className="transform rotate-180" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-success"
                >
                  {submitting ? (
                    <>
                      <div className="spinner w-4 h-4" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Submit Assessment
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

export default AssessmentForm;