import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, BookOpen, Clock } from 'lucide-react';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await axios.get('http://localhost:8000/courses/');
      setCourses(res.data);
    } catch (error) {
      console.error("Failed to fetch courses", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'All' || course.category === filter;
    return matchesSearch && matchesFilter;
  });

  const categories = ['All', ...new Set(courses.map(c => c.category))];

  return (
    <div className="space-y-8 p-6 bg-bg min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-text mb-2">课程目录</h2>
          <p className="text-text/70">探索并开始新的学习旅程</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative group">
            <Search className="absolute left-4 top-3 text-text/50 group-hover:text-primary transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="搜索课程..." 
              className="pl-12 pr-4 py-3 border-2 border-transparent bg-white rounded-2xl w-full sm:w-72 focus:border-primary/30 focus:ring-4 focus:ring-primary/10 outline-none shadow-sm hover:shadow-md transition-all text-text placeholder-text/40"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="relative group">
            <Filter className="absolute left-4 top-3 text-text/50 group-hover:text-primary transition-colors" size={20} />
            <select 
              className="pl-12 pr-10 py-3 border-2 border-transparent bg-white rounded-2xl appearance-none focus:border-primary/30 focus:ring-4 focus:ring-primary/10 outline-none cursor-pointer shadow-sm hover:shadow-md transition-all text-text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-32">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map(course => (
            <div key={course.id} className="group bg-white rounded-[24px] shadow-[0_8px_20px_rgb(0,0,0,0.04)] hover:shadow-[0_16px_32px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 border-2 border-white hover:border-primary/20 flex flex-col h-full overflow-hidden relative">
              <div className="h-56 overflow-hidden relative">
                <img 
                  src={course.image_url || 'https://via.placeholder.com/400x200?text=Course'} 
                  alt={course.title} 
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-60"></div>
                <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-bold text-primary shadow-lg border border-white/20">
                  {course.difficulty}
                </div>
                <div className="absolute bottom-4 left-4 text-white font-medium text-sm flex items-center gap-2">
                    <span className="bg-primary/90 px-2 py-0.5 rounded-lg backdrop-blur-md">{course.category}</span>
                </div>
              </div>
              
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-text mb-3 line-clamp-1 group-hover:text-primary transition-colors">{course.title}</h3>
                <p className="text-text/70 text-sm mb-6 line-clamp-2 leading-relaxed flex-1">{course.description}</p>
                
                <div className="flex items-center justify-between text-sm text-text/50 mt-auto mb-6">
                  <div className="flex items-center gap-1.5 bg-bg px-2 py-1 rounded-lg">
                    <BookOpen size={16} className="text-secondary" />
                    <span>AI 导学</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-bg px-2 py-1 rounded-lg">
                    <Clock size={16} className="text-secondary" />
                    <span>12 课时</span>
                  </div>
                </div>
                
                <Link to={`/courses/${course.id}`} className="w-full py-3.5 bg-primary text-white rounded-xl hover:bg-teal-700 hover:shadow-lg hover:shadow-primary/30 transition-all font-bold text-center block active:scale-95 duration-200 flex items-center justify-center gap-2">
                  <span>开始学习</span>
                  <BookOpen size={18} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {!loading && filteredCourses.length === 0 && (
        <div className="text-center py-32 text-text/50 bg-white rounded-[32px] border-4 border-dashed border-gray-100">
          <div className="text-6xl mb-4">🔍</div>
          <p className="font-medium text-lg">没有找到匹配的课程</p>
          <p className="text-sm mt-2">换个关键词试试看？</p>
        </div>
      )}
    </div>
  );
};

export default Courses;
