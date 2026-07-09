import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BookOpen, Activity, Share2, MessageSquare, LogOut, Layout, PlusCircle, Loader } from 'lucide-react';
import ErrorBoundary from './components/ErrorBoundary';

// Lazy load components
const Dashboard = lazy(() => import('./components/Dashboard'));
const Courses = lazy(() => import('./components/Courses'));
const CourseDetails = lazy(() => import('./components/CourseDetails'));
const AIChat = lazy(() => import('./components/AIChat'));
const KnowledgeGraph = lazy(() => import('./components/KnowledgeGraph'));
const Admin = lazy(() => import('./components/Admin'));
const Login = lazy(() => import('./components/Auth').then(module => ({ default: module.default })));
const Register = lazy(() => import('./components/Auth').then(module => ({ default: module.Register })));

// Loading Component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="flex flex-col items-center gap-4">
      <Loader className="animate-spin text-indigo-600" size={40} />
      <p className="text-gray-500 font-medium">加载中...</p>
    </div>
  </div>
);

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-10 text-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

const NavItem = ({ to, icon: Icon, label }) => {
    const location = useLocation();
    const isActive = location.pathname === to;
    return (
        <Link to={to} className={`flex items-center gap-3 p-3 rounded-lg transition-colors mb-1 ${isActive ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700 hover:text-white'}`}>
            <Icon size={20} />
            <span className="font-medium">{label}</span>
        </Link>
    );
};

// Layout with Sidebar
const MainLayout = ({ children }) => {
    const { user, logout } = useAuth();
    
    return (
      <div className="min-h-screen bg-gray-100 flex font-sans">
        {/* Sidebar */}
        <div className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-10">
          <div className="p-6 text-2xl font-bold flex items-center gap-3 text-indigo-400 border-b border-slate-800">
            <BookOpen className="text-indigo-500" /> 
            <span>智慧教育</span>
          </div>
          
          <div className="p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">学习</div>
              <NavItem to="/" icon={Activity} label="仪表盘" />
              <NavItem to="/courses" icon={Layout} label="课程目录" />
              <NavItem to="/chat" icon={MessageSquare} label="AI 助教" />
              <NavItem to="/graph" icon={Share2} label="知识图谱" />
              
              {user?.is_admin && (
                  <>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-6">管理</div>
                    <NavItem to="/admin" icon={PlusCircle} label="后台管理" />
                  </>
              )}
          </div>
          
          <div className="mt-auto p-4 border-t border-slate-800">
            <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/50">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-white shadow-lg">
                {user?.full_name?.[0] || 'U'}
              </div>
              <div className="overflow-hidden flex-1">
                <div className="font-medium truncate">{user?.full_name || 'User'}</div>
                <div className="text-xs text-indigo-400 truncate">{user?.email}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
            {/* Top Bar */}
            <header className="bg-white shadow-sm border-b px-8 py-4 flex justify-between items-center z-0">
                <h1 className="text-xl font-semibold text-gray-800">
                    {user ? `欢迎回来，${user.full_name}！` : '欢迎来到智慧教育平台'}
                </h1>
                <div className="flex items-center gap-4">
                    <button className="text-sm text-gray-500 hover:text-indigo-600">帮助</button>
                    <button onClick={logout} className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-600 cursor-pointer">
                        <LogOut size={16} /> 退出
                    </button>
                </div>
            </header>

            {/* Content Area */}
            <main className="flex-1 overflow-auto p-8">
                {children}
            </main>
        </div>
      </div>
    );
};

function App() {
  return (
    <AuthProvider>
        <Router>
            <Suspense fallback={<PageLoader />}>
              <ErrorBoundary>
                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  
                  <Route path="/" element={
                    <ProtectedRoute>
                      <MainLayout><Dashboard /></MainLayout>
                    </ProtectedRoute>
                  } />
                  <Route path="/courses" element={
                    <ProtectedRoute>
                      <MainLayout><Courses /></MainLayout>
                    </ProtectedRoute>
                  } />
                  <Route path="/courses/:id" element={
                    <ProtectedRoute>
                      <MainLayout><CourseDetails /></MainLayout>
                    </ProtectedRoute>
                  } />
                  <Route path="/chat" element={
                    <ProtectedRoute>
                      <MainLayout><AIChat /></MainLayout>
                    </ProtectedRoute>
                  } />
                  <Route path="/graph" element={
                    <ProtectedRoute>
                      <MainLayout><KnowledgeGraph /></MainLayout>
                    </ProtectedRoute>
                  } />
                  <Route path="/admin" element={
                    <ProtectedRoute>
                      <MainLayout><Admin /></MainLayout>
                    </ProtectedRoute>
                  } />
                </Routes>
              </ErrorBoundary>
            </Suspense>
        </Router>
    </AuthProvider>
  );
}

export default App;
