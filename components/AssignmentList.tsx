
import React from 'react';
import { Assignment } from '../types';

interface AssignmentListProps {
  assignments: Assignment[];
  onToggle: (id: string) => void;
  color: string;
}

export const AssignmentList: React.FC<AssignmentListProps> = ({ assignments, onToggle, color }) => {
  const sorted = [...assignments].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  return (
    <div className="space-y-3">
      {sorted.map(a => (
        <div 
          key={a.id}
          className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
            a.completed ? 'bg-slate-50 border-slate-200 opacity-60' : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
          }`}
        >
          <button 
            onClick={() => onToggle(a.id)}
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors shrink-0`}
            style={{ 
              borderColor: a.completed ? '#10b981' : color,
              backgroundColor: a.completed ? '#10b981' : 'transparent'
            }}
          >
            {a.completed && (
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
          
          <div className="flex-1 min-w-0">
            <h4 className={`text-sm font-semibold truncate ${a.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
              {a.title}
            </h4>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">
                {a.type}
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-[10px] text-slate-500 font-medium">
                {new Date(a.dueDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-[10px] text-slate-500 font-bold">
                {a.weight}% Weight
              </span>
            </div>
          </div>
          
          <div className="hidden sm:block text-right shrink-0">
             {/* Simple days remaining badge */}
             {!a.completed && (
               <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tight ${
                 new Date(a.dueDate).getTime() < Date.now() ? 'bg-red-100 text-red-600' : 'bg-blue-50 text-blue-600'
               }`}>
                 {new Date(a.dueDate).getTime() < Date.now() ? 'Overdue' : 'Upcoming'}
               </span>
             )}
          </div>
        </div>
      ))}
    </div>
  );
};
