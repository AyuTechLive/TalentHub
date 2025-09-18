import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Edit, Eye, Save, GripVertical } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import SortableQuestion from '../components/SortableQuestion';
import QuestionEditor from '../components/QuestionEditor';
import AssessmentPreview from '../components/AssessmentPreview';
import { apiService } from '../services/api';
import { dbOperations } from '../services/database';

const AssessmentBuilder = () => {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [assessment, setAssessment] = useState({
    title: '',
    description: '',
    sections: []
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showQuestionEditor, setShowQuestionEditor] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [editingSectionId, setEditingSectionId] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    loadData();
  }, [jobId]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load job
      const jobData = await dbOperations.getJob(jobId);
      setJob(jobData);
      
      // Load assessment
      const assessmentData = await apiService.getAssessment(jobId);
      if (assessmentData) {
        setAssessment(assessmentData);
      } else {
        // Initialize empty assessment
        setAssessment({
          title: `${jobData?.title} Assessment` || 'New Assessment',
          description: 'Please complete this assessment as part of your application.',
          sections: []
        });
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveAssessment = async () => {
    try {
      setSaving(true);
      await apiService.saveAssessment(jobId, assessment);
      // Optional: Show success message
    } catch (error) {
      console.error('Error saving assessment:', error);
      alert('Failed to save assessment');
    } finally {
      setSaving(false);
    }
  };

  const addSection = () => {
    const newSection = {
      id: Date.now(),
      title: `Section ${assessment.sections.length + 1}`,
      questions: []
    };
    
    setAssessment(prev => ({
      ...prev,
      sections: [...prev.sections, newSection]
    }));
  };

  const updateSection = (sectionId, updates) => {
    setAssessment(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.id === sectionId ? { ...section, ...updates } : section
      )
    }));
  };

  const deleteSection = (sectionId) => {
    if (confirm('Are you sure you want to delete this section?')) {
      setAssessment(prev => ({
        ...prev,
        sections: prev.sections.filter(section => section.id !== sectionId)
      }));
    }
  };

  const addQuestion = (sectionId) => {
    setEditingSectionId(sectionId);
    setEditingQuestion(null);
    setShowQuestionEditor(true);
  };

  const editQuestion = (sectionId, question) => {
    setEditingSectionId(sectionId);
    setEditingQuestion(question);
    setShowQuestionEditor(true);
  };

  const saveQuestion = (questionData) => {
    if (editingQuestion) {
      // Update existing question
      setAssessment(prev => ({
        ...prev,
        sections: prev.sections.map(section =>
          section.id === editingSectionId
            ? {
                ...section,
                questions: section.questions.map(q =>
                  q.id === editingQuestion.id ? { ...questionData, id: editingQuestion.id } : q
                )
              }
            : section
        )
      }));
    } else {
      // Add new question
      const newQuestion = {
        ...questionData,
        id: Date.now()
      };
      
      setAssessment(prev => ({
        ...prev,
        sections: prev.sections.map(section =>
          section.id === editingSectionId
            ? { ...section, questions: [...section.questions, newQuestion] }
            : section
        )
      }));
    }
    
    setShowQuestionEditor(false);
    setEditingQuestion(null);
    setEditingSectionId(null);
  };

  const deleteQuestion = (sectionId, questionId) => {
    if (confirm('Are you sure you want to delete this question?')) {
      setAssessment(prev => ({
        ...prev,
        sections: prev.sections.map(section =>
          section.id === sectionId
            ? { ...section, questions: section.questions.filter(q => q.id !== questionId) }
            : section
        )
      }));
    }
  };

  const handleDragEnd = (event, sectionId) => {
    const { active, over } = event;
    
    if (!over) return;
    
    if (active.id !== over.id) {
      setAssessment(prev => ({
        ...prev,
        sections: prev.sections.map(section => {
          if (section.id === sectionId) {
            const oldIndex = section.questions.findIndex(q => q.id === active.id);
            const newIndex = section.questions.findIndex(q => q.id === over.id);
            
            return {
              ...section,
              questions: arrayMove(section.questions, oldIndex, newIndex)
            };
          }
          return section;
        })
      }));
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

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Link to={`/jobs/${jobId}`} className="btn btn-ghost">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Assessment Builder</h1>
            <p className="text-gray-600">{job?.title}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className={`btn ${previewMode ? 'btn-primary' : 'btn-secondary'}`}
          >
            <Eye size={16} />
            {previewMode ? 'Edit Mode' : 'Preview'}
          </button>
          
          <Link
            to={`/assessments/${jobId}/form`}
            className="btn btn-secondary"
          >
            Test Form
          </Link>
          
          <button
            onClick={saveAssessment}
            disabled={saving}
            className="btn btn-success"
          >
            {saving ? <div className="spinner w-4 h-4" /> : <Save size={16} />}
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {previewMode ? (
        /* Preview Mode */
        <AssessmentPreview assessment={assessment} />
      ) : (
        /* Builder Mode */
        <div className="assessment-builder">
          {/* Builder Panel */}
          <div className="builder-panel">
            <div className="panel-header">
              Assessment Builder
            </div>
            <div className="panel-body">
              {/* Assessment Info */}
              <div className="space-y-4 mb-6">
                <div className="form-group">
                  <label className="form-label">Title</label>
                  <input
                    type="text"
                    className="form-input"
                    value={assessment.title}
                    onChange={(e) => setAssessment(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Assessment title..."
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-textarea"
                    rows={3}
                    value={assessment.description}
                    onChange={(e) => setAssessment(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Assessment description..."
                  />
                </div>
              </div>

              {/* Sections */}
              <div className="space-y-6">
                {assessment.sections.map((section, sectionIndex) => (
                  <div key={section.id} className="border border-gray-200 rounded-lg">
                    {/* Section Header */}
                    <div className="p-4 bg-gray-50 border-b border-gray-200">
                      <div className="flex items-center justify-between">
                        <input
                          type="text"
                          className="text-lg font-semibold bg-transparent border-none p-0 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                          value={section.title}
                          onChange={(e) => updateSection(section.id, { title: e.target.value })}
                        />
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => addQuestion(section.id)}
                            className="btn btn-sm btn-primary"
                          >
                            <Plus size={14} />
                            Question
                          </button>
                          <button
                            onClick={() => deleteSection(section.id)}
                            className="btn btn-sm btn-danger"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Questions */}
                    <div className="p-4">
                      {section.questions.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <p>No questions yet.</p>
                          <button
                            onClick={() => addQuestion(section.id)}
                            className="btn btn-sm btn-primary mt-2"
                          >
                            <Plus size={14} />
                            Add First Question
                          </button>
                        </div>
                      ) : (
                        <DndContext
                          sensors={sensors}
                          collisionDetection={closestCenter}
                          onDragEnd={(event) => handleDragEnd(event, section.id)}
                        >
                          <SortableContext
                            items={section.questions.map(q => q.id)}
                            strategy={verticalListSortingStrategy}
                          >
                            <div className="space-y-3">
                              {section.questions.map((question) => (
                                <SortableQuestion
                                  key={question.id}
                                  question={question}
                                  onEdit={() => editQuestion(section.id, question)}
                                  onDelete={() => deleteQuestion(section.id, question.id)}
                                />
                              ))}
                            </div>
                          </SortableContext>
                        </DndContext>
                      )}
                    </div>
                  </div>
                ))}
                
                {/* Add Section Button */}
                <button
                  onClick={addSection}
                  className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-colors"
                >
                  <Plus size={20} className="mx-auto mb-2" />
                  Add Section
                </button>
              </div>
            </div>
          </div>

          {/* Live Preview Panel */}
          <div className="preview-panel">
            <div className="panel-header">
              Live Preview
            </div>
            <div className="panel-body">
              <AssessmentPreview assessment={assessment} />
            </div>
          </div>
        </div>
      )}

      {/* Question Editor Modal */}
      {showQuestionEditor && (
        <QuestionEditor
          question={editingQuestion}
          onSave={saveQuestion}
          onClose={() => {
            setShowQuestionEditor(false);
            setEditingQuestion(null);
            setEditingSectionId(null);
          }}
        />
      )}
    </div>
  );
};

export default AssessmentBuilder;