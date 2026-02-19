
import React from 'react';
import { Course } from '../types';

interface CourseCardProps {
  course: Course;
  onClick: (id: string) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, onClick }) => {
  const totalWeight = course.assignments.reduce((sum, a) => sum + a.weight, 0);
  const completedWeight = course.assignments
    .filter(a => a.completed)
    .reduce((sum, a) => sum + a.weight, 0);
  
  const progressPercent = totalWeight > 0 ? (completedWeight / totalWeight) * 100 : 0;
  
  const upcomingAssignments = course.assignments
    .filter(a => !a.completed)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 2);

  return (
    <div 
      onClick={() => onClick(course.id)}
      className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 cursor-pointer hover:border-blue-400 hover:shadow-md transition-all group"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{course.code}</span>
          <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{course.name}</h3>
        </div>
        <div 
          className="w-3 h-3 rounded-full" 
          style={{ backgroundColor: course.color }}
        />
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-xs font-medium text-slate-500 mb-1">
          <span>Overall Progress</span>
          <span>{Math.round(progressPercent)}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
          <div 
            className="h-full transition-all duration-500" 
            style={{ width: `${progressPercent}%`, backgroundColor: course.color }}
          />
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-[10px] font-bold uppercase text-slate-400">Upcoming</p>
        {upcomingAssignments.length > 0 ? upcomingAssignments.map(a => (
          <div key={a.id} className="flex justify-between items-center text-sm">
            <span className="text-slate-600 truncate mr-2">{a.title}</span>
            <span className="text-slate-400 shrink-0 text-xs">
              {new Date(a.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          </div>
        )) : (
          <p className="text-xs text-slate-400 italic">No pending tasks</p>
        )}
      </div>
    </div>
  );
};
