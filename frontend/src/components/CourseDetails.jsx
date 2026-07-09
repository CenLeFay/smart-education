import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import axios from 'axios';
import { 
  BookOpen, Clock, BarChart, FileText, PlayCircle, 
  CheckCircle, Download, Star, MessageSquare, 
  Save, Share2, Award, X
} from 'lucide-react';

const Spinner = ({ size = 20, className = '' }) => (
  <span
    className={`inline-block rounded-full border-2 border-gray-200 border-t-primary animate-spin ${className}`}
    style={{ width: size, height: size }}
  />
);

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startingAssessment, setStartingAssessment] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [aiMaterials, setAiMaterials] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [userProgress, setUserProgress] = useState(null);
  const [activeChapter, setActiveChapter] = useState(null);
  const [assessmentQuestions, setAssessmentQuestions] = useState(null);
  const [showAssessment, setShowAssessment] = useState(false);
  const [assessmentAnswers, setAssessmentAnswers] = useState({});
  const [submittingAssessment, setSubmittingAssessment] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const [learningTopic, setLearningTopic] = useState(null);
  const [topicContent, setTopicContent] = useState(null);
  const [loadingContent, setLoadingContent] = useState(false);

  useEffect(() => {
    fetchCourse();
    fetchProgress();
  }, [id]);

  useEffect(() => {
    // Check if enrolled but assessment not done
    if (userProgress?.enrolled && !userProgress?.level && !showAssessment && !assessmentResult) {
      // Prompt for assessment or auto-start? 
      // Let's add a button in the UI or auto-start if they just enrolled.
    }
    // If we have a personalized plan, maybe update activeTab or something
  }, [userProgress]);

  useEffect(() => {
    if (activeChapter) {
      fetchNote(activeChapter.id);
    }
  }, [activeChapter]);

  const fetchCourse = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/courses/${id}`);
      setCourse(response.data);
      if (response.data.chapters && response.data.chapters.length > 0) {
        setActiveChapter(response.data.chapters[0]);
      }
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProgress = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:8000/courses/${id}/my-progress`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserProgress(response.data);
      if (response.data.assessment_result) {
        setAssessmentResult({
           level: response.data.level,
           plan: response.data.personalized_plan
        });
      }
      if (response.data.generated_materials) {
        setAiMaterials(response.data.generated_materials);
      }
    } catch (error) {
      console.error('Error fetching progress:', error);
    }
  };

  const startAssessment = async () => {
    setStartingAssessment(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `http://localhost:8000/courses/${id}/assessment/start`, 
        {}, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      const data = response.data;
      const questions = Array.isArray(data?.questions)
        ? data.questions
        : Array.isArray(data)
          ? data
          : [];

      if (questions.length === 0) {
        alert('题目生成失败或为空，请稍后重试');
        return;
      }

      setAssessmentQuestions(questions);
      setAssessmentAnswers(data?.answers && typeof data.answers === 'object' ? data.answers : {});
      setCurrentQuestionIndex(typeof data?.current_index === 'number' ? data.current_index : 0);
      setShowAssessment(true);
    } catch (error) {
      console.error("Error starting assessment:", error);
      alert("无法启动评估，请稍后重试");
    } finally {
      setStartingAssessment(false);
    }
  };

  const saveAndExit = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:8000/courses/${id}/assessment/save`, {
        questions: assessmentQuestions,
        answers: assessmentAnswers,
        current_index: currentQuestionIndex
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowAssessment(false);
      // alert("进度已保存");
    } catch (error) {
      console.error("Error saving assessment progress:", error);
      // Allow exit even if save fails, but warn user
      alert("保存失败，但您可以直接退出");
      setShowAssessment(false);
    }
  };

  const handleTopicClick = async (topic) => {
    setLearningTopic(topic);
    setLoadingContent(true);
    setTopicContent(null);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `http://localhost:8000/courses/${id}/topics/content`,
        { topic },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTopicContent(response.data.content);
    } catch (error) {
      console.error('Failed to fetch topic content:', error);
      setTopicContent('获取内容失败，请稍后重试。');
    } finally {
      setLoadingContent(false);
    }
  };

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await axios.post(`http://localhost:8000/courses/${id}/enroll`);
      alert('成功加入课程！即将开始能力评估...');
      await fetchProgress();
      await startAssessment();
    } catch (error) {
      console.error('Error enrolling:', error);
      alert('加入课程失败，请稍后重试。');
    } finally {
      setEnrolling(false);
    }
  };

  const submitAssessment = async () => {
    setSubmittingAssessment(true);
    try {
      // Format answers as list of objects
      const answersList = Object.keys(assessmentAnswers).map(qId => ({
        id: parseInt(qId),
        answer: assessmentAnswers[qId]
      }));
      
      const response = await axios.post(`http://localhost:8000/courses/${id}/assessment/submit`, answersList);
      setAssessmentResult(response.data);
      setShowAssessment(false);
      fetchProgress(); // Refresh to get updated enrollment data
      alert(`评估完成！您的等级为：${response.data.level}`);
    } catch (error) {
      console.error("Error submitting assessment:", error);
      alert("提交失败，请重试");
    } finally {
      setSubmittingAssessment(false);
    }
  };

  const handleAnswerChange = (questionId, option) => {
    setAssessmentAnswers(prev => ({
      ...prev,
      [questionId]: option
    }));
  };

  const [chapterNote, setChapterNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const fetchNote = async (chapterId) => {
    try {
      const response = await axios.get(`http://localhost:8000/courses/${id}/chapters/${chapterId}/note`);
      setChapterNote(response.data ? response.data.content : '');
    } catch (error) {
      console.error('Error fetching note:', error);
      setChapterNote('');
    }
  };

  const handleGenerateMaterials = async () => {
    setGenerating(true);
    try {
      const response = await axios.post(`http://localhost:8000/courses/${id}/generate-materials`);
      setAiMaterials(response.data);
      setActiveTab('materials');
    } catch (error) {
      console.error('Error generating materials:', error);
      alert('AI生成资料失败，请稍后重试。');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveNote = async () => {
    if (!activeChapter) return;
    setSavingNote(true);
    try {
      await axios.post(`http://localhost:8000/courses/${id}/chapters/${activeChapter.id}/note`, {
        content: chapterNote
      });
      alert('笔记已保存');
    } catch (error) {
      console.error('Error saving note:', error);
      alert('保存失败');
    } finally {
      setSavingNote(false);
    }
  };

  const handleCompleteChapter = async (chapterId) => {
    try {
      await axios.post(`http://localhost:8000/courses/${id}/chapters/${chapterId}/complete`);
      fetchProgress();
      alert('章节已标记为完成！');
    } catch (error) {
      console.error('Error completing chapter:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner size={48} className="border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  if (!course) {
    return <div className="text-center mt-10">课程不存在</div>;
  }

  const isEnrolled = userProgress?.enrolled;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 bg-bg min-h-screen">
      {/* Course Header */}
      <div className="bg-white rounded-[32px] shadow-[0_8px_20px_rgb(0,0,0,0.04)] border-2 border-white overflow-hidden">
        <div className="md:flex">
          <div className="md:w-1/3 h-64 md:h-auto relative">
            <img 
              src={course.image_url || "https://via.placeholder.com/800x400"} 
              alt={course.title} 
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-bold text-primary shadow-lg border border-white/20">
              {course.category}
            </div>
          </div>
          <div className="p-8 md:w-2/3 flex flex-col">
            <h1 className="text-4xl font-extrabold text-text mb-4 tracking-tight">{course.title}</h1>
            <p className="text-text/70 mb-6 line-clamp-3 flex-1 leading-relaxed text-lg">{course.description}</p>
            
            <div className="flex flex-wrap gap-6 mb-8 text-sm text-text/60 font-medium">
              <div className="flex items-center bg-bg px-3 py-1.5 rounded-lg">
                <Clock size={18} className="mr-2 text-secondary" />
                <span>4周课程</span>
              </div>
              <div className="flex items-center bg-bg px-3 py-1.5 rounded-lg">
                <BarChart size={18} className="mr-2 text-secondary" />
                <span>{course.difficulty}</span>
              </div>
            </div>

            {isEnrolled ? (
              <div className="bg-primary/5 p-6 rounded-2xl border-2 border-primary/10">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-bold text-primary text-lg">学习进度</span>
                  <span className="font-extrabold text-primary text-xl">{userProgress.progress}%</span>
                </div>
                <div className="w-full bg-white rounded-full h-3 overflow-hidden shadow-inner">
                  <div className="bg-primary h-3 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(13,148,136,0.4)]" style={{ width: `${userProgress.progress}%` }}></div>
                </div>
              </div>
            ) : (
              <button 
                onClick={handleEnroll}
                disabled={enrolling || startingAssessment}
                className="self-start bg-primary text-white px-8 py-4 rounded-xl hover:bg-teal-700 hover:shadow-lg hover:shadow-primary/30 transition-all font-bold text-lg flex items-center gap-3 active:scale-95 duration-200"
              >
                <BookOpen size={24} />
                <span>立即加入课程</span>
                {(enrolling || startingAssessment) && <Spinner size={24} className="border-white/30 border-t-white" />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Tabs & Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tabs */}
          <div className="bg-white rounded-[24px] shadow-[0_8px_20px_rgb(0,0,0,0.04)] border-2 border-white p-2 flex gap-2 overflow-x-auto">
            {['overview', 'syllabus', 'materials', 'reviews'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
                  activeTab === tab 
                    ? 'bg-primary/10 text-primary shadow-sm' 
                    : 'text-text/60 hover:bg-bg hover:text-text'
                }`}
              >
                {tab === 'overview' && '课程介绍'}
                {tab === 'syllabus' && '教学大纲'}
                {tab === 'materials' && 'AI 学习资料'}
                {tab === 'reviews' && '用户评价'}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="bg-white rounded-[32px] shadow-[0_8px_20px_rgb(0,0,0,0.04)] border-2 border-white p-8 min-h-[400px]">
            {activeTab === 'overview' && (
              <div className="prose max-w-none text-text/80">
                <h3 className="text-2xl font-bold text-text mb-6 flex items-center gap-2">
                   <span className="w-2 h-8 bg-primary rounded-full"></span>
                   课程详情
                </h3>
                <p className="leading-relaxed text-lg">{course.description}</p>
                <h3 className="text-2xl font-bold text-text mt-10 mb-6 flex items-center gap-2">
                   <span className="w-2 h-8 bg-secondary rounded-full"></span>
                   你将学到什么
                </h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 list-none pl-0">
                  <li className="flex items-start gap-3 bg-bg p-4 rounded-xl border border-white shadow-sm">
                    <CheckCircle className="text-primary mt-1" size={20} />
                    <span>掌握核心概念与理论基础</span>
                  </li>
                  <li className="flex items-start gap-3 bg-bg p-4 rounded-xl border border-white shadow-sm">
                    <CheckCircle className="text-primary mt-1" size={20} />
                    <span>通过实战项目提升动手能力</span>
                  </li>
                  <li className="flex items-start gap-3 bg-bg p-4 rounded-xl border border-white shadow-sm">
                    <CheckCircle className="text-primary mt-1" size={20} />
                    <span>获得行业专家的指导与反馈</span>
                  </li>
                  <li className="flex items-start gap-3 bg-bg p-4 rounded-xl border border-white shadow-sm">
                    <CheckCircle className="text-primary mt-1" size={20} />
                    <span>构建完整的知识体系</span>
                  </li>
                </ul>
              </div>
            )}

            {activeTab === 'syllabus' && (
              <div className="space-y-6">
                {assessmentResult?.plan ? (
                    <div className="space-y-6">
                        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 rounded-xl text-white mb-6">
                            <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                                <Award /> 个性化学习路径
                            </h3>
                            <p className="opacity-90">
                                根据您的测试结果，我们为您定制了 <strong>{assessmentResult.level}</strong> 阶段的学习计划。
                            </p>
                        </div>

                        {assessmentResult.plan.map((stage, sIdx) => (
                            <div key={sIdx} className="border border-gray-200 rounded-xl overflow-hidden">
                                <div className="bg-gray-50 p-4 border-b border-gray-100 font-bold text-gray-800">
                                    {stage.stage} - {stage.description}
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {stage.chapters.map((chapter, cIdx) => (
                                        <div key={cIdx} className="p-4 hover:bg-gray-50 transition-colors">
                                            <div className="flex justify-between items-start mb-2">
                                                <h5 className="font-bold text-gray-800">{chapter.title}</h5>
                                                {isEnrolled && (
                                                    <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                                                        推荐
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-600 mb-3">{chapter.content}</p>
                                            {isEnrolled && (
                                                <button 
                                                    onClick={() => alert("开始学习此章节...")}
                                                    className="text-sm text-indigo-600 font-medium hover:underline flex items-center gap-1"
                                                >
                                                    <PlayCircle size={14} /> 开始学习
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                (!course.chapters || course.chapters.length === 0) ? (
                  <div className="text-center py-16 px-6 bg-white rounded-[32px] border-2 border-dashed border-gray-200">
                    <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Award size={40} className="text-primary" />
                    </div>
                    <h3 className="text-2xl font-bold text-text mb-3">暂无个性化大纲</h3>
                    <p className="text-text/60 mb-8 max-w-md mx-auto text-lg">
                        看起来您还没有进行 AI 能力评估。完成评估后，我们将为您生成专属的学习路径。
                    </p>
                    {isEnrolled ? (
                        <button 
                            onClick={startAssessment}
                            disabled={startingAssessment}
                            className="bg-primary text-white px-8 py-3.5 rounded-xl font-bold hover:bg-teal-700 transition-all shadow-lg shadow-primary/20 hover:-translate-y-1 active:scale-95 duration-200 flex items-center gap-2 mx-auto"
                        >
                            <PlayCircle size={20} />
                            <span>开始能力评估</span>
                            {startingAssessment && <Spinner size={20} className="border-white/30 border-t-white" />}
                        </button>
                    ) : (
                        <button 
                            onClick={handleEnroll}
                            className="bg-primary text-white px-8 py-3.5 rounded-xl font-bold hover:bg-teal-700 transition-all shadow-lg shadow-primary/20 hover:-translate-y-1 active:scale-95 duration-200 flex items-center gap-2 mx-auto"
                        >
                            <BookOpen size={20} /> 加入课程并评估
                        </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {course.chapters.map((chapter, index) => (
                      <div key={chapter.id} className={`border rounded-lg overflow-hidden ${activeChapter?.id === chapter.id ? 'border-indigo-200 ring-2 ring-indigo-50' : 'border-gray-200'}`}>
                        <button 
                          onClick={() => setActiveChapter(chapter)}
                          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-sm font-bold text-gray-500">
                              {index + 1}
                            </div>
                            <span className="font-medium text-gray-800">{chapter.title}</span>
                          </div>
                          {activeChapter?.id === chapter.id ? <BookOpen size={18} className="text-indigo-600" /> : <PlayCircle size={18} className="text-gray-400" />}
                        </button>
                        
                        {activeChapter?.id === chapter.id && (
                          <div className="p-6 bg-white border-t border-gray-100">
                            <div className="mb-6">
                                <h4 className="font-bold text-gray-800 mb-2">本章内容</h4>
                                <p className="text-gray-600 text-sm mb-4">{chapter.content || "本章暂无详细文本内容，请观看视频或下载课件。"}</p>
                                <div className="flex gap-3">
                                    <button className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-sm hover:bg-indigo-100 transition-colors">
                                        <Download size={16} /> 下载课件
                                    </button>
                                    {isEnrolled && (
                                        <button 
                                            onClick={() => handleCompleteChapter(chapter.id)}
                                            className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg text-sm hover:bg-green-100 transition-colors"
                                        >
                                            <CheckCircle size={16} /> 标记为完成
                                        </button>
                                    )}
                                </div>
                            </div>
                            
                            {isEnrolled && (
                                <div className="mt-6 pt-6 border-t border-gray-100">
                                    <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                                        <FileText size={18} /> 在线笔记
                                    </h4>
                                    <textarea
                                        value={chapterNote}
                                        onChange={(e) => setChapterNote(e.target.value)}
                                        placeholder="在这里记录你的学习笔记..."
                                        className="w-full h-32 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm resize-none mb-3"
                                    ></textarea>
                                    <button 
                                        onClick={handleSaveNote}
                                        disabled={savingNote}
                                        className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg text-sm hover:bg-gray-700 transition-colors"
                                    >
                                        <Save size={16} /> {savingNote ? '保存中...' : '保存笔记'}
                                    </button>
                                </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'materials' && (
              <div className="animate-fade-in">
                {!aiMaterials ? (
                   <div className="text-center py-16 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100">
                     <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-100">
                        <Share2 size={32} className="text-indigo-600" />
                     </div>
                     <h3 className="text-2xl font-bold text-gray-800 mb-3">AI 智能学习向导</h3>
                     <p className="text-gray-600 mb-8 max-w-md mx-auto">让 AI 为您量身定制专属学习资料，包含学习目标、周计划及精选资源。</p>
                     <button 
                       onClick={handleGenerateMaterials}
                       disabled={generating}
                       className="bg-indigo-600 text-white px-8 py-4 rounded-xl hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-200 font-medium flex items-center gap-3 mx-auto disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-1"
                     >
                      {generating ? <Spinner size={20} className="border-white/30 border-t-white" /> : <Share2 size={20} />}
                       立即生成资料
                     </button>
                   </div>
                ) : (
                  <div className="space-y-8">
                    {aiMaterials.error ? (
                        <div className="p-6 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-4">
                            <X size={24} />
                            <div>
                                <div className="font-bold">生成遇到问题</div>
                                <div className="text-sm opacity-80">{aiMaterials.raw}</div>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Learning Objectives Card */}
                            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 rounded-2xl text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                                <div className="relative z-10">
                                    <h4 className="text-2xl font-bold mb-6 flex items-center gap-3">
                                        <Award size={28} /> 核心学习目标
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {aiMaterials.learning_objectives?.map((obj, i) => (
                                            <div key={i} className="flex items-start gap-3 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
                                                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
                                                    <CheckCircle size={14} />
                                                </div>
                                                <span className="font-medium opacity-95">{obj}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Study Plan Timeline */}
                            <div>
                                <h4 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                                    <Clock className="text-indigo-600" /> 推荐学习计划
                                </h4>
                                <div className="space-y-4">
                                    {aiMaterials.study_plan?.map((plan, i) => (
                                        <div key={i} className="group flex bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-all hover:border-indigo-200">
                                            <div className="bg-indigo-50 w-24 flex flex-col items-center justify-center p-4 border-r border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                                <span className="text-xs font-bold uppercase tracking-wider opacity-70">Week</span>
                                                <span className="text-3xl font-bold">{plan.week}</span>
                                            </div>
                                            <div className="p-5 flex-1">
                                                <div 
                                                    className="font-bold text-lg text-gray-800 mb-2 group-hover:text-indigo-600 cursor-pointer transition-colors flex items-center gap-2"
                                                    onClick={() => handleTopicClick(plan.topic)}
                                                >
                                                    {plan.topic}
                                                    <BookOpen size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                                <div className="text-gray-600 text-sm flex items-start gap-2">
                                                    <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded">Activities</span>
                                                    {plan.activities?.join(', ')}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Resources Grid */}
                            <div>
                                <h4 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                                    <BookOpen className="text-purple-600" /> 精选资源
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {aiMaterials.resources?.map((res, i) => (
                                        <a key={i} href={res.url || '#'} target="_blank" rel="noopener noreferrer" className="group block p-5 bg-white border border-gray-100 rounded-xl hover:border-purple-200 hover:shadow-lg hover:shadow-purple-50 transition-all">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-md uppercase tracking-wider">{res.type}</div>
                                                <Share2 size={16} className="text-gray-300 group-hover:text-purple-500 transition-colors" />
                                            </div>
                                            <div className="font-bold text-gray-800 mb-1 truncate group-hover:text-purple-700 transition-colors">{res.title}</div>
                                            <div className="text-xs text-gray-400">点击访问资源</div>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                <div className="flex items-center gap-4 p-6 bg-gray-50 rounded-xl">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-gray-800">4.8</div>
                    <div className="flex text-yellow-400 text-sm my-1">
                      {[1,2,3,4,5].map(i => <Star key={i} size={14} fill="currentColor" />)}
                    </div>
                    <div className="text-xs text-gray-500">基于 128 条评价</div>
                  </div>
                  <div className="flex-1 border-l border-gray-200 pl-6 space-y-2">
                    {[5,4,3,2,1].map(star => (
                      <div key={star} className="flex items-center gap-2 text-sm">
                        <span className="w-3 text-gray-500">{star}</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                          <div className="bg-yellow-400 h-1.5 rounded-full" style={{ width: star === 5 ? '70%' : star === 4 ? '20%' : '5%' }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {[
                    { user: "张三", date: "2天前", rating: 5, content: "课程内容非常实用，老师讲得很透彻！" },
                    { user: "李四", date: "1周前", rating: 4, content: "很好的入门课程，建议增加一些实战案例。" },
                  ].map((review, i) => (
                    <div key={i} className="border-b border-gray-100 pb-4 last:border-0">
                      <div className="flex justify-between mb-2">
                        <div className="font-medium text-gray-800">{review.user}</div>
                        <div className="text-xs text-gray-500">{review.date}</div>
                      </div>
                      <div className="flex text-yellow-400 text-xs mb-2">
                        {[...Array(review.rating)].map((_, i) => <Star key={i} size={12} fill="currentColor" />)}
                      </div>
                      <p className="text-gray-600 text-sm">{review.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Info */}
        <div className="space-y-6">
          <div className="bg-white rounded-[32px] shadow-[0_8px_20px_rgb(0,0,0,0.04)] border-2 border-white p-8">
            <h3 className="font-bold text-text mb-4 text-xl">AI 智能助教</h3>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-bg border border-white shadow-sm flex items-center justify-center text-3xl">🤖</div>
              <div>
                <div className="font-bold text-text text-lg">智学助手</div>
                <div className="text-sm text-text/60">24/7 在线答疑</div>
              </div>
            </div>
            <p className="text-sm text-text/70 mb-6 leading-relaxed">随时为您解答课程疑问，提供个性化学习建议和代码纠错服务。</p>
            <button 
                onClick={() => navigate('/chat')}
                className="w-full py-3.5 border-2 border-primary text-primary rounded-xl hover:bg-primary hover:text-white transition-all text-sm font-bold flex items-center justify-center gap-2 shadow-sm hover:shadow-lg hover:shadow-primary/20 active:scale-95 duration-200"
            >
              <MessageSquare size={18} /> 向 AI 提问
            </button>
          </div>

          <div className="bg-white rounded-[32px] shadow-[0_8px_20px_rgb(0,0,0,0.04)] border-2 border-white p-8">
            <h3 className="font-bold text-text mb-6 text-xl">课程特色</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm text-text/70 bg-bg p-3 rounded-xl border border-white shadow-sm">
                <Award className="text-secondary shrink-0" size={20} />
                <span className="font-medium">完成课程可获得认证证书</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-text/70 bg-bg p-3 rounded-xl border border-white shadow-sm">
                <MessageSquare className="text-secondary shrink-0" size={20} />
                <span className="font-medium">专属学习群答疑解惑</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-text/70 bg-bg p-3 rounded-xl border border-white shadow-sm">
                <Download className="text-secondary shrink-0" size={20} />
                <span className="font-medium">配套源码与课件下载</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      {/* Assessment Modal */}
      {showAssessment && assessmentQuestions && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-[32px] shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col transform transition-all scale-100 border-4 border-white">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white z-10">
              <div>
                <h3 className="text-2xl font-bold text-text flex items-center gap-2">
                    <Award className="text-primary" /> 入学能力评估
                </h3>
                <p className="text-sm text-text/50 mt-1 font-medium">
                    问题 {currentQuestionIndex + 1} / {assessmentQuestions.length}
                </p>
              </div>
              <button 
                onClick={saveAndExit}
                className="text-text/40 hover:text-text/80 p-2 hover:bg-bg rounded-full transition-colors"
                title="保存并退出"
              >
                <X size={28} />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-bg h-2">
                <div 
                    className="bg-primary h-2 rounded-r-full transition-all duration-500 ease-out shadow-[0_0_10px_rgba(13,148,136,0.4)]"
                    style={{ width: `${((currentQuestionIndex + 1) / Math.max(1, assessmentQuestions.length)) * 100}%` }}
                ></div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-8 bg-bg">
              {assessmentQuestions[currentQuestionIndex] ? (
                  <div className="max-w-2xl mx-auto">
                      <h4 className="text-2xl font-bold text-text mb-8 leading-relaxed">
                          {assessmentQuestions[currentQuestionIndex].question}
                      </h4>
                      
                      <div className="space-y-4">
                          {assessmentQuestions[currentQuestionIndex].options.map((option, idx) => {
                              const qId = assessmentQuestions[currentQuestionIndex].id;
                              const isSelected = assessmentAnswers[qId] === option;
                              return (
                                  <div 
                                      key={idx}
                                      onClick={() => handleAnswerChange(qId, option)}
                                      className={`p-6 rounded-[20px] border-2 cursor-pointer transition-all duration-200 flex items-center gap-5 group ${
                                          isSelected 
                                          ? 'border-primary bg-primary/5 shadow-md shadow-primary/10' 
                                          : 'border-white bg-white hover:border-primary/30 hover:shadow-md hover:-translate-y-0.5'
                                      }`}
                                  >
                                      <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                          isSelected ? 'border-primary bg-primary' : 'border-gray-200 group-hover:border-primary/50 bg-bg'
                                      }`}>
                                          {isSelected && <CheckCircle size={16} className="text-white" />}
                                      </div>
                                      <span className={`text-lg ${
                                        isSelected ? 'text-primary font-bold' : 'text-text/80 font-medium'
                                      }`}>
                                          {option}
                                      </span>
                                  </div>
                              );
                          })}
                      </div>
                  </div>
              ) : (
                  <div className="text-center py-10 text-text/50">加载问题中...</div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 bg-white flex justify-between items-center">
              <button
                onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                disabled={currentQuestionIndex === 0}
                className="px-6 py-3 rounded-xl text-text/60 font-bold hover:bg-bg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                上一题
              </button>

              <div className="flex gap-4">
                  <button
                    onClick={saveAndExit}
                    className="px-6 py-3 rounded-xl text-primary font-bold border-2 border-primary/20 hover:bg-primary/5 transition-colors"
                  >
                    保存进度
                  </button>
                  
                  {currentQuestionIndex === assessmentQuestions.length - 1 ? (
                    <button
                        onClick={submitAssessment}
                        disabled={submittingAssessment}
                        className="px-8 py-3 rounded-xl bg-primary text-white font-bold hover:bg-teal-700 shadow-lg shadow-primary/30 transition-all flex items-center gap-2 active:scale-95 duration-200"
                    >
                        {submittingAssessment ? <Spinner size={20} className="border-white/30 border-t-white" /> : <CheckCircle size={20} />}
                        提交评估
                    </button>
                  ) : (
                    <button
                        onClick={() => setCurrentQuestionIndex(prev => Math.min(assessmentQuestions.length - 1, prev + 1))}
                        className="px-8 py-3 rounded-xl bg-text text-white font-bold hover:bg-gray-700 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl active:scale-95 duration-200"
                    >
                        下一题 <PlayCircle size={18} />
                    </button>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Learning Topic Modal */}
      {learningTopic && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">{learningTopic}</h3>
              <button 
                onClick={() => setLearningTopic(null)}
                className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-8 overflow-y-auto flex-1">
              {loadingContent ? (
                <div className="flex flex-col items-center justify-center h-64">
                  <Spinner size={48} className="border-indigo-200 border-t-indigo-600 mb-4" />
                  <p className="text-gray-500">AI 正在为您生成专属学习内容...</p>
                </div>
              ) : (
                <div className="prose max-w-none pb-8">
                  <ReactMarkdown
                    components={{
                        h1: ({ ...props }) => <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 mb-6 mt-8" {...props} />,
                        h2: ({ ...props }) => <h2 className="text-2xl font-bold text-gray-800 mb-4 mt-8 border-l-4 border-indigo-500 pl-4" {...props} />,
                        h3: ({ ...props }) => <h3 className="text-xl font-bold text-gray-800 mb-3 mt-6" {...props} />,
                        p: ({ ...props }) => <p className="text-gray-600 leading-relaxed mb-4" {...props} />,
                        ul: ({ ...props }) => <ul className="space-y-3 mb-6" {...props} />,
                        li: ({ ...props }) => (
                            <li className="flex items-start gap-2 text-gray-700">
                                <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span>
                                <span className="flex-1" {...props} />
                            </li>
                        ),
                        ol: ({ ...props }) => <ol className="list-decimal list-inside space-y-2 mb-6 text-gray-700 font-medium" {...props} />,
                        code: ({ inline, children, ...props }) => {
                            return inline ? (
                                <code className="bg-gray-100 text-indigo-600 px-1.5 py-0.5 rounded text-sm font-mono" {...props}>{children}</code>
                            ) : (
                                <div className="bg-slate-900 text-slate-100 rounded-xl p-5 my-6 overflow-x-auto shadow-xl shadow-slate-200 border border-slate-800">
                                    <code className="font-mono text-sm leading-relaxed block" {...props}>{children}</code>
                                </div>
                            )
                        },
                        blockquote: ({ ...props }) => <blockquote className="border-l-4 border-purple-500 bg-gradient-to-r from-purple-50 to-white p-4 rounded-r-lg my-6 text-gray-700 italic shadow-sm" {...props} />,
                        strong: ({ ...props }) => <strong className="font-bold text-gray-900" {...props} />,
                        a: ({ ...props }) => <a className="text-indigo-600 hover:text-indigo-800 underline underline-offset-2 transition-colors" {...props} />,
                        img: ({ ...props }) => <img className="rounded-xl shadow-lg my-6 max-w-full" {...props} alt={props.alt || ''} />,
                    }}
                  >
                    {topicContent}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default CourseDetails;
