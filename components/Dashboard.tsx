
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Course, Assignment } from '../types';

interface DashboardProps {
  courses: Course[];
}

export const Dashboard: React.FC<DashboardProps> = ({ courses }) => {
  const allAssignments = courses.flatMap(c => c.assignments.map(a => ({ ...a, color: c.color, courseName: c.name })));
  
  const completedCount = allAssignments.filter(a => a.completed).length;
  const pendingCount = allAssignments.filter(a => !a.completed).length;

  const pieData = [
    { name: 'Completed', value: completedCount, color: '#10b981' },
    { name: 'Pending', value: pendingCount, color: '#cbd5e1' }
  ];

  // Group assignments by month
  const monthlyWorkload = allAssignments.reduce((acc: any, curr) => {
    const month = new Date(curr.dueDate).toLocaleString('default', { month: 'short' });
    if (!acc[month]) acc[month] = { month, count: 0 };
    acc[month].count += 1;
    return acc;
  }, {});

  const barData = Object.values(monthlyWorkload);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {/* Summary Stats */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center">
        <h4 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">Task Summary</h4>
        <div className="flex items-end gap-4">
          <div className="text-5xl font-black text-slate-800">{pendingCount}</div>
          <div className="mb-2 text-slate-500 font-medium">Pending Tasks</div>
        </div>
        <p className="mt-4 text-sm text-slate-500">
          You have completed <span className="font-bold text-emerald-500">{completedCount}</span> out of {allAssignments.length} total tasks across all courses.
        </p>
      </div>

      {/* Progress Chart */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col h-[200px]">
        <h4 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Completion Rate</h4>
        <div className="flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                innerRadius={50}
                outerRadius={70}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Workload Timeline */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col h-[200px]">
        <h4 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Workload Timeline</h4>
        <div className="flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" fontSize={10} axisLine={false} tickLine={false} />
              <Tooltip cursor={{fill: '#f8fafc'}} />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
