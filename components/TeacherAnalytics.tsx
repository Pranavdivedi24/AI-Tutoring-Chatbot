
import React, { useState } from 'react';
import { TeacherInsight } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const mockInsights: TeacherInsight[] = [
  { type: 'at-risk', title: 'Struggling with Past Tense', description: '12 students are consistently failing past tense exercises.', studentsCount: 12 },
  { type: 'strength', title: 'Vocabulary Growth', description: 'Class average vocabulary has increased by 40% this month.', studentsCount: 28 },
  { type: 'topic', title: 'Daily Greetings', description: 'Most students have mastered basic greetings.', studentsCount: 35 },
];

const mockPerformanceData = [
  { topic: 'Grammar', score: 65 },
  { topic: 'Vocab', score: 85 },
  { topic: 'Speaking', score: 45 },
  { topic: 'Listening', score: 70 },
  { topic: 'Reading', score: 60 },
];

const TeacherAnalyticsView: React.FC = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [isSendingAlerts, setIsSendingAlerts] = useState(false);

  const handleExportPDF = () => {
    setIsExporting(true);
    
    // Create a print-friendly version
    const printContent = document.getElementById('analytics-content');
    if (!printContent) {
      setIsExporting(false);
      return;
    }

    // Store original title
    const originalTitle = document.title;
    document.title = `Class_Insights_${new Date().toISOString().split('T')[0]}`;

    // Trigger print dialog
    window.print();

    // Restore title
    document.title = originalTitle;
    setIsExporting(false);

    // Show success message
    alert('PDF export initiated. Please save the document from the print dialog.');
  };

  const handleSendAlerts = async () => {
    setIsSendingAlerts(true);

    // Find at-risk students
    const atRiskInsights = mockInsights.filter(insight => insight.type === 'at-risk');
    const totalAtRiskStudents = atRiskInsights.reduce((sum, insight) => sum + insight.studentsCount, 0);

    if (totalAtRiskStudents === 0) {
      alert('No at-risk students found. All students are performing well!');
      setIsSendingAlerts(false);
      return;
    }

    // Simulate sending alerts
    const confirm = window.confirm(
      `Send alerts to ${totalAtRiskStudents} at-risk students and their parents?\n\n` +
      atRiskInsights.map(insight => `• ${insight.title}: ${insight.studentsCount} students`).join('\n')
    );

    if (confirm) {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      alert(`✓ Alerts sent successfully!\n\n${totalAtRiskStudents} notifications delivered to students and parents via SMS and app notifications.`);
    }

    setIsSendingAlerts(false);
  };

  return (
    <div id="analytics-content" className="space-y-8 animate-fadeIn">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Class Insights</h2>
          <p className="text-slate-500 font-medium">Real-time performance data for South Mandal Village</p>
        </div>
        <div className="flex gap-2 print:hidden">
          <button 
            onClick={handleExportPDF}
            disabled={isExporting}
            className="px-4 py-2 bg-white border border-slate-100 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? 'Exporting...' : 'Export PDF'}
          </button>
          <button 
            onClick={handleSendAlerts}
            disabled={isSendingAlerts}
            className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSendingAlerts ? 'Sending...' : 'Send Alerts'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {mockInsights.map((insight, idx) => (
          <div key={idx} className={`p-6 rounded-[32px] border shadow-sm ${insight.type === 'at-risk' ? 'bg-red-50 border-red-100' : insight.type === 'strength' ? 'bg-emerald-50 border-emerald-100' : 'bg-blue-50 border-blue-100'}`}>
            <div className="flex justify-between items-start mb-4">
              <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${insight.type === 'at-risk' ? 'bg-red-500 text-white' : insight.type === 'strength' ? 'bg-emerald-500 text-white' : 'bg-blue-500 text-white'}`}>
                {insight.type}
              </span>
              <span className="text-2xl font-black text-slate-800 opacity-20">{insight.studentsCount}</span>
            </div>
            <h4 className="font-black text-slate-800 mb-2">{insight.title}</h4>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">{insight.description}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
          <h3 className="text-lg font-black text-slate-800 mb-8 flex items-center gap-2">
            <span className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center text-sm">📊</span>
            Topic Mastery Average
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="topic" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="score" radius={[10, 10, 0, 0]} barSize={40}>
                  {mockPerformanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.score > 70 ? '#10b981' : entry.score > 50 ? '#4f46e5' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
          <h3 className="text-lg font-black text-slate-800 mb-6">Student Engagement</h3>
          <div className="space-y-4">
            {[
              { name: 'Ravi Kumar', progress: 85, status: 'Active' },
              { name: 'Sita Devi', progress: 92, status: 'Active' },
              { name: 'Arjun Singh', progress: 34, status: 'At Risk' },
              { name: 'Meena P.', progress: 78, status: 'Active' },
            ].map((student, idx) => (
              <div key={idx} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-black text-slate-400 shadow-sm">{student.name[0]}</div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-xs font-bold text-slate-800">{student.name}</span>
                    <span className={`text-[8px] font-black uppercase tracking-widest ${student.status === 'At Risk' ? 'text-red-500' : 'text-emerald-500'}`}>{student.status}</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div className={`h-full ${student.status === 'At Risk' ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${student.progress}%` }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherAnalyticsView;
