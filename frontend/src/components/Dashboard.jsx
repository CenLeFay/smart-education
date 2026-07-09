import { useEffect, useState } from 'react';
import { getDashboardStats } from '../api';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getDashboardStats().then(res => setStats(res.data)).catch(err => console.error(err));
  }, []);

  if (!stats) return <div className="p-10 text-center text-gray-500">加载数据中...</div>;

  return (
    <div className="space-y-8 p-6 bg-bg min-h-screen">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-3xl font-bold text-text">学习概览</h2>
          <p className="text-text/70">欢迎回来，继续你的学习之旅</p>
        </div>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[32px] shadow-[0_8px_20px_rgb(0,0,0,0.04)] hover:shadow-[0_16px_32px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 border-2 border-white flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-text/60 font-medium uppercase tracking-wide">总体进度</h3>
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-5xl font-extrabold text-primary">{stats.progress}%</span>
              <span className="text-text/50 font-medium">已完成</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-3 mt-6 overflow-hidden">
              <div className="bg-primary h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${stats.progress}%` }}></div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-8 rounded-[32px] shadow-[0_8px_20px_rgb(0,0,0,0.04)] hover:shadow-[0_16px_32px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 border-2 border-white flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-text/60 font-medium uppercase tracking-wide">已修课程</h3>
            <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-5xl font-extrabold text-secondary">{stats.completed_courses}</span>
            <span className="text-text/50 font-medium">门课程</span>
          </div>
        </div>
        
        <div className="bg-white p-8 rounded-[32px] shadow-[0_8px_20px_rgb(0,0,0,0.04)] hover:shadow-[0_16px_32px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 border-2 border-white flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-text/60 font-medium uppercase tracking-wide">累计学习时长</h3>
            <div className="w-10 h-10 rounded-full bg-cta/10 flex items-center justify-center text-cta">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-5xl font-extrabold text-cta">{stats.learning_hours}</span>
            <span className="text-text/50 font-medium">小时</span>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[32px] shadow-[0_8px_20px_rgb(0,0,0,0.04)] border-2 border-white">
          <h3 className="mb-8 font-bold text-xl text-text flex items-center gap-2">
            <span className="w-2 h-8 bg-primary rounded-full"></span>
            学科能力分析
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height={320} minWidth={0} minHeight={320}>
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={stats.skills_radar}>
                <PolarGrid stroke="#e5e7eb" strokeDasharray="4 4" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#4b5563', fontSize: 13, fontWeight: 600, fontFamily: 'Baloo 2' }} />
                <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                <Radar name="我的得分" dataKey="A" stroke="#0D9488" strokeWidth={3} fill="#0D9488" fillOpacity={0.2} />
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)', padding: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="bg-white p-8 rounded-[32px] shadow-[0_8px_20px_rgb(0,0,0,0.04)] border-2 border-white">
          <h3 className="mb-8 font-bold text-xl text-text flex items-center gap-2">
             <span className="w-2 h-8 bg-cta rounded-full"></span>
             本周学习时长趋势
          </h3>
           <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height={320} minWidth={0} minHeight={320}>
              <BarChart data={stats.weekly_activity} barSize={40}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip cursor={{ fill: '#F0FDFA' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }} />
                <Bar dataKey="hours" fill="#F97316" radius={[8, 8, 8, 8]} name="小时" />
              </BarChart>
            </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
