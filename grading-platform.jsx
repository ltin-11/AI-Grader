import React, { useState, useEffect } from 'react';
import { Upload, FileText, GraduationCap, Plus, Trash2, Download, Eye, Edit2, Check, X, AlertCircle } from 'lucide-react';

const GradingPlatform = () => {
  const [assignments, setAssignments] = useState([]);
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load assignments from storage on mount
  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      const keys = await window.storage.list('assignment:');
      if (keys && keys.keys) {
        const loadedAssignments = await Promise.all(
          keys.keys.map(async (key) => {
            const result = await window.storage.get(key);
            return result ? JSON.parse(result.value) : null;
          })
        );
        setAssignments(loadedAssignments.filter(Boolean));
      }
    } catch (err) {
      console.log('No existing assignments found');
    }
  };

  const saveAssignment = async (assignment) => {
    try {
      await window.storage.set(
        `assignment:${assignment.id}`,
        JSON.stringify(assignment)
      );
      await loadAssignments();
    } catch (err) {
      setError('Failed to save assignment');
    }
  };

  const deleteAssignment = async (assignmentId) => {
    try {
      await window.storage.delete(`assignment:${assignmentId}`);
      await loadAssignments();
    } catch (err) {
      setError('Failed to delete assignment');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <GraduationCap className="w-8 h-8 text-indigo-600" />
              <h1 className="text-3xl font-bold text-gray-900">GradeAssist</h1>
            </div>
            <p className="text-sm text-gray-600">AI-Powered Handwriting Grading</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
            <button onClick={() => setError(null)} className="ml-auto text-red-600 hover:text-red-800">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {currentView === 'dashboard' && (
          <Dashboard
            assignments={assignments}
            onCreateNew={() => setCurrentView('create')}
            onSelectAssignment={(assignment) => {
              setSelectedAssignment(assignment);
              setCurrentView('grade');
            }}
            onDeleteAssignment={deleteAssignment}
          />
        )}

        {currentView === 'create' && (
          <CreateAssignment
            onSave={async (assignment) => {
              await saveAssignment(assignment);
              setCurrentView('dashboard');
            }}
            onCancel={() => setCurrentView('dashboard')}
          />
        )}

        {currentView === 'grade' && selectedAssignment && (
          <GradeSubmissions
            assignment={selectedAssignment}
            onSave={async (updatedAssignment) => {
              await saveAssignment(updatedAssignment);
              setSelectedAssignment(updatedAssignment);
            }}
            onBack={() => {
              setCurrentView('dashboard');
              setSelectedAssignment(null);
            }}
          />
        )}
      </main>
    </div>
  );
};

const Dashboard = ({ assignments, onCreateNew, onSelectAssignment, onDeleteAssignment }) => {
  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Your Assignments</h2>
        <button
          onClick={onCreateNew}
          className="flex items-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors shadow-md"
        >
          <Plus className="w-5 h-5" />
          <span>New Assignment</span>
        </button>
      </div>

      {assignments.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No assignments yet</h3>
          <p className="text-gray-600 mb-6">Create your first assignment to get started with AI-powered grading</p>
          <button
            onClick={onCreateNew}
            className="inline-flex items-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Create Assignment</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assignments.map((assignment) => (
            <div key={assignment.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{assignment.title}</h3>
                <p className="text-sm text-gray-600 mb-4">
                  {assignment.submissions?.length || 0} submission{assignment.submissions?.length !== 1 ? 's' : ''}
                </p>
                <div className="text-xs text-gray-500 mb-4">
                  Created: {new Date(assignment.createdAt).toLocaleDateString()}
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => onSelectAssignment(assignment)}
                    className="flex-1 flex items-center justify-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Open</span>
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Delete this assignment? This cannot be undone.')) {
                        onDeleteAssignment(assignment.id);
                      }
                    }}
                    className="flex items-center justify-center bg-red-100 text-red-600 px-4 py-2 rounded-lg hover:bg-red-200 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const CreateAssignment = ({ onSave, onCancel }) => {
  const [title, setTitle] = useState('');
  const [rubric, setRubric] = useState('');
  const [rubricFile, setRubricFile] = useState(null);
  const [rubricInputMode, setRubricInputMode] = useState('text'); // 'text' or 'file'
  const [submissions, setSubmissions] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [extractingRubric, setExtractingRubric] = useState(false);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    setProcessing(true);

    try {
      const newSubmissions = await Promise.all(
        files.map(async (file) => {
          const base64 = await fileToBase64(file);
          return {
            id: Date.now() + Math.random(),
            studentName: file.name.replace(/\.[^/.]+$/, ''),
            fileName: file.name,
            fileData: base64,
            fileType: file.type,
            uploadedAt: new Date().toISOString(),
            extractedText: null,
            grade: null,
            feedback: null
          };
        })
      );

      setSubmissions([...submissions, ...newSubmissions]);
    } catch (err) {
      alert('Error uploading files: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleRubricFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setExtractingRubric(true);
    try {
      const base64 = await fileToBase64(file);
      setRubricFile({
        fileName: file.name,
        fileData: base64,
        fileType: file.type
      });

      // Extract text from the rubric file
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'image',
                  source: {
                    type: 'base64',
                    media_type: file.type,
                    data: base64.split(',')[1]
                  }
                },
                {
                  type: 'text',
                  text: 'Please extract all text from this grading rubric document. Preserve the structure, formatting, and all grading criteria. This will be used to grade student assignments.'
                }
              ]
            }
          ]
        })
      });

      const data = await response.json();
      const extractedText = data.content.map(item => item.text || '').join('\n');
      setRubric(extractedText);
    } catch (err) {
      alert('Error processing rubric file: ' + err.message);
      setRubricFile(null);
    } finally {
      setExtractingRubric(false);
    }
  };

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      alert('Please enter an assignment title');
      return;
    }
    if (!rubric.trim()) {
      alert('Please enter or upload a grading rubric');
      return;
    }

    const assignment = {
      id: Date.now().toString(),
      title: title.trim(),
      rubric: rubric.trim(),
      rubricFile: rubricFile,
      rubricInputMode: rubricInputMode,
      submissions,
      createdAt: new Date().toISOString()
    };

    onSave(assignment);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New Assignment</h2>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Assignment Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Math Quiz 1 - Algebra"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Grading Rubric
          </label>
          
          <div className="flex space-x-4 mb-4">
            <button
              onClick={() => setRubricInputMode('text')}
              className={`flex-1 py-2 px-4 rounded-lg border-2 transition-colors ${
                rubricInputMode === 'text'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-gray-300 text-gray-600 hover:border-gray-400'
              }`}
            >
              Type Rubric
            </button>
            <button
              onClick={() => setRubricInputMode('file')}
              className={`flex-1 py-2 px-4 rounded-lg border-2 transition-colors ${
                rubricInputMode === 'file'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-gray-300 text-gray-600 hover:border-gray-400'
              }`}
            >
              Upload Rubric File
            </button>
          </div>

          {rubricInputMode === 'text' ? (
            <>
              <textarea
                value={rubric}
                onChange={(e) => setRubric(e.target.value)}
                placeholder="Describe the grading criteria, point distribution, and what you're looking for in student responses..."
                rows={8}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Be specific about scoring criteria, common mistakes to watch for, and what constitutes excellent work
              </p>
            </>
          ) : (
            <>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-400 transition-colors">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">Upload your grading rubric</p>
                <p className="text-xs text-gray-500 mb-4">Supports images (JPG, PNG) and PDFs</p>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleRubricFileUpload}
                  className="hidden"
                  id="rubric-file-upload"
                  disabled={extractingRubric}
                />
                <label
                  htmlFor="rubric-file-upload"
                  className={`inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 cursor-pointer transition-colors ${
                    extractingRubric ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {extractingRubric ? 'Processing...' : 'Choose File'}
                </label>
              </div>

              {rubricFile && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-green-600" />
                      <span className="text-sm font-medium text-green-800">{rubricFile.fileName}</span>
                    </div>
                    <button
                      onClick={() => {
                        setRubricFile(null);
                        setRubric('');
                      }}
                      className="text-red-600 hover:text-red-800"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  {rubric && (
                    <div className="mt-3 p-3 bg-white rounded border border-green-200">
                      <p className="text-xs font-semibold text-gray-700 mb-2">Extracted Rubric Text:</p>
                      <p className="text-xs text-gray-600 whitespace-pre-wrap max-h-40 overflow-y-auto">{rubric}</p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Student Submissions
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-400 transition-colors">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">Upload handwritten assignments</p>
            <p className="text-xs text-gray-500 mb-4">Supports images (JPG, PNG) and PDFs</p>
            <input
              type="file"
              multiple
              accept="image/*,.pdf"
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 cursor-pointer transition-colors"
            >
              Choose Files
            </label>
          </div>

          {processing && (
            <div className="mt-4 text-center text-indigo-600">
              Processing files...
            </div>
          )}

          {submissions.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium text-gray-700">
                {submissions.length} file{submissions.length !== 1 ? 's' : ''} uploaded
              </p>
              <div className="max-h-40 overflow-y-auto space-y-1">
                {submissions.map((sub) => (
                  <div key={sub.id} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded text-sm">
                    <span className="text-gray-700">{sub.fileName}</span>
                    <button
                      onClick={() => setSubmissions(submissions.filter(s => s.id !== sub.id))}
                      className="text-red-600 hover:text-red-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex space-x-4 pt-4">
          <button
            onClick={handleSubmit}
            disabled={processing}
            className="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Create Assignment
          </button>
          <button
            onClick={onCancel}
            className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

const GradeSubmissions = ({ assignment, onSave, onBack }) => {
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [grading, setGrading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [viewMode, setViewMode] = useState('list');

  const extractTextFromImage = async (submission) => {
    setExtracting(true);
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'image',
                  source: {
                    type: 'base64',
                    media_type: submission.fileType,
                    data: submission.fileData.split(',')[1]
                  }
                },
                {
                  type: 'text',
                  text: 'Please carefully transcribe all handwritten text from this image. Preserve the structure and formatting as much as possible. If any text is unclear or illegible, note it with [unclear].'
                }
              ]
            }
          ]
        })
      });

      const data = await response.json();
      const extractedText = data.content.map(item => item.text || '').join('\n');

      const updatedSubmissions = assignment.submissions.map(s =>
        s.id === submission.id ? { ...s, extractedText } : s
      );

      await onSave({ ...assignment, submissions: updatedSubmissions });
      return extractedText;
    } catch (err) {
      alert('Error extracting text: ' + err.message);
      return null;
    } finally {
      setExtracting(false);
    }
  };

  const gradeSubmission = async (submission) => {
    setGrading(true);
    try {
      let textToGrade = submission.extractedText;
      
      if (!textToGrade) {
        textToGrade = await extractTextFromImage(submission);
        if (!textToGrade) return;
      }

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [
            {
              role: 'user',
              content: `You are grading a student's handwritten assignment. Here is the grading rubric:

${assignment.rubric}

Here is the student's work (transcribed from handwriting):

${textToGrade}

Please provide:
1. A numerical grade or score based on the rubric
2. Detailed feedback explaining what the student did well and what could be improved
3. Specific references to the rubric criteria

Format your response as JSON with fields: "grade" (string) and "feedback" (string).`
            }
          ]
        })
      });

      const data = await response.json();
      const resultText = data.content.map(item => item.text || '').join('\n');
      
      let gradeData;
      try {
        const jsonMatch = resultText.match(/\{[\s\S]*\}/);
        gradeData = jsonMatch ? JSON.parse(jsonMatch[0]) : { grade: 'N/A', feedback: resultText };
      } catch {
        gradeData = { grade: 'N/A', feedback: resultText };
      }

      const updatedSubmissions = assignment.submissions.map(s =>
        s.id === submission.id
          ? { ...s, grade: gradeData.grade, feedback: gradeData.feedback, gradedAt: new Date().toISOString() }
          : s
      );

      await onSave({ ...assignment, submissions: updatedSubmissions });
    } catch (err) {
      alert('Error grading submission: ' + err.message);
    } finally {
      setGrading(false);
    }
  };

  const gradeAll = async () => {
    for (const submission of assignment.submissions) {
      if (!submission.grade) {
        await gradeSubmission(submission);
      }
    }
  };

  const exportGrades = () => {
    const csv = [
      ['Student Name', 'File Name', 'Grade', 'Feedback', 'Graded At'],
      ...assignment.submissions.map(s => [
        s.studentName,
        s.fileName,
        s.grade || 'Not graded',
        s.feedback || 'No feedback',
        s.gradedAt ? new Date(s.gradedAt).toLocaleString() : 'N/A'
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${assignment.title}_grades.csv`;
    a.click();
  };

  const gradedCount = assignment.submissions.filter(s => s.grade).length;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <button
            onClick={onBack}
            className="text-indigo-600 hover:text-indigo-800 mb-2 flex items-center space-x-1"
          >
            <span>← Back to Dashboard</span>
          </button>
          <h2 className="text-2xl font-bold text-gray-900">{assignment.title}</h2>
          <p className="text-sm text-gray-600 mt-1">
            {gradedCount} of {assignment.submissions.length} graded
          </p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={gradeAll}
            disabled={grading || extracting || gradedCount === assignment.submissions.length}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Check className="w-4 h-4" />
            <span>Grade All</span>
          </button>
          <button
            onClick={exportGrades}
            disabled={gradedCount === 0}
            className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="font-semibold text-gray-900 mb-2">Grading Rubric</h3>
        {assignment.rubricFile && (
          <div className="mb-3 flex items-center space-x-2 text-sm text-gray-600">
            <FileText className="w-4 h-4" />
            <span>Uploaded file: {assignment.rubricFile.fileName}</span>
          </div>
        )}
        <p className="text-sm text-gray-700 whitespace-pre-wrap">{assignment.rubric}</p>
      </div>

      <div className="space-y-4">
        {assignment.submissions.map((submission) => (
          <div key={submission.id} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{submission.studentName}</h3>
                <p className="text-sm text-gray-600">{submission.fileName}</p>
              </div>
              <div className="flex space-x-2">
                {!submission.extractedText && (
                  <button
                    onClick={() => extractTextFromImage(submission)}
                    disabled={extracting}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 text-sm"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Extract Text</span>
                  </button>
                )}
                <button
                  onClick={() => gradeSubmission(submission)}
                  disabled={grading || extracting}
                  className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400 text-sm"
                >
                  <Edit2 className="w-4 h-4" />
                  <span>{submission.grade ? 'Re-grade' : 'Grade'}</span>
                </button>
              </div>
            </div>

            {submission.extractedText && (
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Extracted Text:</h4>
                <p className="text-sm text-gray-600 whitespace-pre-wrap">{submission.extractedText}</p>
              </div>
            )}

            {submission.grade && (
              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-gray-700">Grade:</h4>
                  <span className="text-lg font-bold text-indigo-600">{submission.grade}</span>
                </div>
                <div className="mt-2">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Feedback:</h4>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{submission.feedback}</p>
                </div>
                {submission.gradedAt && (
                  <p className="text-xs text-gray-500 mt-2">
                    Graded on {new Date(submission.gradedAt).toLocaleString()}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default GradingPlatform;
