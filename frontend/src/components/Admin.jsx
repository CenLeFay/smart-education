import { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, BookOpen, BarChart2, Plus, Trash2, Edit, Sparkles, X, Check, Search } from 'lucide-react';

const Admin = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    users: 0,
    courses: 0,
    enrollments: 0
  });
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Edit States
  const [editingUser, setEditingUser] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [showAddCourse, setShowAddCourse] = useState(false);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch Stats
      if (activeTab === 'overview') {
        const res = await axios.get('http://localhost:8000/admin/stats', getAuthHeader());
        setStats(res.data);
      }
      
      // Fetch Users
      if (activeTab === 'users' || activeTab === 'overview') {
        const res = await axios.get('http://localhost:8000/admin/users', getAuthHeader());
        setUsers(res.data);
      }
      
      // Fetch Courses
      if (activeTab === 'courses' || activeTab === 'overview') {
        const res = await axios.get('http://localhost:8000/courses/');
        setCourses(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch admin data", error);
      if (error.response?.status === 403) {
        alert("权限不足：仅管理员可访问此页面");
      }
    } finally {
      setLoading(false);
    }
  };

  // --- User Operations ---
  const handleUpdateUserRole = async (userId, isAdmin, isActive) => {
    try {
      await axios.put(
        `http://localhost:8000/admin/users/${userId}/role`,
        { is_admin: isAdmin, is_active: isActive },
        getAuthHeader()
      );
      fetchData();
      setEditingUser(null);
    } catch (error) {
      alert('更新失败');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('确定要删除此用户吗？此操作不可恢复。')) return;
    try {
      await axios.delete(`http://localhost:8000/admin/users/${userId}`, getAuthHeader());
      setUsers(users.filter(u => u.id !== userId));
    } catch (error) {
      alert('删除失败');
    }
  };

  // --- Course Operations ---
  const handleAddCourse = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newCourse = {
        title: formData.get('title'),
        description: formData.get('description'),
        category: formData.get('category'),
        difficulty: formData.get('difficulty'),
        image_url: formData.get('image_url') || 'https://via.placeholder.com/600x400'
    };
    
    try {
        await axios.post('http://localhost:8000/courses/', newCourse, getAuthHeader());
        alert('课程添加成功');
        setShowAddCourse(false);
        fetchData();
    } catch (error) {
        alert('添加失败');
    }
  };

  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const updatedCourse = {
        title: formData.get('title'),
        description: formData.get('description'),
        category: formData.get('category'),
        difficulty: formData.get('difficulty'),
        image_url: formData.get('image_url')
    };

    try {
        await axios.put(`http://localhost:8000/admin/courses/${editingCourse.id}`, updatedCourse, getAuthHeader());
        alert('更新成功');
        setEditingCourse(null);
        fetchData();
    } catch (error) {
        alert('更新失败');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('确定要删除此课程吗？相关的学习记录可能会受到影响。')) return;
    try {
      await axios.delete(`http://localhost:8000/admin/courses/${courseId}`, getAuthHeader());
      setCourses(courses.filter(c => c.id !== courseId));
    } catch (error) {
      alert('删除失败');
    }
  };

  const handleGenerateGuide = async (courseId) => {
    try {
        alert('正在生成AI学习指南，请稍候...');
        await axios.post(`http://localhost:8000/courses/${courseId}/generate-materials`, {}, getAuthHeader());
        alert('生成成功！');
    } catch (error) {
        console.error(error);
        alert('生成失败');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">管理员控制台</h2>
        <div className="text-sm text-gray-500">
          最后更新: {new Date().toLocaleTimeString()}
        </div>
      </div>
      
      {/* Tabs */}
      <div className="bg-white p-1 rounded-xl inline-flex shadow-sm border border-gray-100">
        {[
            { id: 'overview', label: '概览', icon: BarChart2 },
            { id: 'users', label: '用户管理', icon: Users },
            { id: 'courses', label: '课程管理', icon: BookOpen }
        ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-2.5 rounded-lg font-medium text-sm flex items-center gap-2 transition-all ${
                  activeTab === tab.id 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
        ))}
      </div>

      {/* Content */}
      <div className="min-h-[500px]">
        {loading && <div className="text-center py-10 text-gray-500">加载中...</div>}
        
        {!loading && activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-2xl text-white shadow-lg shadow-blue-200">
              <div className="flex items-center gap-4 mb-2">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Users size={24} />
                </div>
                <div className="text-blue-100 font-medium">总用户数</div>
              </div>
              <div className="text-4xl font-bold">{stats.users}</div>
            </div>
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 p-6 rounded-2xl text-white shadow-lg shadow-indigo-200">
              <div className="flex items-center gap-4 mb-2">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <BookOpen size={24} />
                </div>
                <div className="text-indigo-100 font-medium">在线课程</div>
              </div>
              <div className="text-4xl font-bold">{stats.courses}</div>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-2xl text-white shadow-lg shadow-purple-200">
              <div className="flex items-center gap-4 mb-2">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <BarChart2 size={24} />
                </div>
                <div className="text-purple-100 font-medium">总学习记录</div>
              </div>
              <div className="text-4xl font-bold">{stats.enrollments}</div>
            </div>
          </div>
        )}

        {!loading && activeTab === 'users' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 text-lg">系统用户</h3>
              <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                 <input type="text" placeholder="搜索用户..." className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600 border-b border-gray-100">
                    <tr>
                    <th className="p-4 font-semibold">ID</th>
                    <th className="p-4 font-semibold">姓名</th>
                    <th className="p-4 font-semibold">邮箱</th>
                    <th className="p-4 font-semibold">角色</th>
                    <th className="p-4 font-semibold">状态</th>
                    <th className="p-4 font-semibold text-right">操作</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {users.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-4 text-gray-500">#{u.id}</td>
                        <td className="p-4 font-medium text-gray-900">
                            {editingUser?.id === u.id ? (
                                <span className="text-gray-400">{u.full_name} (不可更改)</span>
                            ) : u.full_name}
                        </td>
                        <td className="p-4 text-gray-500">{u.email}</td>
                        <td className="p-4">
                            {editingUser?.id === u.id ? (
                                <select 
                                    value={editingUser.is_admin} 
                                    onChange={e => setEditingUser({...editingUser, is_admin: e.target.value === 'true'})}
                                    className="border rounded p-1 text-xs"
                                >
                                    <option value="false">学生</option>
                                    <option value="true">管理员</option>
                                </select>
                            ) : (
                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${u.is_admin ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                                    {u.is_admin ? '管理员' : '学生'}
                                </span>
                            )}
                        </td>
                        <td className="p-4">
                            {editingUser?.id === u.id ? (
                                <select 
                                    value={editingUser.is_active} 
                                    onChange={e => setEditingUser({...editingUser, is_active: e.target.value === 'true'})}
                                    className="border rounded p-1 text-xs"
                                >
                                    <option value="true">正常</option>
                                    <option value="false">禁用</option>
                                </select>
                            ) : (
                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {u.is_active ? '正常' : '禁用'}
                                </span>
                            )}
                        </td>
                        <td className="p-4 text-right">
                            {editingUser?.id === u.id ? (
                                <div className="flex justify-end gap-2">
                                    <button 
                                        onClick={() => handleUpdateUserRole(u.id, editingUser.is_admin, editingUser.is_active)}
                                        className="p-1.5 bg-green-100 text-green-600 rounded hover:bg-green-200"
                                    >
                                        <Check size={16} />
                                    </button>
                                    <button 
                                        onClick={() => setEditingUser(null)}
                                        className="p-1.5 bg-gray-100 text-gray-600 rounded hover:bg-gray-200"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ) : (
                                <div className="flex justify-end gap-2">
                                    <button 
                                        onClick={() => setEditingUser({ ...u })}
                                        className="p-1.5 hover:bg-indigo-50 text-indigo-600 rounded transition-colors"
                                        title="编辑权限"
                                    >
                                        <Edit size={16} />
                                    </button>
                                    <button 
                                        onClick={() => handleDeleteUser(u.id)}
                                        className="p-1.5 hover:bg-red-50 text-red-600 rounded transition-colors"
                                        title="删除用户"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            )}
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
          </div>
        )}

        {!loading && activeTab === 'courses' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input type="text" placeholder="搜索课程..." className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <button 
                    onClick={() => setShowAddCourse(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <Plus size={18} /> 发布新课程
                </button>
            </div>

            {/* Add Course Form */}
            {showAddCourse && (
                <div className="bg-white p-6 rounded-2xl border-2 border-indigo-100 shadow-lg animate-fade-in">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-lg text-gray-800">发布新课程</h3>
                        <button onClick={() => setShowAddCourse(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
                    </div>
                    <form onSubmit={handleAddCourse} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">课程标题</label>
                                <input name="title" required className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="例如：Python 基础教程" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">封面图片 URL</label>
                                <input name="image_url" className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="https://..." />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">课程简介</label>
                            <textarea name="description" required rows="3" className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="简要描述课程内容..."></textarea>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                                <select name="category" className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                                    <option>编程开发</option>
                                    <option>人工智能</option>
                                    <option>数据科学</option>
                                    <option>前端开发</option>
                                    <option>后端开发</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">难度</label>
                                <select name="difficulty" className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                                    <option>Beginner</option>
                                    <option>Intermediate</option>
                                    <option>Advanced</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 pt-2">
                            <button type="button" onClick={() => setShowAddCourse(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">取消</button>
                            <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium shadow-sm">确认发布</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 gap-4">
                {courses.map(c => (
                  <div key={c.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex gap-5">
                    <img src={c.image_url || "https://via.placeholder.com/150"} alt="" className="w-32 h-24 object-cover rounded-lg bg-gray-50 flex-shrink-0" />
                    
                    {editingCourse?.id === c.id ? (
                        <form onSubmit={handleUpdateCourse} className="flex-1 space-y-3">
                            <input name="title" defaultValue={c.title} className="w-full font-bold border rounded p-1" />
                            <textarea name="description" defaultValue={c.description} className="w-full text-sm border rounded p-1" rows="2" />
                            <div className="flex gap-2">
                                <select name="category" defaultValue={c.category} className="text-xs border rounded p-1">
                                    <option>编程开发</option>
                                    <option>人工智能</option>
                                    <option>数据科学</option>
                                    <option>前端开发</option>
                                </select>
                                <select name="difficulty" defaultValue={c.difficulty} className="text-xs border rounded p-1">
                                    <option>Beginner</option>
                                    <option>Intermediate</option>
                                    <option>Advanced</option>
                                </select>
                                <input name="image_url" defaultValue={c.image_url} className="text-xs border rounded p-1 flex-1" placeholder="Image URL" />
                            </div>
                            <div className="flex gap-2">
                                <button type="submit" className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700">保存</button>
                                <button type="button" onClick={() => setEditingCourse(null)} className="px-3 py-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300">取消</button>
                            </div>
                        </form>
                    ) : (
                        <div className="flex-1 flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start">
                                    <h4 className="font-bold text-gray-800 text-lg">{c.title}</h4>
                                    <span className={`text-xs px-2 py-1 rounded font-medium ${
                                        c.difficulty === 'Beginner' ? 'bg-green-100 text-green-700' : 
                                        c.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-700' : 
                                        'bg-red-100 text-red-700'
                                    }`}>{c.difficulty}</span>
                                </div>
                                <p className="text-gray-500 text-sm mt-1 line-clamp-2">{c.description}</p>
                            </div>
                            
                            <div className="flex items-center justify-between mt-3">
                                <span className="text-xs font-medium text-gray-400 bg-gray-50 px-2 py-1 rounded">{c.category}</span>
                                <div className="flex gap-2">
                                    <button onClick={() => handleGenerateGuide(c.id)} className="flex items-center gap-1 px-3 py-1.5 text-purple-600 bg-purple-50 hover:bg-purple-100 rounded-lg text-xs font-medium transition-colors">
                                        <Sparkles size={14}/> AI 优化
                                    </button>
                                    <button onClick={() => setEditingCourse(c)} className="flex items-center gap-1 px-3 py-1.5 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg text-xs font-medium transition-colors">
                                        <Edit size={14}/> 编辑
                                    </button>
                                    <button onClick={() => handleDeleteCourse(c.id)} className="flex items-center gap-1 px-3 py-1.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg text-xs font-medium transition-colors">
                                        <Trash2 size={14}/> 删除
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
