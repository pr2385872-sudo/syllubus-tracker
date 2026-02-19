
import React, { useState, useEffect, useCallback } from 'react';
import { Course, SyllabusData, Assignment } from './types';
import { extractSyllabusData } from './services/geminiService';
import { Button } from './components/Button';
import { Dashboard } from './components/Dashboard';
import { CourseCard } from './components/CourseCard';
import { AssignmentList } from './components/AssignmentList';
import { COURSE_COLORS, APP_TITLE } from './constants';

const App: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'uploader' | 'course-detail'>('overview');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [syllabusText, setSyllabusText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem('syllabus_tracker_data');
    if (saved) {
      try {
        setCourses(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved courses", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('syllabus_tracker_data', JSON.stringify(courses));
  }, [courses]);

  const handleProcessSyllabus = async () => {
    if (!syllabusText.trim()) return;
    setIsProcessing(true);
    setError(null);
    
    try {
      const data = await extractSyllabusData(syllabusText);
      if (data) {
        const newCourse: Course = {
          id: crypto.randomUUID(),
          name: data.courseName || 'New Course',
          code: data.courseCode || 'CODE101',
          instructor: data.instructorName,
          assignments: data.assignments.map(a => ({
            ...a,
            id: crypto.randomUUID(),
            completed: false
          })),
          modules: data.modules.map(m => ({
            ...m,
            id: crypto.randomUUID()
          })),
          color: COURSE_COLORS[courses.length % COURSE_COLORS.length]
        };
        setCourses(prev => [...prev, newCourse]);
        setSyllabusText('');
        setActiveTab('overview');
      } else {
        setError("Failed to extract data. Please ensure the text contains course information.");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleAssignment = (courseId: string, assignmentId: string) => {
    setCourses(prev => prev.map(c => {
      if (c.id !== courseId) return c;
      return {
        ...c,
        assignments: c.assignments.map(a => 
          a.id === assignmentId ? { ...a, completed: !a.completed } : a
        )
      };
    }));
  };

  const deleteCourse = (id: string) => {
    if (confirm("Are you sure you want to delete this course?")) {
      setCourses(prev => prev.filter(c => c.id !== id));
      setActiveTab('overview');
      setSelectedCourseId(null);
    }
  };

  const selectedCourse = courses.find(c => c.id === selectedCourseId);

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => { setActiveTab('overview'); setSelectedCourseId(null); }}
          >
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
               <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
               </svg>
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800">{APP_TITLE}</span>
          </div>
          
          <Button 
            variant="primary" 
            className="hidden sm:flex"
            onClick={() => setActiveTab('uploader')}
          >
            Add Syllabus
          </Button>
          <Button 
            variant="primary" 
            className="sm:hidden w-10 h-10 p-0"
            onClick={() => setActiveTab('uploader')}
          >
            +
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-8">
        {activeTab === 'overview' && (
          <>
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-black text-slate-800">Your Academic Dashboard</h1>
              {courses.length > 0 && <span className="text-slate-400 text-sm font-medium">{courses.length} courses tracked</span>}
            </div>

            {courses.length > 0 ? (
              <>
                <Dashboard courses={courses} />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {courses.map(course => (
                    <CourseCard 
                      key={course.id} 
                      course={course} 
                      onClick={(id) => { setSelectedCourseId(id); setActiveTab('course-detail'); }}
                    />
                  ))}
                  <div 
                    onClick={() => setActiveTab('uploader')}
                    className="border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-8 hover:border-blue-400 hover:bg-blue-50/50 cursor-pointer transition-all group"
                  >
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-4 group-hover:bg-blue-100 group-hover:text-blue-600 transition-all">
                      <svg className="w-6 h-6 text-slate-400 group-hover:text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <span className="text-sm font-bold text-slate-400 group-hover:text-blue-600">Add New Syllabus</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                   <svg className="w-12 h-12 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                   </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">No courses yet</h2>
                <p className="text-slate-500 max-w-sm mb-8">
                  Paste your syllabus text and our AI will automatically extract assignments, deadlines, and more.
                </p>
                <Button onClick={() => setActiveTab('uploader')} className="px-10 py-3 text-lg">
                  Get Started
                </Button>
              </div>
            )}
          </>
        )}

        {activeTab === 'uploader' && (
          <div className="max-w-2xl mx-auto">
            <button 
              onClick={() => setActiveTab('overview')}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 font-medium transition-all"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </button>
            
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
              <h1 className="text-3xl font-black text-slate-800 mb-2">Import Syllabus</h1>
              <p className="text-slate-500 mb-8 font-medium">Paste the text of your syllabus below. We'll extract everything automatically.</p>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Syllabus Text</label>
                  <textarea 
                    value={syllabusText}
                    onChange={(e) => setSyllabusText(e.target.value)}
                    placeholder="E.g. CS50 Syllabus: Intro to Computer Science... Week 1: C, Week 2: Arrays... Final Project due Dec 15th (30% weight)..."
                    className="w-full h-64 p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none font-mono text-sm"
                  />
                </div>

                {error && (
                  <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">
                    {error}
                  </div>
                )}

                <Button 
                  onClick={handleProcessSyllabus} 
                  isLoading={isProcessing}
                  className="w-full py-4 text-lg"
                  disabled={!syllabusText.trim()}
                >
                  {isProcessing ? 'AI is Processing...' : 'Generate Tracker'}
                </Button>
                
                <p className="text-center text-xs text-slate-400">
                  Powered by Gemini AI. Results may vary based on syllabus clarity.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'course-detail' && selectedCourse && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
             <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8">
               <div>
                  <button 
                    onClick={() => setActiveTab('overview')}
                    className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-2 font-medium transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Dashboard
                  </button>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-12 rounded-full" style={{ backgroundColor: selectedCourse.color }} />
                    <div>
                      <h1 className="text-3xl font-black text-slate-800 leading-tight">{selectedCourse.name}</h1>
                      <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">{selectedCourse.code} • {selectedCourse.instructor || 'Unknown Instructor'}</p>
                    </div>
                  </div>
               </div>
               <div className="flex gap-2">
                 <Button variant="secondary" onClick={() => deleteCourse(selectedCourse.id)}>Delete Course</Button>
               </div>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               <div className="lg:col-span-2 space-y-8">
                 <section>
                    <div className="flex justify-between items-end mb-4">
                      <h2 className="text-xl font-black text-slate-800">Assignments & Tasks</h2>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        {selectedCourse.assignments.filter(a => a.completed).length}/{selectedCourse.assignments.length} Complete
                      </span>
                    </div>
                    <AssignmentList 
                      assignments={selectedCourse.assignments} 
                      color={selectedCourse.color}
                      onToggle={(aId) => toggleAssignment(selectedCourse.id, aId)}
                    />
                 </section>

                 {selectedCourse.modules.length > 0 && (
                   <section>
                      <h2 className="text-xl font-black text-slate-800 mb-4">Weekly Modules</h2>
                      <div className="space-y-4">
                        {selectedCourse.modules.map(m => (
                          <div key={m.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                            <div className="flex items-center gap-3 mb-3">
                              <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded font-black text-[10px] uppercase">Week {m.week || '?' }</span>
                              <h3 className="font-bold text-slate-800">{m.title}</h3>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {m.topics.map((t, idx) => (
                                <span key={idx} className="bg-slate-50 text-slate-500 px-3 py-1 rounded-full text-xs border border-slate-100">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                   </section>
                 )}
               </div>

               <div className="space-y-6">
                  <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm sticky top-24">
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-4">Grade Impact</h3>
                    <div className="space-y-4">
                      {selectedCourse.assignments.map(a => (
                        <div key={a.id}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-500 font-medium truncate mr-2">{a.title}</span>
                            <span className="text-slate-800 font-bold">{a.weight}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-300 ${a.completed ? 'bg-emerald-400' : 'bg-slate-300'}`} 
                              style={{ width: `${a.weight}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-8 pt-6 border-t border-slate-100">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Unlocked Credits</span>
                        <span className="text-2xl font-black text-blue-600">
                          {selectedCourse.assignments.reduce((sum, a) => a.completed ? sum + a.weight : sum, 0)}%
                        </span>
                      </div>
                    </div>
                  </div>
               </div>
             </div>
          </div>
        )}
      </main>

      {/* Persistence and Footer Info */}
      <footer className="mt-20 border-t border-slate-200 py-12 bg-white">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-slate-400 text-sm mb-2">© 2024 Syllabus.ai • Local data storage enabled</p>
          <div className="flex justify-center gap-6">
            <a href="#" className="text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-blue-600">Privacy</a>
            <a href="#" className="text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-blue-600">Help Center</a>
            <a href="#" className="text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-blue-600">AI Safety</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
