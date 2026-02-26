
import React from 'react';
import { Topic, TestType } from '../types';
import { Plus, Trash2, BookOpen, Info, ListOrdered, Layers } from 'lucide-react';

interface TopicFormProps {
  topics: Topic[];
  setTopics: (topics: Topic[]) => void;
  testType: TestType;
}

const TopicForm: React.FC<TopicFormProps> = ({ topics, setTopics, testType }) => {
  const addTopic = (group: 1 | 2) => {
    const newTopic: Topic = {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      lessons: 1,
      group
    };
    setTopics([...topics, newTopic]);
  };

  const removeTopic = (id: string) => {
    setTopics(topics.filter(t => t.id !== id));
  };

  const updateTopic = (id: string, field: keyof Topic, value: any) => {
    setTopics(topics.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  const renderGroup = (groupNum: 1 | 2, title: string, description: string, icon: React.ElementType, headerColor: string) => {
    const groupTopics = topics.filter(t => t.group === groupNum);
    return (
      <div className="mb-8 bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden">
        <div className={`px-6 py-5 border-b border-slate-100 ${headerColor} flex flex-col md:flex-row md:items-center justify-between gap-4`}>
          <div>
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-wide flex items-center gap-3">
              {React.createElement(icon, { size: 24, className: "text-slate-700" })}
              {title}
            </h3>
            <p className="text-sm text-slate-600 mt-1 font-medium italic flex items-start gap-1">
              <Info size={16} className="mt-0.5 shrink-0" /> {description}
            </p>
          </div>
          <button 
            onClick={() => addTopic(groupNum)}
            className="shrink-0 text-sm bg-indigo-600 text-white font-black px-5 py-3 rounded-xl hover:bg-indigo-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100"
          >
            <Plus size={18} /> THÊM BÀI HỌC
          </button>
        </div>
        
        <div className="p-6 bg-slate-50/50">
          {groupTopics.length === 0 ? (
            <div className="text-center py-10 border-2 border-dashed border-slate-300 rounded-[20px] bg-white">
              <p className="text-slate-400 font-bold mb-2">Chưa có dữ liệu bài học</p>
              <button onClick={() => addTopic(groupNum)} className="text-indigo-600 font-black hover:underline text-sm">
                + Nhấn vào đây để thêm dòng đầu tiên
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {groupTopics.map((topic, idx) => (
                <div key={topic.id} className="flex items-center gap-4 bg-white p-4 rounded-[16px] border border-slate-200 shadow-sm hover:shadow-md transition-all group">
                  <span className="text-sm font-black text-slate-400 w-8 text-center bg-slate-100 rounded-lg py-1">#{idx + 1}</span>
                  <div className="flex-1">
                     <input
                      type="text"
                      placeholder="Tên bài học / Chủ đề (Ví dụ: Bài 1. Thông tin và dữ liệu)"
                      className="w-full text-base font-bold text-slate-800 border-none focus:ring-0 placeholder:text-slate-300 bg-transparent outline-none p-0"
                      value={topic.name}
                      onChange={(e) => updateTopic(topic.id, 'name', e.target.value)}
                    />
                  </div>
                  
                  <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 group-hover:border-indigo-300 transition-colors">
                    <input
                      type="number"
                      min="1"
                      className="w-12 bg-transparent text-lg text-center font-black text-indigo-600 focus:outline-none"
                      value={topic.lessons}
                      onChange={(e) => updateTopic(topic.id, 'lessons', parseInt(e.target.value) || 1)}
                    />
                    <span className="text-[10px] text-slate-500 font-black uppercase tracking-wider">Tiết</span>
                  </div>
                  <button 
                    onClick={() => removeTopic(topic.id)}
                    className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all"
                    title="Xóa dòng này"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {testType === TestType.MID_TERM ? (
        renderGroup(
          1, 
          "NHẬP DỮ LIỆU BÀI HỌC (GIỮA KỲ)", 
          "Hướng dẫn: Nhập liên tiếp các bài học từ đầu học kỳ đến thời điểm kiểm tra. Hệ thống sẽ tính trọng số đều cho tất cả các bài.",
          ListOrdered,
          "bg-blue-50/50"
        )
      ) : (
        <>
          {renderGroup(
            1, 
            "NHÓM 1: KIẾN THỨC CŨ (ĐÃ THI GHK)", 
            "Hướng dẫn: Nhập các bài đã kiểm tra ở Giữa kỳ. Nhóm này thường chiếm tỷ lệ điểm thấp (khoảng 30-40%) theo nguyên tắc 'Mỏ neo'.",
            Layers,
            "bg-orange-50/50"
          )}
          
          <div className="flex items-center gap-4 py-2">
            <div className="h-px bg-slate-200 flex-1"></div>
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full">Phân cách nhóm</span>
            <div className="h-px bg-slate-200 flex-1"></div>
          </div>

          {renderGroup(
            2, 
            "NHÓM 2: KIẾN THỨC MỚI (SAU GHK)", 
            "Hướng dẫn: Nhập các bài học mới sau Giữa kỳ. Nhóm này là trọng tâm kiểm tra, chiếm tỷ lệ điểm cao (khoảng 60-70%).",
            BookOpen,
            "bg-emerald-50/50"
          )}
        </>
      )}
    </div>
  );
};

export default TopicForm;
