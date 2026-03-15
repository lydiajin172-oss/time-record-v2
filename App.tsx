import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Settings, Calendar, Plus, ChevronLeft, ChevronRight, BarChart3, 
  Trash2, X, PlusCircle, Palette, Bell, BellOff, Sparkles, 
  Target, CheckCircle2, Trophy, Clock, PieChart, TrendingUp, 
  MessageCircleHeart, Smartphone, Dumbbell, Coffee, BrainCircuit,
  LayoutGrid, Tags, SlidersHorizontal, ArrowLeftToLine, Download, Upload,
  ChevronDown, ChevronUp, AlertCircle, Check, Timer, Trash, Database,
  RotateCcw, MoveHorizontal, Eye, EyeOff, Monitor, Smartphone as SmartphoneIcon,
  Cloud, DownloadCloud // 新增图标
} from 'lucide-react';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addDays, parseISO, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { zhCN } from 'date-fns/locale/zh-CN';
import { Category, Activity, TimeRecord, AppSettings, Goal, GoalFrequency, GoalOperator } from './types';
import { DEFAULT_CATEGORIES, DEFAULT_ACTIVITIES, INITIAL_SETTINGS } from './constants';
import { cloudService } from './services/tcbService';
type SettingsTab = 'goals' | 'categories' | 'general';

const getScoreFeedback = (score: number) => {
  if (score <= 2) return '精疲力竭 / 极差';
  if (score <= 4) return '状态欠佳 / 疲劳';
  if (score <= 6) return '平稳 / 正常';
  if (score <= 8) return '高效 / 积极';
  return '卓越 / 巅峰心流';
};



const App: React.FC = () => {
// --- 自动连接腾讯云 ---
  useEffect(() => {
    const connectToCloud = async () => {
      const success = await cloudService.init();
      if (success) {
        console.log("🎉 太棒了！网站已经成功连接到腾讯云！");
      } else {
        console.error("❌ 连接失败，请检查配置。");
      }
    };
    
    connectToCloud();
  }, []); 
    // --- 1. 核心状态持久化加载 (严格优先 LocalStorage) ---
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('chrono_categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  const [activities, setActivities] = useState<Activity[]>(() => {
    const saved = localStorage.getItem('chrono_activities');
    return saved ? JSON.parse(saved) : DEFAULT_ACTIVITIES;
  });

  const [records, setRecords] = useState<TimeRecord[]>(() => {
    const saved = localStorage.getItem('chrono_records');
    return saved ? JSON.parse(saved) : [];
  });

  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('chrono_goals');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'goal-1', name: '早起计划', activityId: 'act-1-1', frequency: 'daily', operator: 'before', targetTime: '08:00', enabled: true },
      { id: 'goal-2', name: '每周深度运动', activityId: 'act-8-2', frequency: 'weekly', operator: 'atLeast', targetValue: 150, enabled: true },
      { id: 'goal-3', name: '控制刷手机', activityId: 'act-9-1', frequency: 'daily', operator: 'noMoreThan', targetValue: 60, enabled: true }
    ];
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('chrono_settings');
    const parsed = saved ? JSON.parse(saved) : INITIAL_SETTINGS;
    return { ...INITIAL_SETTINGS, ...parsed };
  });

  // --- 2. 状态变更自动同步至 localStorage ---
  useEffect(() => { localStorage.setItem('chrono_categories', JSON.stringify(categories)); }, [categories]);
  useEffect(() => { localStorage.setItem('chrono_activities', JSON.stringify(activities)); }, [activities]);
  useEffect(() => { localStorage.setItem('chrono_records', JSON.stringify(records)); }, [records]);
  useEffect(() => { localStorage.setItem('chrono_goals', JSON.stringify(goals)); }, [goals]);
  useEffect(() => { localStorage.setItem('chrono_settings', JSON.stringify(settings)); }, [settings]);

  // --- 新增：简化的云同步状态 ---
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [useRealCloudService, setUseRealCloudService] = useState(false);

  // --- 新增：简化的云同步函数 ---
  const handleSimpleSyncToCloud = async () => {
    if (isSyncing) return;
    
    setIsSyncing(true);
    setSyncMessage('正在上传数据到云端...');
    
    try {
      // 准备要上传的数据
      const dataToUpload = {
        categories,
        activities,
        records,
        goals,
        settings
      };
      
      // 使用模拟服务
      await cloudService.syncAllData(dataToUpload);
      
      setSyncMessage('数据已成功同步到云端！');
      setLastSyncTime(new Date().toLocaleTimeString());
      localStorage.setItem('chronos_last_sync', new Date().toISOString());
      
      // 3秒后清除消息
      setTimeout(() => {
        setSyncMessage('');
      }, 3000);
      
    } catch (error: any) {
      console.error('同步失败:', error);
      setSyncMessage(`上传失败: ${error.message || '未知错误'}`);
      
      setTimeout(() => {
        setSyncMessage('');
      }, 5000);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSimpleDownloadFromCloud = async () => {
    if (isSyncing) return;
    
    if (!confirm('从云端下载将覆盖当前本地数据，是否继续？')) {
      return;
    }
    
    setIsSyncing(true);
    setSyncMessage('正在从云端下载数据...');
    
    try {
      // 使用模拟服务
      const cloudData = await cloudService.getAllData();
      
      // 更新本地状态
      if (cloudData.categories.length > 0) {
        setCategories(cloudData.categories);
      }
      if (cloudData.activities.length > 0) {
        setActivities(cloudData.activities);
      }
      if (cloudData.records.length > 0) {
        setRecords(cloudData.records);
      }
      if (cloudData.goals.length > 0) {
        setGoals(cloudData.goals);
      }
      if (cloudData.settings) {
        setSettings(cloudData.settings);
      }
      
      setSyncMessage('数据已从云端下载完成！');
      setLastSyncTime(new Date().toLocaleTimeString());
      localStorage.setItem('chronos_last_sync', new Date().toISOString());
      
      setTimeout(() => {
        setSyncMessage('');
      }, 3000);
      
    } catch (error: any) {
      console.error('下载失败:', error);
      setSyncMessage(`下载失败: ${error.message || '未知错误'}`);
      
      setTimeout(() => {
        setSyncMessage('');
      }, 5000);
    } finally {
      setIsSyncing(false);
    }
  };

  // --- 3. 实时北京时间 ---
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- 4. UI 控制状态 ---
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeSettingsTab, setActiveSettingsTab] = useState<SettingsTab>('goals');
  const [currentScore, setCurrentScore] = useState(5);
  const [selectedSlots, setSelectedSlots] = useState<{ date: string; time: string }[]>([]);
  const [selectionAnchor, setSelectionAnchor] = useState<{ date: string; time: string } | null>(null);
  const [expandedCategoryId, setExpandedCategoryId] = useState<string | null>(null);
  const isDragging = useRef(false);

  // --- 5. 目标进度算法逻辑 ---
  const checkGoalProgress = (goal: Goal) => {
    const today = new Date();
    let intervalStart: Date;
    let intervalEnd: Date;

    if (goal.frequency === 'daily') {
      intervalStart = startOfDay(today);
      intervalEnd = endOfDay(today);
    } else if (goal.frequency === 'weekly') {
      intervalStart = startOfWeek(today, { weekStartsOn: 1 });
      intervalEnd = endOfWeek(today, { weekStartsOn: 1 });
    } else {
      intervalStart = startOfMonth(today);
      intervalEnd = endOfMonth(today);
    }

    const relevantRecords = records.filter(r => {
      const d = parseISO(r.date);
      return isWithinInterval(d, { start: intervalStart, end: intervalEnd }) && r.activityId === goal.activityId;
    });

    if (goal.operator === 'before' || goal.operator === 'after') {
      const daysToScan = eachDayOfInterval({ start: intervalStart, end: today > intervalEnd ? intervalEnd : today });
      let metDays = 0;
      
      daysToScan.forEach(day => {
        const dayStr = format(day, 'yyyy-MM-dd');
        const dayRecs = relevantRecords.filter(r => r.date === dayStr).sort((a, b) => a.startTime.localeCompare(b.startTime));
        if (dayRecs.length > 0) {
          if (goal.operator === 'before' && dayRecs[0].startTime <= (goal.targetTime || '00:00')) metDays++;
          else if (goal.operator === 'after' && dayRecs[dayRecs.length - 1].startTime >= (goal.targetTime || '00:00')) metDays++;
        }
      });
      return Math.round((metDays / daysToScan.length) * 100) || 0;
    } 
    else {
      const totalMinutes = relevantRecords.length * settings.interval;
      const target = goal.targetValue || 1;
      
      if (goal.operator === 'atLeast') {
        return Math.min(100, Math.round((totalMinutes / target) * 100));
      } else {
        if (totalMinutes <= target) return 100;
        return Math.max(0, Math.round(100 - ((totalMinutes - target) / target) * 100));
      }
    }
  };

  const getRecord = (date: string, time: string) => records.find(r => r.date === date && r.startTime === time);

  // --- 6. 管理方法 ---
  const updateCategory = (id: string, updates: Partial<Category>) => setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  const updateActivity = (id: string, updates: Partial<Activity>) => setActivities(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  const deleteActivity = (id: string) => {
    setActivities(prev => prev.filter(a => a.id !== id));
  };

  const addNewGoal = () => {
    setGoals(prev => [...prev, { 
      id: `goal-${Date.now()}`, 
      name: '新习惯目标', 
      activityId: activities[0]?.id || '', 
      frequency: 'daily', 
      operator: 'atLeast', 
      targetValue: 30, 
      enabled: true 
    }]);
  };

  const handleResetData = () => {
    localStorage.clear();
    setCategories(DEFAULT_CATEGORIES);
    setActivities(DEFAULT_ACTIVITIES);
    setRecords([]);
    setGoals([]);
    setSettings(INITIAL_SETTINGS);
    window.location.reload();
  };

  const getTimeRangeDisplay = () => {
    if (selectedSlots.length === 0) return '';
    const sorted = [...selectedSlots].sort((a, b) => a.time.localeCompare(b.time));
    const start = sorted[0].time;
    const lastStart = sorted[sorted.length - 1].time;
    
    const [h, m] = lastStart.split(':').map(Number);
    const totalMinutes = h * 60 + m + settings.interval;
    const endH = Math.floor(totalMinutes / 60) % 24;
    const endM = totalMinutes % 60;
    const end = `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;
    
    return `${start} - ${end}`;
  };

  const saveBatchRecord = (data: { activityId: string; score: number; note: string }) => {
    setRecords(prev => {
      const filtered = prev.filter(r => 
        !selectedSlots.some(s => s.date === r.date && s.time === r.startTime)
      );
      
      const newRecs: TimeRecord[] = selectedSlots.map(s => {
        const [h, m] = s.time.split(':').map(Number);
        const totalMinutes = h * 60 + m + settings.interval;
        const endH = Math.floor(totalMinutes / 60) % 24;
        const endM = totalMinutes % 60;
        const endTime = `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;

        return {
          id: `rec-${s.date}-${s.time}-${Math.random().toString(36).substr(2, 9)}`,
          date: s.date,
          startTime: s.time,
          endTime,
          activityId: data.activityId,
          score: data.score,
          note: data.note
        };
      });
      
      return [...filtered, ...newRecs];
    });
    setIsModalOpen(false);
    setSelectedSlots([]);
  };

  // --- 7. 网格交互 ---
  const handleMouseDown = (dateStr: string, time: string) => {
    isDragging.current = true;
    setSelectionAnchor({ date: dateStr, time });
    setSelectedSlots([{ date: dateStr, time }]);
  };

  const handleMouseEnter = (dateStr: string, time: string) => {
    if (!isDragging.current || !selectionAnchor || dateStr !== selectionAnchor.date) return;
    const startIdx = timeSlots.indexOf(selectionAnchor.time);
    const endIdx = timeSlots.indexOf(time);
    const min = Math.min(startIdx, endIdx); const max = Math.max(startIdx, endIdx);
    setSelectedSlots(timeSlots.slice(min, max + 1).map(t => ({ date: dateStr, time: t })));
  };

  const handleMouseUp = () => {
    if (isDragging.current && selectedSlots.length > 0) {
      const existing = getRecord(selectedSlots[0].date, selectedSlots[0].time);
      setCurrentScore(existing?.score || 5);
      setIsModalOpen(true);
    }
    isDragging.current = false;
    setSelectionAnchor(null);
  };

  const weekDays = useMemo(() => {
    const start = startOfWeek(selectedDate, { weekStartsOn: 1 });
    const end = endOfWeek(selectedDate, { weekStartsOn: 1 });
    const allDays = eachDayOfInterval({ start, end });
    
    if (settings.isSingleColumnMode) {
      const activeDay = allDays.find(d => isSameDay(d, selectedDate));
      return activeDay ? [activeDay] : [selectedDate];
    }
    return allDays;
  }, [selectedDate, settings.isSingleColumnMode]);

  const timeSlots = useMemo(() => {
    const slots = [];
    for (let h = 0; h <= 23; h++) {
      for (let m = 0; m < 60; m += settings.interval) {
        slots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
      }
    }
    return slots;
  }, [settings.interval]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 select-none font-sans">
      {/* Header保持不变 */}
      <header className="sticky top-0 z-40 bg-white/90 border-b border-slate-200 px-4 md:px-6 py-3 md:py-4 flex items-center justify-between shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="bg-indigo-600 p-2 md:p-2.5 rounded-xl md:rounded-2xl text-white shadow-lg shadow-indigo-100"><Calendar size={window.innerWidth < 768 ? 20 : 24} /></div>
          <div className="hidden sm:block">
            <h1 className="text-xl font-black bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent">Chronos Flow</h1>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Time & Energy Dashboard</p>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5 md:gap-2 bg-slate-100 p-1 rounded-xl md:rounded-2xl border border-slate-200 shadow-inner">
          <button 
            onClick={() => setSelectedDate(addDays(selectedDate, settings.isSingleColumnMode ? -1 : -7))} 
            className="p-1.5 md:p-2.5 hover:bg-white hover:shadow-md rounded-lg md:rounded-xl transition-all text-slate-400 hover:text-indigo-600"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="flex items-center">
            <button onClick={() => setSelectedDate(new Date())} className="px-2 md:px-4 py-1.5 md:py-2 text-[10px] md:text-xs font-black text-indigo-600 bg-white/60 hover:bg-white rounded-l-lg md:rounded-l-xl transition-colors border-r border-slate-200">今天</button>
            <div className="px-3 md:px-6 py-1.5 md:py-2 text-[10px] md:text-xs font-black text-slate-700 min-w-[150px] md:min-w-[280px] text-center tracking-tight bg-white/40 rounded-r-lg md:rounded-r-xl whitespace-nowrap overflow-hidden text-ellipsis">
              {format(now, settings.isSingleColumnMode ? 'MM/dd HH:mm' : 'yyyy/MM/dd HH:mm:ss')}
            </div>
          </div>
          <button 
            onClick={() => setSelectedDate(addDays(selectedDate, settings.isSingleColumnMode ? 1 : 7))} 
            className="p-1.5 md:p-2.5 hover:bg-white hover:shadow-md rounded-lg md:rounded-xl transition-all text-slate-400 hover:text-indigo-600"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="flex items-center gap-1.5 md:gap-2">
          <button 
            onClick={() => setSettings(prev => ({ ...prev, isSingleColumnMode: !prev.isSingleColumnMode }))}
            className={`p-2 md:p-2.5 rounded-xl md:rounded-2xl transition-all active:scale-95 border border-transparent shadow-sm ${settings.isSingleColumnMode ? 'text-indigo-600 bg-indigo-50 border-indigo-100' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
          >
            {settings.isSingleColumnMode ? <SmartphoneIcon size={20} /> : <Monitor size={20} />}
          </button>
          <button 
            onClick={() => { setIsSettingsOpen(true); setActiveSettingsTab('goals'); }} 
            className="p-2 md:p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl md:rounded-2xl transition-all active:scale-95 border border-transparent hover:border-indigo-100 shadow-sm"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Habit Goal Progress Bar */}
      <div className="bg-white border-b border-slate-100 px-4 md:px-8 py-2 flex items-center gap-4 md:gap-6 overflow-x-auto scrollbar-none shadow-sm">
        <div className="flex items-center gap-2 text-[9px] font-black text-slate-300 uppercase tracking-widest whitespace-nowrap"><Target size={12} className="text-indigo-300" /> 目标:</div>
        {goals.filter(g => g.enabled).map(goal => {
          const progress = checkGoalProgress(goal);
          return (
            <div key={goal.id} className="flex items-center gap-2 md:gap-3 px-3 md:px-4 py-1.5 bg-slate-50 rounded-full border border-slate-100 whitespace-nowrap transition-all hover:border-indigo-200 group">
              <span className="text-[10px] md:text-[11px] font-black text-slate-600">{goal.name}</span>
              <div className="w-12 md:w-16 h-1 md:h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-700 ${progress === 100 ? 'bg-green-500' : 'bg-indigo-400'}`} style={{ width: `${progress}%` }}></div>
              </div>
              <span className="text-[8px] md:text-[9px] font-bold text-slate-400">{progress}%</span>
            </div>
          );
        })}
      </div>

      <main className={`flex-1 overflow-auto ${settings.isSingleColumnMode ? 'p-2' : 'p-6'}`} onMouseLeave={() => isDragging.current = false}>
        <div className={`max-w-[1600px] mx-auto bg-white ${settings.isSingleColumnMode ? 'rounded-3xl' : 'rounded-[2.5rem]'} shadow-2xl border border-slate-200/60 overflow-hidden ring-1 ring-slate-100`}>
          <div className="time-grid-container overflow-x-auto">
            <table className="w-full border-collapse table-fixed">
              <thead>
                <tr className="bg-slate-50/50 backdrop-blur-sm border-b border-slate-200">
                  <th className={`sticky left-0 z-30 bg-white p-2 text-[9px] font-black text-slate-300 uppercase tracking-widest ${settings.isSingleColumnMode ? 'w-16' : 'w-24'}`}>Time</th>
                  {weekDays.map(day => (
                    <th key={day.toString()} className={`p-2 md:p-4 ${settings.isSingleColumnMode ? 'w-full' : 'min-w-[150px]'}`}>
                      <div className={`flex flex-col items-center py-2 md:py-3 rounded-2xl md:rounded-3xl transition-all ${isSameDay(day, new Date()) ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 scale-105' : 'bg-slate-100/40 text-slate-500'}`}>
                        <span className="text-[9px] md:text-[11px] font-black uppercase mb-0.5 md:mb-1">{format(day, 'EEE', { locale: zhCN })}</span>
                        <span className="text-lg md:text-xl font-black">{format(day, 'd')}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody onMouseUp={handleMouseUp}>
                {timeSlots.map(time => (
                  <tr key={time} className="group hover:bg-slate-50/80 transition-all duration-150">
                    <td className="sticky left-0 z-30 bg-white/95 backdrop-blur p-1.5 border-r border-b border-slate-100 text-[10px] font-black text-slate-300 text-center tracking-tighter">{time}</td>
                    {weekDays.map(day => {
                      const dateStr = format(day, 'yyyy-MM-dd');
                      const record = getRecord(dateStr, time);
                      const activity = activities.find(a => a.id === record?.activityId);
                      const isSelected = selectedSlots.some(s => s.date === dateStr && s.time === time);
                      const cellBg = record ? (activity ? activity.color : '#cbd5e1') : 'transparent';
                      return (
                        <td key={`${dateStr}-${time}`} onMouseDown={() => handleMouseDown(dateStr, time)} onMouseEnter={() => handleMouseEnter(dateStr, time)}
                          className={`p-0.5 border-b border-r border-slate-50 cursor-pointer relative transition-all ${isSelected ? 'z-20' : ''}`}>
                          <div className={`${settings.isSingleColumnMode ? 'min-h-[48px]' : 'min-h-[56px]'} rounded-xl md:rounded-2xl p-2 md:p-2.5 transition-all flex flex-col justify-between border-2 ${isSelected ? 'border-indigo-400 bg-indigo-50/50 scale-[1.01] shadow-lg' : 'border-transparent'}`}
                            style={{ backgroundColor: cellBg, opacity: record ? 1 : 0.35 }}>
                            {record ? (
                              <div className="flex flex-col h-full justify-between">
                                <span className={`text-[10px] md:text-[11px] font-black leading-tight drop-shadow-sm ${(!activity || activity.color.startsWith('#f') || activity.color === '#86efac') ? 'text-slate-800' : 'text-white'}`}>{activity ? activity.name : '已停用'}</span>
                                <span className={`text-[9px] self-end px-1 py-0.5 rounded-full font-black ${(!activity || activity.color.startsWith('#f') || activity.color === '#86efac') ? 'bg-black/5 text-slate-600' : 'bg-white/15 text-white'}`}>★{record.score}</span>
                              </div>
                            ) : (
                              <div className={`w-full h-full flex items-center justify-center transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'}`}><Plus size={14} className="text-slate-400" /></div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Record Modal */}
      {isModalOpen && selectedSlots.length > 0 && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-md">
          <div className="bg-white rounded-t-[2.5rem] sm:rounded-[3rem] w-full max-w-lg shadow-2xl overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="p-6 md:p-10 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-xl md:text-2xl font-black text-slate-800">{selectedSlots.length > 1 ? `批量录入` : '记录时刻'}</h2>
                <p className="text-[10px] md:text-xs font-black text-indigo-600 mt-1 md:mt-2 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full inline-block">{selectedSlots[0].date} | {getTimeRangeDisplay()}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 md:p-3 text-slate-300 hover:text-slate-800 hover:bg-white rounded-full transition-all"><X size={24} /></button>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              saveBatchRecord({ activityId: formData.get('activity') as string, score: currentScore, note: formData.get('note') as string });
            }} className="p-6 md:p-10 space-y-6 md:y-8 overflow-y-auto">
              <div className="space-y-6 scrollbar-thin">
                {categories.map(cat => (
                  <div key={cat.id} className="space-y-3">
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] block ml-1">{cat.name}</span>
                    <div className="grid grid-cols-2 gap-2 md:gap-3">
                      {activities.filter(a => a.categoryId === cat.id).map(act => (
                        <label key={act.id} className="relative cursor-pointer">
                          <input type="radio" name="activity" value={act.id} required defaultChecked={getRecord(selectedSlots[0].date, selectedSlots[0].time)?.activityId === act.id} className="peer sr-only" />
                          <div className="p-3 md:p-4 border-2 border-slate-100 rounded-2xl md:rounded-3xl flex items-center gap-2 md:gap-3 transition-all peer-checked:border-indigo-600 peer-checked:bg-indigo-50/40 hover:border-slate-200">
                            <div className="w-3 md:w-4 h-3 md:h-4 rounded-full shadow-inner" style={{ backgroundColor: act.color }}></div>
                            <span className="text-xs md:text-sm text-slate-600 font-black truncate">{act.name}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4 md:space-y-6 bg-slate-50 p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] md:text-xs font-black text-slate-500 uppercase tracking-widest">能量打分</label>
                  <div className="flex items-center gap-2 md:gap-3">
                    <span className="text-[10px] md:text-xs font-bold text-indigo-400 hidden sm:inline">{getScoreFeedback(currentScore)}</span>
                    <span className="bg-indigo-600 text-white px-4 md:px-5 py-1 md:py-1.5 rounded-full text-xs md:text-sm font-black shadow-xl shadow-indigo-100">
                      {currentScore} <span className="text-[9px] ml-0.5 opacity-80 uppercase">Score</span>
                    </span>
                  </div>
                </div>
                <input type="range" min="1" max="10" step="1" value={currentScore} onChange={(e) => setCurrentScore(parseInt(e.target.value))} className="w-full h-2 md:h-3 bg-slate-200 rounded-full appearance-none cursor-pointer accent-indigo-600" />
              </div>

              <textarea name="note" rows={2} placeholder="备注具体产出或想法..." defaultValue={getRecord(selectedSlots[0].date, selectedSlots[0].time)?.note || ''} className="w-full px-5 md:px-6 py-4 md:py-5 bg-slate-50 border-2 border-slate-100 rounded-2xl md:rounded-[2rem] text-xs md:text-sm focus:ring-4 focus:ring-indigo-50 outline-none transition-all resize-none font-bold placeholder:text-slate-300 shrink-0" />

              <button type="submit" className="w-full py-4 md:py-5 bg-indigo-600 text-white rounded-2xl md:rounded-[2rem] font-black shadow-2xl shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all text-base md:text-lg tracking-tight shrink-0">确认录入</button>
            </form>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xl">
          <div className="bg-white rounded-none sm:rounded-[3.5rem] w-full max-w-6xl shadow-2xl h-full sm:h-[90vh] flex flex-col md:flex-row overflow-hidden">
            <div className="w-full md:w-72 bg-slate-50/50 border-r border-slate-100 p-6 md:p-10 flex flex-col gap-2 md:gap-4 shrink-0">
              <div className="px-4 mb-4 md:mb-8">
                <h2 className="text-xl md:text-2xl font-black text-slate-800">设置中心</h2>
              </div>
              <div className="flex md:flex-col gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
                {[
                  { id: 'goals', label: '习惯', icon: <Target size={20} /> },
                  { id: 'categories', label: '分类', icon: <LayoutGrid size={20} /> },
                  { id: 'general', label: '偏好', icon: <SlidersHorizontal size={20} /> }
                ].map(tab => (
                  <button key={tab.id} onClick={() => setActiveSettingsTab(tab.id as SettingsTab)} 
                    className={`flex items-center gap-3 p-4 md:p-5 rounded-2xl md:rounded-[2rem] font-black text-xs md:text-sm transition-all whitespace-nowrap ${activeSettingsTab === tab.id ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200' : 'text-slate-500 hover:bg-white hover:shadow-sm'}`}>
                    {tab.icon} <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                ))}
              </div>
              <button onClick={() => setIsSettingsOpen(false)} className="mt-auto hidden md:flex items-center justify-center gap-2 p-4 text-slate-300 hover:text-slate-800 font-black transition-colors">关闭设置</button>
              <button onClick={() => setIsSettingsOpen(false)} className="md:hidden absolute top-6 right-6 p-2 text-slate-400"><X size={24} /></button>
            </div>

            <div className="flex-1 flex flex-col bg-white overflow-hidden">
              <div className="p-6 md:p-10 overflow-y-auto flex-1 scrollbar-thin">
                {activeSettingsTab === 'goals' && (
                  <div className="space-y-6 md:space-y-10">
                    <div className="flex justify-between items-end border-b border-slate-100 pb-6 md:pb-8">
                      <div>
                        <h3 className="text-2xl md:text-3xl font-black text-slate-800">养成目标</h3>
                      </div>
                      <button 
                        onClick={addNewGoal} 
                        className="px-4 md:px-6 py-2 md:py-3 bg-indigo-600 text-white rounded-xl md:rounded-2xl font-black text-[10px] md:text-xs shadow-xl shadow-indigo-100 flex items-center gap-2"
                      >
                        <Plus size={16} /> 新增
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:gap-8">
                      {goals.map(goal => {
                        const isTimeBased = goal.operator === 'before' || goal.operator === 'after';
                        return (
                          <div 
                            key={goal.id} 
                            className={`p-4 md:p-8 bg-slate-50 rounded-2xl md:rounded-[2.5rem] border-2 transition-all flex flex-col gap-4 md:gap-6 ${
                              goal.enabled ? 'border-indigo-100 bg-white shadow-sm' : 'border-slate-100 opacity-60 grayscale'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-4">
                              <div className="flex items-center gap-3 md:gap-5 flex-1">
                                <div className={`p-3 md:p-4 rounded-xl md:rounded-[1.5rem] shadow-sm ${
                                  goal.enabled ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-400'
                                }`}>
                                  <Target size={20} />
                                </div>
                                <input 
                                  value={goal.name} 
                                  onChange={(e) => setGoals(goals.map(g => g.id === goal.id ? {...g, name: e.target.value} : g))} 
                                  className="text-sm md:text-lg font-black bg-transparent outline-none w-full" 
                                  placeholder="目标名称..." 
                                />
                              </div>
                              <div className="flex items-center gap-2 md:gap-4">
                                <button 
                                  onClick={() => setGoals(goals.map(g => g.id === goal.id ? {...g, enabled: !g.enabled} : g))} 
                                  className={`p-3 md:p-4 rounded-xl md:rounded-2xl font-black text-[9px] md:text-xs flex items-center gap-1.5 transition-all ${
                                    goal.enabled ? 'bg-green-500 text-white shadow-lg shadow-green-100' : 'bg-slate-200 text-slate-500'
                                  }`}
                                >
                                  {goal.enabled ? <Check size={14} /> : <AlertCircle size={14} />}
                                </button>
                                <button 
                                  onClick={(e) => { 
                                    e.stopPropagation(); 
                                    setGoals(goals.filter(g => g.id !== goal.id)); 
                                  }} 
                                  className="p-2 md:p-4 text-slate-300 hover:text-rose-500"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 bg-slate-100/50 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200">
                               <div className="space-y-1">
                                 <label className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest block">关联活动</label>
                                 <select 
                                   value={goal.activityId} 
                                   onChange={(e) => setGoals(goals.map(g => g.id === goal.id ? {...g, activityId: e.target.value} : g))} 
                                   className="w-full bg-white p-2 md:p-3 rounded-lg md:rounded-xl font-bold text-slate-700 border-none outline-none shadow-sm text-xs"
                                 >
                                   {activities.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                 </select>
                               </div>
                               <div className="space-y-1">
                                 <label className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest block">频率</label>
                                 <select 
                                   value={goal.frequency} 
                                   onChange={(e) => setGoals(goals.map(g => g.id === goal.id ? {...g, frequency: e.target.value as GoalFrequency} : g))} 
                                   className="w-full bg-white p-2 md:p-3 rounded-lg md:rounded-xl font-bold text-slate-700 border-none outline-none shadow-sm text-xs"
                                 >
                                   <option value="daily">每天</option>
                                   <option value="weekly">每周</option>
                                   <option value="monthly">每月</option>
                                 </select>
                               </div>
                               <div className="space-y-1">
                                 <label className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest block">逻辑</label>
                                 <select 
                                   value={goal.operator} 
                                   onChange={(e) => setGoals(goals.map(g => g.id === goal.id ? {...g, operator: e.target.value as GoalOperator} : g))} 
                                   className="w-full bg-white p-2 md:p-3 rounded-lg md:rounded-xl font-bold text-slate-700 border-none outline-none shadow-sm text-xs"
                                 >
                                   <option value="before">不晚于</option>
                                   <option value="after">不早于</option>
                                   <option value="atLeast">不少于</option>
                                   <option value="noMoreThan">不多于</option>
                                 </select>
                               </div>
                               <div className="space-y-1">
                                 <label className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                                   {isTimeBased ? '时刻' : '数值'}
                                 </label>
                                 {isTimeBased ? (
                                   <input 
                                     type="time" 
                                     value={goal.targetTime || '08:00'} 
                                     onChange={(e) => setGoals(goals.map(g => g.id === goal.id ? {...g, targetTime: e.target.value} : g))} 
                                     className="w-full bg-white p-2 md:p-3 rounded-lg md:rounded-xl font-bold text-indigo-600 border-none outline-none shadow-sm text-xs" 
                                   />
                                 ) : (
                                   <input 
                                     type="number" 
                                     min="0" 
                                     value={goal.targetValue || 0} 
                                     onChange={(e) => setGoals(goals.map(g => g.id === goal.id ? {...g, targetValue: parseInt(e.target.value) || 0} : g))} 
                                     className="w-full bg-white p-2 md:p-3 rounded-lg md:rounded-xl font-bold text-indigo-600 border-none outline-none shadow-sm text-xs" 
                                   />
                                 )}
                               </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {activeSettingsTab === 'categories' && (
                  <div className="space-y-6 md:space-y-10 animate-in fade-in duration-300">
                    <div className="flex justify-between items-end border-b border-slate-100 pb-6 md:pb-8">
                      <div>
                        <h3 className="text-2xl md:text-3xl font-black text-slate-800">分类管理</h3>
                      </div>
                      <button 
                        onClick={() => {
                          const id = `cat-${Date.now()}`;
                          setCategories(prev => [...prev, { id, name: '新维度', themeColor: '#6366f1' }]);
                          setExpandedCategoryId(id);
                        }} 
                        className="px-4 md:px-6 py-2 md:py-3 bg-indigo-600 text-white rounded-xl md:rounded-2xl font-black text-[10px] md:text-xs shadow-xl shadow-indigo-100 flex items-center gap-2 transition-all"
                      >
                        <Plus size={18} /> 新增
                      </button>
                    </div>
                    <div className="space-y-4 md:space-y-6">
                      {categories.map(cat => (
                        <div 
                          key={cat.id} 
                          className={`rounded-2xl md:rounded-[2.5rem] border-2 transition-all duration-300 ${
                            expandedCategoryId === cat.id ? 'border-indigo-100 bg-white shadow-lg' : 'border-slate-50 bg-slate-50'
                          }`}
                        >
                          <div 
                            onClick={() => setExpandedCategoryId(expandedCategoryId === cat.id ? null : cat.id)} 
                            className="p-4 md:p-8 flex items-center gap-4 md:gap-6 cursor-pointer"
                          >
                            <input 
                              type="color" 
                              value={cat.themeColor} 
                              onMouseDown={e => e.stopPropagation()} 
                              onClick={e => e.stopPropagation()} 
                              onChange={(e) => updateCategory(cat.id, { themeColor: e.target.value })} 
                              className="w-10 md:w-12 h-10 md:h-12 rounded-xl md:rounded-2xl border-none cursor-pointer bg-white p-1 shadow-sm shrink-0" 
                            />
                            <input 
                              value={cat.name} 
                              onMouseDown={e => e.stopPropagation()} 
                              onClick={e => e.stopPropagation()} 
                              onChange={(e) => updateCategory(cat.id, { name: e.target.value })} 
                              className="text-base md:text-xl font-black text-slate-800 bg-transparent outline-none w-full" 
                            />
                            <div className="flex items-center gap-2 md:gap-4 shrink-0">
                              <button 
                                onClick={(e) => { 
                                  e.stopPropagation(); 
                                  deleteCategory(cat.id); 
                                }} 
                                className="p-2 text-slate-300 hover:text-rose-500"
                              >
                                <Trash2 size={18} />
                              </button>
                              {expandedCategoryId === cat.id ? 
                                <ChevronUp size={20} className="text-indigo-400" /> : 
                                <ChevronDown size={20} className="text-slate-300" />
                              }
                            </div>
                          </div>
                          {expandedCategoryId === cat.id && (
                            <div className="px-4 md:px-8 pb-6 md:pb-10 pt-2 animate-in slide-in-from-top-4 space-y-4 md:space-y-6">
                              <div className="h-px bg-slate-100 mx-4"></div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
                                {activities.filter(a => a.categoryId === cat.id).map(act => (
                                  <div 
                                    key={act.id} 
                                    className="p-4 md:p-5 bg-white rounded-2xl md:rounded-3xl border border-slate-100 space-y-3 shadow-sm"
                                  >
                                    <div className="flex items-center gap-3">
                                      <input 
                                        type="color" 
                                        value={act.color} 
                                        onMouseDown={e => e.stopPropagation()} 
                                        onChange={(e) => updateActivity(act.id, { color: e.target.value })} 
                                        className="w-7 md:w-9 h-7 md:h-9 rounded-lg md:rounded-xl border-none cursor-pointer p-0.5" 
                                      />
                                      <input 
                                        value={act.name} 
                                        onMouseDown={e => e.stopPropagation()} 
                                        onChange={(e) => updateActivity(act.id, { name: e.target.value })} 
                                        className="flex-1 text-xs md:text-sm font-bold text-slate-700 bg-transparent outline-none" 
                                      />
                                      <button 
                                        onClick={() => deleteActivity(act.id)} 
                                        className="p-1.5 text-slate-300 hover:text-rose-500"
                                      >
                                        <Trash size={14} />
                                      </button>
                                    </div>
                                    <div className="pt-2 border-t border-slate-50 flex items-center gap-2">
                                      <MoveHorizontal size={10} className="text-slate-300" />
                                      <select 
                                        value={act.categoryId} 
                                        onMouseDown={e => e.stopPropagation()} 
                                        onChange={(e) => updateActivity(act.id, { categoryId: e.target.value })} 
                                        className="text-[9px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md outline-none w-full border-none"
                                      >
                                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                      </select>
                                    </div>
                                  </div>
                                ))}
                                <button 
                                  onClick={() => setActivities(prev => [...prev, { 
                                    id: `act-${Date.now()}`, 
                                    categoryId: cat.id, 
                                    name: '新项目', 
                                    color: cat.themeColor 
                                  }])} 
                                  className="p-4 md:p-5 border-2 border-dashed border-slate-200 rounded-2xl md:rounded-3xl flex items-center justify-center text-slate-400 hover:text-indigo-400 transition-all font-bold text-xs gap-2"
                                >
                                  <Plus size={20} /> 添加
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {activeSettingsTab === 'general' && (
                  <div className="space-y-8 md:space-y-12 animate-in fade-in duration-300">
                    <div><h3 className="text-2xl md:text-3xl font-black text-slate-800">偏好设置</h3></div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8">
                      <div className="p-6 md:p-8 bg-slate-50 rounded-2xl md:rounded-[2.5rem] border border-slate-100 space-y-4">
                        <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest block">时间间隔 (分钟)</label>
                        <select 
                          value={settings.interval} 
                          onChange={(e) => setSettings({...settings, interval: parseInt(e.target.value)})} 
                          className="w-full p-4 md:p-5 bg-white border border-slate-100 rounded-2xl md:rounded-3xl font-black text-slate-600 outline-none text-xs md:text-sm"
                        >
                          <option value={15}>15 分钟</option>
                          <option value={30}>30 分钟</option>
                          <option value={60}>60 分钟</option>
                        </select>
                      </div>
                      
                      <div className="p-6 md:p-8 bg-slate-50 rounded-2xl md:rounded-[2.5rem] border border-slate-100 space-y-4">
                        <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest block">视图设置</label>
                        <div className="space-y-2 md:space-y-3">
                          <div className="flex items-center justify-between bg-white p-3 md:p-4 rounded-xl md:rounded-2xl border border-slate-100">
                            <span className="text-[10px] md:text-xs font-bold text-slate-600">底部图例</span>
                            <button 
                              onClick={() => setSettings(prev => ({ ...prev, showLegend: !prev.showLegend }))} 
                              className={`w-10 h-6 md:w-12 md:h-7 rounded-full transition-all relative ${settings.showLegend ? 'bg-indigo-600' : 'bg-slate-200'}`}
                            >
                              <div className={`absolute top-0.5 w-5 h-5 md:w-6 md:h-6 bg-white rounded-full transition-all ${settings.showLegend ? 'left-4.5 md:left-5.5' : 'left-0.5'}`} />
                            </button>
                          </div>
                          <div className="flex items-center justify-between bg-white p-3 md:p-4 rounded-xl md:rounded-2xl border border-slate-100">
                            <span className="text-[10px] md:text-xs font-bold text-slate-600">专注日模式</span>
                            <button 
                              onClick={() => setSettings(prev => ({ ...prev, isSingleColumnMode: !prev.isSingleColumnMode }))} 
                              className={`w-10 h-6 md:w-12 md:h-7 rounded-full transition-all relative ${settings.isSingleColumnMode ? 'bg-indigo-600' : 'bg-slate-200'}`}
                            >
                              <div className={`absolute top-0.5 w-5 h-5 md:w-6 md:h-6 bg-white rounded-full transition-all ${settings.isSingleColumnMode ? 'left-4.5 md:left-5.5' : 'left-0.5'}`} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-6 md:p-8 bg-slate-900 rounded-2xl md:rounded-[2.5rem] text-white space-y-4">
                      <h4 className="text-xl md:text-2xl font-black flex items-center gap-3">
                        <Database className="text-indigo-400" /> 云数据同步
                      </h4>
                      <p className="text-slate-400 text-[10px] md:text-xs font-medium">
                        将您的数据备份到云端，实现多设备同步（开发模式）
                      </p>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between bg-white/10 p-3 rounded-xl">
                          <span className="text-sm">同步状态</span>
                          <span className="text-sm font-bold text-green-400">模拟模式</span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            onClick={handleSimpleSyncToCloud}
                            disabled={isSyncing}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 rounded-xl font-medium text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Cloud size={18} />
                            {isSyncing ? '同步中...' : '同步到云端'}
                          </button>
                          
                          <button
                            onClick={handleSimpleDownloadFromCloud}
                            disabled={isSyncing}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 rounded-xl font-medium text-sm hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <DownloadCloud size={18} />
                            {isSyncing ? '同步中...' : '从云端下载'}
                          </button>
                        </div>
                        
                        {syncMessage && (
                          <div className={`p-3 rounded-xl text-sm ${syncMessage.includes('失败') ? 'bg-red-900/30 text-red-300' : 'bg-green-900/30 text-green-300'}`}>
                            {syncMessage}
                          </div>
                        )}
                        
                        {lastSyncTime && (
                          <div className="text-slate-300 text-xs">
                            最后同步: {lastSyncTime}
                          </div>
                        )}
                      </div>
                      
                      <div className="pt-4 border-t border-white/10">
                        <p className="text-slate-400 text-xs">
                          ℹ️ 当前为模拟模式。要启用真实云同步，请确保：
                          1. 腾讯云环境配置正确
                          2. tcbService.ts 文件已正确导出
                          3. 网络连接正常
                        </p>
                      </div>
                    </div>
                    
                    <div className="p-6 md:p-8 bg-rose-50 rounded-2xl md:rounded-[2.5rem] border border-rose-100 space-y-3">
                      <h4 className="text-rose-600 font-black text-xs md:text-sm flex items-center gap-2">
                        <AlertCircle size={16} /> 数据清理
                      </h4>
                      <button 
                        onClick={handleResetData} 
                        className="w-full py-3 md:py-4 bg-rose-500 text-white rounded-xl md:rounded-2xl font-black text-[10px] md:text-xs"
                      >
                        重置所有数据
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer Legend */}
      {settings.showLegend && (
        <footer className="bg-white border-t border-slate-100 p-4 md:p-6 sticky bottom-0 z-30 flex justify-center items-center gap-8 md:gap-12 shadow-[0_-4px_20px_rgba(0,0,0,0.03)] animate-in slide-in-from-bottom duration-300">
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-3">
            {categories.map(cat => (
              <div key={cat.id} className="flex items-center gap-2 group">
                <div className="w-2.5 md:w-3.5 h-2.5 md:h-3.5 rounded-full shadow-sm" style={{ backgroundColor: cat.themeColor }}></div>
                <span className="text-[9px] md:text-[11px] font-black text-slate-500 uppercase tracking-wider">{cat.name}</span>
              </div>
            ))}
          </div>
        </footer>
      )}
    </div>
  );
};

export default App;
