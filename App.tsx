import React, { useState, useMemo } from 'react';
import { 
  TestType, 
  AppConfig, 
  Topic,
  AttachedFile,
  LessonPlanConfig,
  TikzConfig,
  VideoScriptConfig,
  TTSConfig,
  WordFixConfig,
  ConvertConfig,
  PodcastConfig,
  SummaryConfig,
  TranslateConfig,
  QuizConfig,
  PresentationConfig
} from './types';
import TopicForm from './components/TopicForm';
import { generateFinalPrompt, callGemini, callGeminiLessonPlan, callGeminiTikz, callGeminiVideoScript, callGeminiTTS, callGeminiWordFix, callGeminiPodcast, callGeminiSummary, callGeminiTranslate, callGeminiQuiz, callGeminiPresentation } from './services/geminiService';
import mammoth from 'mammoth';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import * as pdfjsLib from 'pdfjs-dist';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { saveAs } from 'file-saver';
import pptxgen from "pptxgenjs";

// Cấu hình PDF.js worker sử dụng tệp cục bộ từ package
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString();

import { 
  Settings, 
  Clipboard, 
  Sparkles, 
  Loader2, 
  CheckCircle2,
  AlertCircle,
  FileText,
  BarChart3,
  Info,
  ChevronRight,
  Upload,
  XCircle,
  FileUp,
  Clock,
  Layout,
  Brain,
  CheckSquare,
  FileSignature,
  Download,
  Eye,
  Camera,
  Smile,
  ChevronDown,
  BookOpen,
  GraduationCap,
  Calculator,
  Calendar,
  Layers,
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  Check,
  PenTool,
  BookMarked,
  Code,
  Video,
  User,
  School,
  MapPin,
  Heart,
  ExternalLink,
  Wrench,
  Table,
  Eraser,
  Sigma,
  Keyboard,
  MousePointer2,
  Scissors,
  Image,
  Mic,
  Book,
  ListOrdered,
  Home,
  Star,
  Zap,
  Cpu,
  Copy,
  FileType,
  RefreshCw,
  FileSearch,
  Link,
  Languages,
  Search,
  TrendingUp,
  Award,
  Triangle,
  ClipboardList,
  Presentation,
  Monitor
} from 'lucide-react';

const SUBJECTS = [
  'Toán', 'Ngữ văn', 'Tiếng Anh', 'Vật lí', 'Hóa học', 'Sinh học', 
  'Lịch sử', 'Địa lí', 'Lịch sử và Địa lí', 'Khoa học tự nhiên', 
  'GDCD', 'Công nghệ', 'Tin học', 'GDQP&AN', 'Mỹ thuật', 'Âm nhạc', 'Thể dục'
];

const GRADES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

const TEXTBOOKS = [
  'Kết nối tri thức với cuộc sống',
  'Chân trời sáng tạo',
  'Cánh Diều',
  'Cùng học để phát triển năng lực',
  'Vì sự bình đẳng và dân chủ trong giáo dục'
];

const EXAM_FORMATS = [
  '70% TN (28 câu) - 30% TL (3 câu)',
  '100% Trắc nghiệm (40 câu)',
  '50% TN (15 câu) - 50% TL (2 câu)',
  '30% TN (12 câu) - 70% TL (1 câu)',
  '40% TN (20 câu) - 60% TL (2 câu)'
];

const COGNITIVE_LEVELS = [
  '40% Nhận biết - 30% Thông hiểu - 20% Vận dụng - 10% Vận dụng cao',
  '30% Nhận biết - 40% Thông hiểu - 20% Vận dụng - 10% Vận dụng cao',
  '20% Nhận biết - 30% Thông hiểu - 30% Vận dụng - 20% Vận dụng cao',
  '30% Nhận biết - 30% Thông hiểu - 30% Vận dụng - 10% Vận dụng cao'
];

const PPDH_SAMPLES = [
  'Kết hợp linh hoạt các phương pháp dạy học tích cực để phù hợp với tổ chức hoạt động học tập tích cực, phát triển năng lực tự học, hợp tác, sáng tạo và giải quyết vấn đề như: dạy học hợp tác (nhóm), dạy học giải quyết vấn đề, học tập theo dự án, lớp học đảo ngược, kỹ thuật mảnh ghép/khăn trải bàn, tư duy phản biện, dạy học theo trạm, dạy học tình huống, dạy học trải nghiệm, dạy học khám phá – điều tra, dạy học phân hoá, dạy học STEAM, dạy học qua trò chơi, dạy học bằng tranh luận, dạy học bằng sơ đồ hoá kiến thức, học tập theo dự án, tư duy phả biện - học có vấn đề… với mục đích khuyến khích HS tự khám phá, trao đổi và sáng tạo trong quá trình học.',
  'Dạy học hợp tác (nhóm), dạy học giải quyết vấn đề, trò chơi học tập',
  'Lớp học đảo ngược, kỹ thuật mảnh ghép, tư duy phản biện',
  'Dạy học theo dự án (Project Based Learning) kết hợp STEM',
  'Phương pháp Bàn tay nặn bột kết hợp Thí nghiệm thực hành'
];

const VOICE_SAMPLES = [
  'Nữ miền Bắc (Giọng chuẩn Hà Nội - Nhẹ nhàng, Sư phạm)',
  'Nam miền Bắc (Giọng Trầm ấm - Thuyết minh phim tài liệu)',
  'Nữ miền Nam (Giọng Sài Gòn - Ngọt ngào, Truyền cảm)',
  'Nam miền Nam (Giọng Mạnh mẽ - Năng động, Hiện đại)',
  'Nữ miền Trung (Giọng Huế - Nhẹ nhàng, Sâu lắng)',
  'Giọng AI News (Chuyên nghiệp - Bản tin thời sự)',
  'Giọng Kể chuyện cổ tích (Ấm áp - Dành cho Tiểu học)',
  'Giọng Hoạt hình (Vui nhộn, Biến đổi - Dành cho HS nhỏ)',
  'Giọng Cô giáo ảo (Ân cần, Chậm rãi - Hướng dẫn chi tiết)'
];

const VIDEO_STYLE_SAMPLES = [
  'Hoạt hình 2D (Flat Design - Màu sắc tươi sáng, Vui nhộn)',
  'Motion Graphics (Đồ họa chuyển động - Hiện đại, Trừu tượng)',
  'Whiteboard Animation (Video vẽ tay - Giải thích quy trình)',
  '3D Animation (Phong cách Pixar - Nhân vật sinh động, Chi tiết)',
  'Stop Motion (Hoạt hình tĩnh vật - Sáng tạo, Thủ công)',
  'Anime Style (Phong cách Nhật Bản - Thu hút giới trẻ)',
  'Documentary (Tư liệu thực tế - Khoa học, Lịch sử)',
  'News Report (Bản tin truyền hình - Chuyên nghiệp, Tin cậy)',
  'Cinematic (Điện ảnh - Ánh sáng kịch tính, Góc quay nghệ thuật)',
  'Mixed Media (Kết hợp người đóng và Đồ họa - Tương tác cao)'
];

const IMAGE_STYLES = ['Hoạt hình 3D Pixar', 'Tranh sơn dầu', 'Anime Nhật Bản', 'Phong cách cổ điển', 'Ảnh chụp thật', 'Tranh vẽ chì', 'Màu nước', 'Cyberpunk', 'Concept Art'];
const LIGHTING_PRESETS = ['Ấm áp', 'Tươi sáng', 'Lạnh', 'Tương phản cao', 'Pastel', 'Ánh nắng ban mai', 'Chiều hoàng hôn', 'Cinematic'];
const VIEWPOINT_PRESETS = ['Toàn cảnh', 'Cận cảnh', 'Từ trên cao', 'Ngang tầm mắt', 'Góc chéo', 'Từ sau lưng'];
const ATMOSPHERE_PRESETS = ['Vui tươi', 'Bình yên', 'Năng động', 'Huyền bí', 'Hào hứng', 'Tập trung', 'Sáng tạo'];
const ASPECT_RATIOS = ['16:9', '1:1', '4:3', '3:4', '9:16'];

const TTS_STYLES = ['Truyền cảm', 'Trang trọng', 'Vui tươi', 'Buồn', 'Hùng hồn', 'Thư giãn', 'Bí ẩn'];
const TTS_SPEEDS = ['Rất chậm', 'Chậm', 'Bình thường', 'Nhanh', 'Rất nhanh'];

const TTS_VOICES = [
  { id: 'female_kore', label: 'Nữ 1 (Kore - Giọng chuẩn)' },
  { id: 'female_zephyr', label: 'Nữ 2 (Zephyr - Nhẹ nhàng)' },
  { id: 'male_puck', label: 'Nam 1 (Puck - Vui tươi)' },
  { id: 'male_fenrir', label: 'Nam 2 (Fenrir - Trầm ấm)' },
  { id: 'male_charon', label: 'Nam 3 (Charon - Sâu lắng)' },
  { id: 'child_male', label: 'Trẻ em Nam (Mô phỏng)' },
  { id: 'child_female', label: 'Trẻ em Nữ (Mô phỏng)' }
];


// SỬA LỖI INPUT: Di chuyển Component ConfigField ra ngoài App để tránh Re-render mất focus
const ConfigField = ({ label, value, onChange, samples, icon: Icon, type = 'textarea', placeholder, options }: any) => (
  <div className="space-y-3">
    <label className="block text-base font-black text-slate-500 uppercase tracking-widest flex justify-between">
      <span className="flex items-center gap-2">{Icon && <Icon size={18}/>} {label}</span>
      {samples && samples.length > 0 && (
        <div className="relative inline-block text-indigo-600">
          <select 
            className="bg-transparent font-black cursor-pointer appearance-none outline-none pr-6 text-sm" 
            onChange={e => onChange(e.target.value)} 
            value="" // Giữ giá trị mặc định để luôn có thể chọn lại
          >
            <option value="" disabled>Chọn mẫu</option>
            {samples.map((s: string, i: number) => <option key={i} value={s}>{s.substring(0, 30)}...</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      )}
    </label>
    
    {type === 'textarea' && (
      <textarea className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold outline-none focus:ring-4 focus:ring-indigo-500/10 min-h-[100px] text-lg text-slate-800" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
    )}
    
    {type === 'input' && (
      <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold outline-none focus:ring-4 focus:ring-indigo-500/10 text-slate-800 text-lg" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
    )}

    {type === 'number' && (
      <input type="number" min="0" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold outline-none focus:ring-4 focus:ring-indigo-500/10 text-slate-800 text-lg" value={value} onChange={e => onChange(parseInt(e.target.value) || 0)} placeholder={placeholder} />
    )}

    {type === 'select' && options && (
        <div className="relative">
            <select 
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold outline-none focus:ring-4 focus:ring-indigo-500/10 text-slate-800 text-lg appearance-none cursor-pointer hover:bg-white transition-colors"
                value={value}
                onChange={e => onChange(e.target.value)}
            >
                {options.map((opt: any) => (
                    <option key={opt.id || opt} value={opt.id || opt}>{opt.label || opt}</option>
                ))}
            </select>
            <ChevronDown size={20} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
    )}
  </div>
);



const App: React.FC = () => {
  const [config, setConfig] = useState<AppConfig>({
    testType: TestType.END_TERM,
    mcqCount: 28,
    essayCount: 3,
    cognitiveRatio: { knowing: 40, understanding: 30, applying: 20, highApplying: 10 },
    examFormat: '70% TN (28 câu) - 30% TL (3 câu)',
    cognitiveLevel: '40% Nhận biết - 30% Thông hiểu - 20% Vận dụng - 10% Vận dụng cao',
    subject: 'Tin học', grade: '6', testPeriod: '17', duration: 45, semester: 'I',
    topics: [{ id: '1', name: 'Chủ đề A. Máy tính và cộng đồng', lessons: 5, group: 1 }, { id: '2', name: 'Chủ đề B. Mạng máy tính và Internet', lessons: 4, group: 1 }, { id: '3', name: 'Chủ đề C. Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin', lessons: 5, group: 2 }],
    files: {}
  });

  const [lessonPlanConfig, setLessonPlanConfig] = useState<LessonPlanConfig>({
    subject: 'Toán', grade: '8', lessonName: 'Tiết 89 + 90: Luyện tập chung', duration: '2 tiết', textbook: 'Kết nối tri thức với cuộc sống', methods: PPDH_SAMPLES[0], files: {}
  });

  const [tikzConfig, setTikzConfig] = useState<TikzConfig>({
    files: [],
    description: ''
  });

  const [videoScriptConfig, setVideoScriptConfig] = useState<VideoScriptConfig>({
    subject: 'Tin học', grade: '6', textbook: 'Cánh diều',
    lessonName: 'Bài 4. Biểu diễn văn bản, hình ảnh, âm thanh trong máy tính',
    voice: VOICE_SAMPLES[0], style: VIDEO_STYLE_SAMPLES[0],
    characters: '',
    files: []
  });

  const [ttsConfig, setTtsConfig] = useState<TTSConfig>({
    text: '',
    style: 'Truyền cảm',
    speed: 'Bình thường',
    voice: 'female_kore' // Default voice
  });

  const [wordFixConfig, setWordFixConfig] = useState<WordFixConfig>({
    text: '',
    style: 'Sửa lỗi chính tả & Ngữ pháp',
    files: []
  });

  const [convertConfig, setConvertConfig] = useState<ConvertConfig>({
    file: null,
    targetFormat: 'pdf'
  });

  const [convertedFile, setConvertedFile] = useState<{ data: string, name: string } | null>(null);

  const [podcastConfig, setPodcastConfig] = useState<PodcastConfig>({
    files: [],
    subject: 'Ngữ văn',
    grade: '10',
    lessonName: '',
    voice: 'female_zephyr',
    style: 'Truyền cảm',
    speed: 'Bình thường'
  });

  const [summaryConfig, setSummaryConfig] = useState<SummaryConfig>({
    files: [],
    url: '',
    summaryType: 'Súc tích'
  });

  const [translateConfig, setTranslateConfig] = useState<TranslateConfig>({
    files: [],
    text: '',
    sourceLang: 'Tự động phát hiện',
    targetLang: 'Tiếng Việt'
  });

  const [quizConfig, setQuizConfig] = useState<QuizConfig>({
    files: [],
    knowingCount: 5,
    understandingCount: 0,
    applyingCount: 0,
    highApplyingCount: 0
  });

  const [presentationConfig, setPresentationConfig] = useState<PresentationConfig>({
    files: [],
    topic: '',
    style: 'Chuyên nghiệp, hiện đại'
  });

  const [presentationSlides, setPresentationSlides] = useState<any[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string>('');
  
  // Tab chính - Default là 'home'
  const [activeTab, setActiveTab] = useState<'home' | 'spec' | 'lessonPlan' | 'quiz' | 'presentation' | 'tikz' | 'videoScript' | 'wordFix' | 'result' | 'tts' | 'convert' | 'podcast' | 'summary' | 'translate'>('home');
  // Stepper cho chức năng Thiết kế đề
  const [specStep, setSpecStep] = useState<1 | 2 | 3>(1);
  // Stepper cho chức năng Soạn KHBD
  const [lessonPlanStep, setLessonPlanStep] = useState<1 | 2>(1);

  // State để lưu trữ lịch sử các đề đã tạo để tránh trùng lặp
  const [generatedExams, setGeneratedExams] = useState<string[]>([]);
  const [examVariant, setExamVariant] = useState(1);



  const handleFileUpload = (key: string, e: React.ChangeEvent<HTMLInputElement>, target: 'config' | 'lessonPlan' | 'tikz' | 'videoScript' | 'wordFix' | 'convert' | 'podcast' | 'summary' | 'translate' | 'quiz' | 'presentation') => {
    // If target is tikz, we handle multiple files separately in handleTikzFileUpload for clarity
    if (target === 'tikz') {
       handleTikzFileUpload(e);
       return;
    }

    if (target === 'videoScript') {
      handleVideoScriptFileUpload(e);
      return;
    }

    if (target === 'wordFix') {
       handleWordFixFileUpload(e);
       return;
    }

    if (target === 'podcast') {
      handlePodcastFileUpload(e);
      return;
    }

    if (target === 'summary') {
      handleSummaryFileUpload(e);
      return;
    }

    if (target === 'translate') {
      handleTranslateFileUpload(e);
      return;
    }

    if (target === 'quiz') {
      handleQuizFileUpload(e);
      return;
    }

    if (target === 'presentation') {
      handlePresentationFileUpload(e);
      return;
    }

    if (target === 'convert') {
      const file = e.target.files?.[0];
      if (!file) return;
      setConvertedFile(null); // Reset converted file on new upload
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        setConvertConfig(p => ({ ...p, file: { name: file.name, mimeType: file.type, data: base64 } }));
      };
      reader.readAsDataURL(file);
      return;
    }

    const file = e.target.files?.[0]; if (!file) return;

    // VALIDATE FILE SIZE
    // Giới hạn 100MB cho các tab upload tài liệu (Soạn KHBD, Thiết kế đề) để hỗ trợ file SGK lớn
    const limitMB = (target === 'lessonPlan' || target === 'config') ? 100 : 10;

    if (file.size > limitMB * 1024 * 1024) {
      alert(`File ${file.name} quá lớn (>${limitMB}MB). Vui lòng chọn file nhỏ hơn.`);
      e.target.value = ''; // Reset input
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      const newFile: AttachedFile = { name: file.name, mimeType: file.type, data: base64 };
      if (target === 'config') setConfig(p => ({ ...p, files: { ...p.files, [key]: newFile } }));
      else if (target === 'lessonPlan') setLessonPlanConfig(p => ({ ...p, files: { ...p.files, [key]: newFile } }));
    };
    reader.readAsDataURL(file);
  };

  const handleTikzFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files) as File[];
    
    // Validate limit
    if (tikzConfig.files.length + files.length > 10) {
      alert("Bạn chỉ được tải lên tối đa 10 tệp.");
      return;
    }

    const MAX_SIZE = 200 * 1024 * 1024; // 200MB

    files.forEach(file => {
      if (file.size > MAX_SIZE) {
        alert(`File ${file.name} vượt quá dung lượng 200MB.`);
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        const newFile: AttachedFile = { name: file.name, mimeType: file.type, data: base64 };
        setTikzConfig(prev => ({ ...prev, files: [...prev.files, newFile] }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleVideoScriptFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files) as File[];
    
    // Validate limit
    if (videoScriptConfig.files.length + files.length > 10) {
      alert("Bạn chỉ được tải lên tối đa 10 tệp.");
      return;
    }

    const MAX_SIZE = 50 * 1024 * 1024; // 50MB per file

    files.forEach(file => {
      if (file.size > MAX_SIZE) {
        alert(`File ${file.name} vượt quá dung lượng 50MB.`);
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        const newFile: AttachedFile = { name: file.name, mimeType: file.type, data: base64 };
        setVideoScriptConfig(prev => ({ ...prev, files: [...prev.files, newFile] }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleWordFixFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files) as File[];
    
    // Validate limit
    if (wordFixConfig.files.length + files.length > 5) {
      alert("Bạn chỉ được tải lên tối đa 5 tệp.");
      return;
    }

    const MAX_SIZE = 20 * 1024 * 1024; // 20MB per file

    files.forEach(file => {
      if (file.size > MAX_SIZE) {
        alert(`File ${file.name} vượt quá dung lượng 20MB.`);
        return;
      }
      
      if (file.name.endsWith('.docx')) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const arrayBuffer = event.target?.result as ArrayBuffer;
          try {
            const result = await mammoth.extractRawText({ arrayBuffer });
            const extractedText = result.value;
            const base64Text = btoa(unescape(encodeURIComponent(extractedText)));
            const newFile: AttachedFile = { name: file.name + " (Trích xuất văn bản)", mimeType: "text/plain", data: base64Text };
            setWordFixConfig(prev => ({ ...prev, files: [...prev.files, newFile] }));
          } catch (err) {
            console.error("Lỗi trích xuất Word:", err);
            alert("Không thể đọc file Word này.");
          }
        };
        reader.readAsArrayBuffer(file);
      } else {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = (event.target?.result as string).split(',')[1];
          const newFile: AttachedFile = { name: file.name, mimeType: file.type, data: base64 };
          setWordFixConfig(prev => ({ ...prev, files: [...prev.files, newFile] }));
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handlePodcastFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files) as File[];
    
    if (podcastConfig.files.length + files.length > 5) {
      alert("Bạn chỉ được tải lên tối đa 5 tệp.");
      return;
    }

    const MAX_SIZE = 50 * 1024 * 1024; // 50MB per file

    files.forEach(file => {
      if (file.size > MAX_SIZE) {
        alert(`File ${file.name} vượt quá dung lượng 50MB.`);
        return;
      }
      
      if (file.name.endsWith('.docx')) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const arrayBuffer = event.target?.result as ArrayBuffer;
          try {
            const result = await mammoth.extractRawText({ arrayBuffer });
            const extractedText = result.value;
            const base64Text = btoa(unescape(encodeURIComponent(extractedText)));
            const newFile: AttachedFile = { name: file.name + " (Trích xuất văn bản)", mimeType: "text/plain", data: base64Text };
            setPodcastConfig(prev => ({ ...prev, files: [...prev.files, newFile] }));
          } catch (err) {
            console.error("Lỗi trích xuất Word:", err);
            alert("Không thể đọc file Word này.");
          }
        };
        reader.readAsArrayBuffer(file);
      } else {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = (event.target?.result as string).split(',')[1];
          const newFile: AttachedFile = { name: file.name, mimeType: file.type, data: base64 };
          setPodcastConfig(prev => ({ ...prev, files: [...prev.files, newFile] }));
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleSummaryFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files) as File[];
    
    if (summaryConfig.files.length + files.length > 10) {
      alert("Bạn chỉ được tải lên tối đa 10 tệp.");
      return;
    }

    const MAX_SIZE = 50 * 1024 * 1024; // 50MB per file

    files.forEach(file => {
      if (file.size > MAX_SIZE) {
        alert(`File ${file.name} vượt quá dung lượng 50MB.`);
        return;
      }
      
      if (file.name.endsWith('.docx')) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const arrayBuffer = event.target?.result as ArrayBuffer;
          try {
            const result = await mammoth.extractRawText({ arrayBuffer });
            const extractedText = result.value;
            const base64Text = btoa(unescape(encodeURIComponent(extractedText)));
            const newFile: AttachedFile = { name: file.name + " (Trích xuất văn bản)", mimeType: "text/plain", data: base64Text };
            setSummaryConfig(prev => ({ ...prev, files: [...prev.files, newFile] }));
          } catch (err) {
            console.error("Lỗi trích xuất Word:", err);
            alert("Không thể đọc file Word này.");
          }
        };
        reader.readAsArrayBuffer(file);
      } else {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = (event.target?.result as string).split(',')[1];
          const newFile: AttachedFile = { name: file.name, mimeType: file.type, data: base64 };
          setSummaryConfig(prev => ({ ...prev, files: [...prev.files, newFile] }));
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleTranslateFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files) as File[];
    
    if (translateConfig.files.length + files.length > 5) {
      alert("Bạn chỉ được tải lên tối đa 5 tệp.");
      return;
    }

    const MAX_SIZE = 20 * 1024 * 1024; // 20MB per file

    files.forEach(file => {
      if (file.size > MAX_SIZE) {
        alert(`File ${file.name} vượt quá dung lượng 20MB.`);
        return;
      }
      
      if (file.name.endsWith('.docx')) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const arrayBuffer = event.target?.result as ArrayBuffer;
          try {
            const result = await mammoth.extractRawText({ arrayBuffer });
            const extractedText = result.value;
            setTranslateConfig(prev => ({ 
              ...prev, 
              text: prev.text ? prev.text + "\n\n--- Nội dung từ " + file.name + " ---\n" + extractedText : extractedText 
            }));
            alert(`Đã trích xuất văn bản từ file Word: ${file.name}`);
          } catch (err) {
            console.error("Lỗi trích xuất Word:", err);
            alert("Không thể đọc file Word này.");
          }
        };
        reader.readAsArrayBuffer(file);
      } else {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = (event.target?.result as string).split(',')[1];
          const newFile: AttachedFile = { name: file.name, mimeType: file.type, data: base64 };
          setTranslateConfig(prev => ({ ...prev, files: [...prev.files, newFile] }));
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleQuizFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files) as File[];
    
    if (quizConfig.files.length + files.length > 10) {
      alert("Bạn chỉ được tải lên tối đa 10 tệp.");
      return;
    }

    const MAX_SIZE = 50 * 1024 * 1024; // 50MB per file

    files.forEach(file => {
      if (file.size > MAX_SIZE) {
        alert(`File ${file.name} vượt quá dung lượng 50MB.`);
        return;
      }
      
      if (file.name.endsWith('.docx')) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const arrayBuffer = event.target?.result as ArrayBuffer;
          try {
            const result = await mammoth.extractRawText({ arrayBuffer });
            const extractedText = result.value;
            const base64Text = btoa(unescape(encodeURIComponent(extractedText)));
            const newFile: AttachedFile = { name: file.name + " (Trích xuất văn bản)", mimeType: "text/plain", data: base64Text };
            setQuizConfig(prev => ({ ...prev, files: [...prev.files, newFile] }));
          } catch (err) {
            console.error("Lỗi trích xuất Word:", err);
            alert("Không thể đọc file Word này.");
          }
        };
        reader.readAsArrayBuffer(file);
      } else {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = (event.target?.result as string).split(',')[1];
          const newFile: AttachedFile = { name: file.name, mimeType: file.type, data: base64 };
          setQuizConfig(prev => ({ ...prev, files: [...prev.files, newFile] }));
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handlePresentationFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files) as File[];
    
    if (presentationConfig.files.length + files.length > 10) {
      alert("Bạn chỉ được tải lên tối đa 10 tệp.");
      return;
    }

    const MAX_SIZE = 50 * 1024 * 1024; // 50MB per file

    files.forEach(file => {
      if (file.size > MAX_SIZE) {
        alert(`File ${file.name} vượt quá dung lượng 50MB.`);
        return;
      }
      
      if (file.name.endsWith('.docx')) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const arrayBuffer = event.target?.result as ArrayBuffer;
          try {
            const result = await mammoth.extractRawText({ arrayBuffer });
            const extractedText = result.value;
            const base64Text = btoa(unescape(encodeURIComponent(extractedText)));
            const newFile: AttachedFile = { name: file.name + " (Trích xuất văn bản)", mimeType: "text/plain", data: base64Text };
            setPresentationConfig(prev => ({ ...prev, files: [...prev.files, newFile] }));
          } catch (err) {
            console.error("Lỗi trích xuất Word:", err);
            alert("Không thể đọc file Word này.");
          }
        };
        reader.readAsArrayBuffer(file);
      } else {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = (event.target?.result as string).split(',')[1];
          const newFile: AttachedFile = { name: file.name, mimeType: file.type, data: base64 };
          setPresentationConfig(prev => ({ ...prev, files: [...prev.files, newFile] }));
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removeFile = (key: string, target: 'config' | 'lessonPlan' | 'tikz' | 'videoScript' | 'wordFix' | 'podcast' | 'summary' | 'translate' | 'quiz' | 'presentation') => {
    if (target === 'config') setConfig(p => { const f = { ...p.files }; delete (f as any)[key]; return { ...p, files: f }; });
    else if (target === 'lessonPlan') setLessonPlanConfig(p => { const f = { ...p.files }; delete (f as any)[key]; return { ...p, files: f }; });
    else if (target === 'wordFix') setWordFixConfig(p => { const f = [...p.files]; f.splice(parseInt(key), 1); return { ...p, files: f }; });
    else if (target === 'podcast') setPodcastConfig(p => { const f = [...p.files]; f.splice(parseInt(key), 1); return { ...p, files: f }; });
    else if (target === 'summary') setSummaryConfig(p => { const f = [...p.files]; f.splice(parseInt(key), 1); return { ...p, files: f }; });
    else if (target === 'translate') setTranslateConfig(p => { const f = [...p.files]; f.splice(parseInt(key), 1); return { ...p, files: f }; });
    else if (target === 'quiz') setQuizConfig(p => { const f = [...p.files]; f.splice(parseInt(key), 1); return { ...p, files: f }; });
    else if (target === 'presentation') setPresentationConfig(p => { const f = [...p.files]; f.splice(parseInt(key), 1); return { ...p, files: f }; });
  };

  const removeTikzFile = (index: number) => {
      setTikzConfig(prev => {
          const newFiles = [...prev.files];
          newFiles.splice(index, 1);
          return { ...prev, files: newFiles };
      });
  };

  const removeVideoScriptFile = (index: number) => {
    setVideoScriptConfig(prev => {
        const newFiles = [...prev.files];
        newFiles.splice(index, 1);
        return { ...prev, files: newFiles };
    });
  };

  // Xử lý tạo Bảng đặc tả -> Chuyển sang bước 3
  const handleGenerate = async () => { 
    setIsLoading(true); 
    setSpecStep(3); // Chuyển sang bước kết quả
    setGeneratedExams([]); // Reset lịch sử khi tạo mới hoàn toàn
    setExamVariant(1);
    const newResult = await callGemini(config, []);
    setResult(newResult); 
    setGeneratedExams([newResult]); // Lưu đề đầu tiên vào lịch sử
    setIsLoading(false); 
  };

  // Xử lý tạo thêm đề (không trùng lặp)
  const handleGenerateMore = async () => {
    setIsLoading(true);
    const nextVariant = examVariant + 1;
    setExamVariant(nextVariant);
    
    // Gọi AI với lịch sử các đề đã tạo
    const newResult = await callGemini(config, generatedExams);
    
    setResult(newResult);
    setGeneratedExams(prev => [...prev, newResult]); // Thêm đề mới vào lịch sử
    setIsLoading(false);
  };

  // Xử lý tạo KHBD -> Chuyển sang bước 2
  const handleGenerateLessonPlan = async () => { 
    setIsLoading(true); 
    setLessonPlanStep(2); // Chuyển sang bước kết quả trong tab KHBD
    setResult(await callGeminiLessonPlan(lessonPlanConfig)); 
    setIsLoading(false); 
  };

  // Xử lý tạo TikZ
  const handleGenerateTikz = async () => {
    if (tikzConfig.files.length === 0) {
      alert("Vui lòng tải lên hình ảnh hình học cần vẽ!");
      return;
    }
    setIsLoading(true);
    // REMOVED: setActiveTab('result'); // FIX: Giữ nguyên tab hiện tại để hiển thị kết quả ở cột bên phải
    setResult(await callGeminiTikz(tikzConfig));
    setIsLoading(false);
  }

  // Xử lý tạo Kịch bản Video
  const handleGenerateVideoScript = async () => {
    if (videoScriptConfig.files.length === 0) {
      alert("Vui lòng tải lên ảnh SGK!");
      return;
    }
    setIsLoading(true);
    // REMOVED: setActiveTab('result'); // FIX: Giữ nguyên tab hiện tại để hiển thị kết quả ở cột bên phải
    setResult(await callGeminiVideoScript(videoScriptConfig));
    setIsLoading(false);
  }

  // Xử lý tạo TTS
  const handleGenerateTTS = async () => {
    if (!ttsConfig.text.trim()) {
      alert("Vui lòng nhập văn bản cần xử lý!");
      return;
    }
    setIsLoading(true);
    setResult(await callGeminiTTS(ttsConfig));
    setIsLoading(false);
  }

  // Xử lý Sửa lỗi Word
  const handleGenerateWordFix = async () => {
    if (!wordFixConfig.text.trim() && wordFixConfig.files.length === 0) {
        alert("Vui lòng nhập văn bản hoặc tải lên tài liệu!");
        return;
    }
    setIsLoading(true);
    setActiveTab('result'); // Chuyển sang tab kết quả để hiển thị văn bản đã sửa
    setResult(await callGeminiWordFix(wordFixConfig));
    setIsLoading(false);
  }

  // Xử lý Chuyển đổi File
  const handleConvertFile = async () => {
    if (!convertConfig.file) {
      alert("Vui lòng tải lên tệp cần chuyển đổi.");
      return;
    }

    setIsLoading(true);
    setConvertedFile(null);
    try {
      const { data, name, mimeType } = convertConfig.file;
      const binaryString = atob(data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      if (convertConfig.targetFormat === 'pdf') {
        // Word to PDF - Thuật toán đa trang nâng cao
        const result = await mammoth.convertToHtml({ arrayBuffer: bytes.buffer });
        const html = result.value;
        
        // Tạo container ẩn với định dạng chuẩn của một văn bản Word
        const container = document.createElement('div');
        container.style.width = '210mm'; 
        container.style.padding = '25mm 20mm'; // Lề trên/dưới 25mm, lề trái/phải 20mm
        container.style.backgroundColor = 'white';
        container.style.position = 'absolute';
        container.style.left = '-9999px';
        container.innerHTML = `
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Times+New+Roman&display=swap');
            .word-content { 
              font-family: 'Times New Roman', Times, serif; 
              font-size: 12pt; 
              line-height: 1.5;
              color: #000;
            }
            .word-content p { margin: 0 0 10pt 0; text-align: justify; }
            .word-content table { border-collapse: collapse; width: 100%; margin-bottom: 1em; }
            .word-content table, .word-content th, .word-content td { border: 1px solid black; padding: 5px; }
            .word-content img { max-width: 100%; height: auto; display: block; margin: 10px auto; }
            .word-content h1, .word-content h2, .word-content h3 { margin-top: 1em; margin-bottom: 0.5em; }
          </style>
          <div class="word-content">${html}</div>
        `;
        document.body.appendChild(container);

        // Đợi một chút để đảm bảo các tài nguyên (hình ảnh base64) được render
        await new Promise(resolve => setTimeout(resolve, 300));

        // Chụp ảnh toàn bộ nội dung với chất lượng cao
        const canvas = await html2canvas(container, { 
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff'
        });
        
        const imgData = canvas.toDataURL('image/jpeg', 1.0);
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        const pageWidth = 210;
        const pageHeight = 297;
        const imgWidth = pageWidth;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        let heightLeft = imgHeight;
        let position = 0;

        // Thêm trang đầu tiên
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        // Tự động ngắt trang và thêm nội dung cho các trang tiếp theo
        while (heightLeft > 0) {
          position -= pageHeight; 
          pdf.addPage();
          pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }

        const pdfBase64 = pdf.output('datauristring');
        const newName = name.replace(/\.[^/.]+$/, "") + ".pdf";
        setConvertedFile({ data: pdfBase64, name: newName });
        pdf.save(newName);
        
        document.body.removeChild(container);
      } else {
        // PDF to Word - Thuật toán nâng cao bảo toàn bố cục
        const loadingTask = pdfjsLib.getDocument({ data: bytes });
        const pdf = await loadingTask.promise;
        const sections: any[] = [];

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          
          // Nhóm các item theo tọa độ Y (dòng)
          const items = textContent.items as any[];
          const lines: { [key: number]: any[] } = {};
          
          items.forEach(item => {
            // transform[5] là tọa độ Y, transform[4] là tọa độ X
            const y = Math.round(item.transform[5]);
            if (!lines[y]) lines[y] = [];
            lines[y].push(item);
          });

          // Sắp xếp các dòng từ trên xuống dưới (Y giảm dần trong PDF)
          const sortedY = Object.keys(lines).map(Number).sort((a, b) => b - a);
          
          const pageParagraphs = sortedY.map(y => {
            // Sắp xếp các item trong cùng một dòng từ trái sang phải
            const lineItems = lines[y].sort((a, b) => a.transform[4] - b.transform[4]);
            const lineText = lineItems
              .map(item => (item.str || ""))
              .join("") // Không dùng dấu cách để tránh làm hỏng khoảng cách tự nhiên của PDF
              .replace(/[^\x09\x0A\x0D\x20-\uD7FF\uE000-\uFFFD\u10000-\u10FFFF]/g, "");
            
            return new Paragraph({
              children: [new TextRun({
                text: lineText.trim() || " ",
                size: 24, // Cỡ chữ mặc định 12pt
              })],
              spacing: { before: 80, after: 80 }
            });
          });

          sections.push({
            properties: {},
            children: pageParagraphs,
          });
        }

        const doc = new Document({
          creator: "EduMaster Studio",
          title: name.replace(/\.[^/.]+$/, ""),
          sections: sections
        });

        const blob = await Packer.toBlob(doc);
        const newName = name.replace(/\.[^/.]+$/, "") + ".docx";
        
        const reader = new FileReader();
        reader.onloadend = () => {
          setConvertedFile({ data: reader.result as string, name: newName });
        };
        reader.readAsDataURL(blob);
        
        saveAs(blob, newName);
      }
      alert("Chuyển đổi thành công!");
    } catch (error) {
      console.error("Conversion error:", error);
      alert("Có lỗi xảy ra trong quá trình chuyển đổi. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  const [podcastAudio, setPodcastAudio] = useState<string | null>(null);

  const handleGeneratePodcast = async () => {
    if (!podcastConfig.lessonName) {
      alert("Vui lòng nhập tên bài học.");
      return;
    }
    setIsLoading(true);
    setPodcastAudio(null);
    try {
      const response = await callGeminiPodcast(podcastConfig);
      setResult(response.text);
      if (response.audio) {
        setPodcastAudio(response.audio);
      }
      setActiveTab('result');
    } catch (error) {
      alert(`Lỗi: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (summaryConfig.files.length === 0 && !summaryConfig.url) {
      alert("Vui lòng tải lên tài liệu hoặc nhập URL.");
      return;
    }
    setIsLoading(true);
    try {
      const response = await callGeminiSummary(summaryConfig);
      setResult(response);
      setActiveTab('result');
    } catch (error) {
      alert(`Lỗi: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateTranslate = async () => {
    if (translateConfig.files.length === 0 && !translateConfig.text) {
      alert("Vui lòng tải lên tài liệu hoặc nhập văn bản cần dịch.");
      return;
    }
    setIsLoading(true);
    try {
      const response = await callGeminiTranslate(translateConfig);
      setResult(response);
      setActiveTab('result');
    } catch (error) {
      alert(`Lỗi: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const exportToPDF = async (elementId: string, filename: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    setIsLoading(true);
    try {
      const canvas = await html2canvas(element, { 
        scale: 2,
        useCORS: true,
        logging: false
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      // Handle multi-page if content is too long
      let heightLeft = pdfHeight;
      let position = 0;
      const pageHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`${filename}.pdf`);
    } catch (error) {
      console.error("Lỗi xuất PDF:", error);
      alert("Không thể xuất PDF.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateQuiz = async () => {
    if (quizConfig.files.length === 0) {
      alert("Vui lòng tải lên ít nhất một tài liệu bài học.");
      return;
    }
    setIsLoading(true);
    try {
      const response = await callGeminiQuiz(quizConfig);
      setResult(response);
      setActiveTab('result');
    } catch (error) {
      alert(`Lỗi: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGeneratePresentation = async () => {
    if (presentationConfig.files.length === 0 && !presentationConfig.topic) {
      alert("Vui lòng tải lên tài liệu hoặc nhập ý tưởng bài học.");
      return;
    }
    setIsLoading(true);
    try {
      const response = await callGeminiPresentation(presentationConfig);
      const slides = JSON.parse(response);
      setPresentationSlides(slides);
      setResult(response); // Keep JSON for reference if needed
    } catch (error) {
      console.error("Lỗi tạo bài trình chiếu:", error);
      alert("Không thể biên soạn nội dung trình chiếu.");
    } finally {
      setIsLoading(false);
    }
  };

  const downloadPPTX = () => {
    if (presentationSlides.length === 0) return;

    const pres = new pptxgen();
    
    presentationSlides.forEach((slideData, index) => {
      const slide = pres.addSlide();
      
      // Title
      slide.addText(slideData.title, {
        x: 0.5,
        y: 0.2,
        w: "90%",
        h: 0.7,
        fontSize: 32,
        bold: true,
        color: "1e293b",
        align: "center",
        valign: "middle"
      });

      // Visual Section
      slide.addText("Visual Suggestion:", { x: 0.5, y: 1.0, w: 3, h: 0.3, fontSize: 14, bold: true, color: "4f46e5" });
      slide.addText(slideData.visual, {
        x: 0.5,
        y: 1.3,
        w: "42%",
        h: 2.2,
        fontSize: 12,
        color: "475569",
        italic: true,
        valign: "top"
      });

      // Student Activity
      slide.addText("Student Activity:", { x: 5.2, y: 1.0, w: 4, h: 0.3, fontSize: 14, bold: true, color: "0891b2" });
      slide.addText(slideData.studentActivity, {
        x: 5.2,
        y: 1.3,
        w: "43%",
        h: 2.2,
        fontSize: 14,
        color: "334155",
        valign: "top"
      });

      // Teacher Guide
      slide.addText("Teacher's Guide:", { x: 0.5, y: 3.7, w: "90%", h: 0.3, fontSize: 14, bold: true, color: "059669" });
      slide.addText(slideData.teacherGuide, {
        x: 0.5,
        y: 4.0,
        w: "90%",
        h: 1.3,
        fontSize: 14,
        color: "334155",
        valign: "top"
      });

      // Footer
      slide.addText(`EduMaster Studio - Pedagogical Design - Slide ${index + 1}`, {
        x: 0.5,
        y: 5.4,
        w: "90%",
        h: 0.2,
        fontSize: 10,
        color: "94a3b8",
        align: "right"
      });
    });

    pres.writeFile({ fileName: `Bai-Trinh-Chieu-${new Date().getTime()}.pptx` });
  };
  
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-md">
        {/* TOP BAR: BRANDING + AUTHOR */}
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-3 rounded-2xl text-white shadow-xl shadow-indigo-200 transform hover:rotate-6 transition-transform duration-300">
              <Sparkles size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">EduMaster Studio</h1>
              <p className="text-[11px] text-indigo-600 font-extrabold uppercase tracking-[0.2em]">Hệ sinh thái Sư phạm Kiến tạo</p>
            </div>
          </div>

          <div className="flex flex-col items-center md:items-end gap-1">
             <div className="flex items-center gap-2 text-indigo-900 font-black text-xs uppercase tracking-wide bg-indigo-50 px-3 py-1 rounded-full">
                <User size={14} className="text-indigo-600"/> <span>Tác giả: Nguyễn Thế Hùng</span>
             </div>
             <div className="flex items-center gap-3 text-[10px] font-bold uppercase mt-1">
                <div className="flex items-center gap-1 text-slate-500"><School size={12}/> <span>THCS Yên Nguyên</span></div>
                <div className="w-px h-3 bg-slate-300"></div>
                <div className="flex items-center gap-1 text-slate-400"><MapPin size={12}/> <span>Tuyên Quang</span></div>
             </div>
          </div>
        </div>

        {/* NAVIGATION BAR */}
        <div className="bg-slate-50/80 backdrop-blur-md px-4 py-2 overflow-x-auto custom-scrollbar border-t border-white">
           <nav className="flex justify-center min-w-max gap-3">
            {[
              { id: 'home', label: 'Trang chủ', icon: Home },
              { id: 'spec', label: 'Thiết kế đề KTĐG', icon: PenTool }, 
              { id: 'lessonPlan', label: 'Soạn KHBD', icon: BookMarked }, 
              { id: 'presentation', label: 'Thiết kế bài trình chiếu', icon: Presentation },
              { id: 'quiz', label: 'Tạo câu hỏi trắc nghiệm', icon: HelpCircle },
              { id: 'tikz', label: 'Tạo mã Tikz vẽ hình', icon: Code },
              { id: 'videoScript', label: 'Tạo Kịch bản và Prompt video', icon: Video },
              { id: 'tts', label: 'Giọng đọc AI', icon: Mic },
              { id: 'convert', label: 'Convert File', icon: FileType },
              { id: 'podcast', label: 'Tạo Podcast', icon: Mic },
              { id: 'summary', label: 'Tóm tắt tài liệu', icon: FileSearch },
              { id: 'translate', label: 'Dịch thuật', icon: Languages },
              { id: 'wordFix', label: 'Sửa lỗi Word', icon: Wrench }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button 
                  key={tab.id} 
                  onClick={() => { setActiveTab(tab.id as any); if(tab.id !== 'result' && tab.id !== 'spec' && tab.id !== 'lessonPlan' && tab.id !== 'home') setResult(''); }} 
                  className={`px-5 py-3 text-sm font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-2.5 ${activeTab === tab.id ? 'bg-white text-indigo-700 shadow-md ring-1 ring-slate-200 transform scale-105' : 'text-slate-500 hover:text-slate-800 hover:bg-white/60'}`}
                >
                  <Icon size={18} className={activeTab === tab.id ? "text-indigo-600" : "text-slate-400"} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
                  {tab.label}
                </button>
              );
            })}
           </nav>
        </div>
      </header>

      <main className="flex-1 w-full mx-auto p-6 md:p-8 lg:p-10 max-w-[1600px]">
        
        {/* TRANG CHỦ (DASHBOARD) */}
        {activeTab === 'home' && (
          <div className="animate-in fade-in zoom-in-95 duration-500 space-y-16 pb-20">
            {/* 1. HERO SECTION */}
            <div className="relative rounded-[40px] overflow-hidden bg-gradient-to-r from-indigo-900 via-violet-900 to-indigo-900 text-white shadow-2xl p-12 md:p-20 text-center">
               <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
               <div className="relative z-10 space-y-6 max-w-4xl mx-auto">
                 <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-indigo-200 font-bold text-sm border border-white/10">
                    <Star size={14} className="text-yellow-400 fill-yellow-400" /> 
                    <span>Phiên bản EduMaster Pro 2.0</span>
                 </div>
                 <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
                    Trợ lý AI toàn diện cho <br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-cyan-300">Giáo viên 4.0</span>
                 </h2>
                 <p className="text-indigo-100 text-xl font-medium max-w-2xl mx-auto leading-relaxed">
                    Tự động hóa quy trình soạn giảng, thiết kế đề kiểm tra và sáng tạo học liệu số chỉ trong vài giây. Chính xác - Sư phạm - Sáng tạo.
                 </p>
                 <div className="pt-10">
                    <p className="text-indigo-200 text-lg md:text-xl font-medium italic max-w-3xl mx-auto border-t border-indigo-500/30 pt-8">
                      “GenAI không thay thế người thầy – mà khuếch đại trí tuệ, sáng tạo và sức ảnh hưởng của người thầy trong kỷ nguyên số.”
                    </p>
                 </div>
               </div>
            </div>



            {/* 2. TÍNH NĂNG NỔI BẬT (GRID CARD) */}
            <div className="space-y-8">
               <div className="text-center space-y-2">
                  <h3 className="text-3xl font-black text-slate-800 uppercase tracking-tight">Kho công cụ chuyên dụng</h3>
                  <p className="text-slate-500 font-medium text-lg">Đầy đủ mọi thứ bạn cần cho một tiết dạy hoàn hảo</p>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { id: 'spec', title: 'Thiết kế Đề kiểm tra', desc: 'Xây dựng Ma trận, Bảng đặc tả và Đề thi tự luận/trắc nghiệm chuẩn GDPT 2018.', icon: PenTool, color: 'text-rose-500', bg: 'bg-rose-50' },
                    { id: 'lessonPlan', title: 'Soạn KHBD (Giáo án)', desc: 'Tự động soạn Kế hoạch bài dạy chi tiết theo công văn 5512 và phát triển năng lực.', icon: BookMarked, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                    { id: 'presentation', title: 'Thiết kế bài trình chiếu', desc: 'Tự động soạn thảo và xuất tệp PowerPoint (.pptx) chuyên nghiệp từ tài liệu.', icon: Presentation, color: 'text-indigo-500', bg: 'bg-indigo-50' },
                    { id: 'quiz', title: 'Tạo câu hỏi trắc nghiệm', desc: 'Tự động biên soạn bộ câu hỏi trắc nghiệm từ tài liệu bài học (PDF, Word, Ảnh).', icon: HelpCircle, color: 'text-orange-500', bg: 'bg-orange-50' },
                    { id: 'tikz', title: 'Vẽ hình TikZ (LaTeX)', desc: 'Chuyển đổi hình ảnh Toán học sang mã code LaTeX TikZ siêu chuẩn xác.', icon: Code, color: 'text-blue-500', bg: 'bg-blue-50' },
                    { id: 'wordFix', title: 'Chuẩn hóa Word', desc: 'Rà soát lỗi chính tả, ngữ pháp và định dạng văn bản báo cáo chuyên nghiệp.', icon: Wrench, color: 'text-amber-500', bg: 'bg-amber-50' },
                    { id: 'videoScript', title: 'Kịch bản Video', desc: 'Sáng tạo kịch bản video bài giảng hấp dẫn từ nội dung SGK.', icon: Video, color: 'text-violet-500', bg: 'bg-violet-50' },
                    { id: 'tts', title: 'Giọng đọc AI', desc: 'Chuyển văn bản thành giọng đọc truyền cảm (Text-to-Speech) đa vùng miền.', icon: Mic, color: 'text-indigo-500', bg: 'bg-indigo-50' },
                    { id: 'convert', title: 'Convert File', desc: 'Chuyển đổi linh hoạt giữa các định dạng Word (.docx) và PDF (.pdf).', icon: FileType, color: 'text-cyan-500', bg: 'bg-cyan-50' },
                    { id: 'podcast', title: 'Tạo Podcast', desc: 'Kết hợp TTS nâng cao để tạo ra các bản tin audio tóm tắt bài học hấp dẫn.', icon: Mic, color: 'text-rose-500', bg: 'bg-rose-50' },
                    { id: 'summary', title: 'Tóm tắt tài liệu', desc: 'Đọc và tóm tắt sách giáo khoa, bài báo, website, video YouTube... cực nhanh.', icon: FileSearch, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                    { id: 'translate', title: 'Dịch thuật', desc: 'Dịch thuật tài liệu giáo dục đa ngôn ngữ, giữ nguyên thuật ngữ chuyên môn.', icon: Languages, color: 'text-blue-500', bg: 'bg-blue-50' },
                  ].map((tool) => (
                    <div key={tool.id} onClick={() => setActiveTab(tool.id as any)} className="group bg-white rounded-[32px] p-8 border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all cursor-pointer relative overflow-hidden">
                       <div className={`w-16 h-16 rounded-2xl ${tool.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                          <tool.icon size={32} className={tool.color} />
                       </div>
                       <h4 className="text-xl font-black text-slate-800 mb-3 group-hover:text-indigo-600 transition-colors">{tool.title}</h4>
                       <p className="text-slate-500 text-sm leading-relaxed font-medium">{tool.desc}</p>
                       <div className="absolute bottom-6 right-8 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-4 group-hover:translate-x-0">
                          <ArrowRight className="text-slate-300" />
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            {/* 3. USER GUIDE SECTION */}
            <div className="bg-white rounded-[40px] border border-slate-200 p-12 shadow-lg">
                <div className="flex flex-col md:flex-row gap-12 items-center">
                   <div className="flex-1 space-y-6">
                      <div className="inline-block bg-indigo-100 text-indigo-700 font-black text-xs px-3 py-1 rounded-lg uppercase tracking-wider">Hướng dẫn sử dụng</div>
                      <h3 className="text-3xl font-black text-slate-800">Quy trình làm việc thông minh</h3>
                      <p className="text-slate-600 text-lg leading-relaxed">EduMaster Studio được thiết kế tối giản để giáo viên tập trung vào chuyên môn. Chỉ với 3 bước đơn giản để có một sản phẩm ưng ý.</p>
                      
                      <div className="space-y-6 pt-4">
                         {[
                           { step: '01', title: 'Chọn công cụ & Nhập liệu', desc: 'Chọn tính năng trên thanh menu. Nhập yêu cầu hoặc tải lên tài liệu nguồn (PDF, Ảnh).' },
                           { step: '02', title: 'AI Phân tích & Xử lý', desc: 'Hệ thống sử dụng Gemini 1.5 Pro để phân tích sâu và tạo nội dung theo chuẩn sư phạm.' },
                           { step: '03', title: 'Nhận kết quả & Tinh chỉnh', desc: 'Xem trước, sao chép kết quả hoặc tải xuống các định dạng phù hợp.' }
                         ].map((s) => (
                           <div key={s.step} className="flex gap-6">
                              <span className="text-4xl font-black text-slate-200">{s.step}</span>
                              <div>
                                 <h4 className="text-lg font-bold text-slate-800">{s.title}</h4>
                                 <p className="text-slate-500 font-medium">{s.desc}</p>
                              </div>
                           </div>
                         ))}
                      </div>
                   </div>
                   
                   {/* Visual Illustration */}
                   <div className="flex-1 bg-slate-50 rounded-[32px] p-8 border border-slate-200 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                      <div className="grid grid-cols-2 gap-4 relative z-10">
                         <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center gap-2">
                            <Upload className="text-indigo-500" size={32}/>
                            <span className="font-bold text-slate-600 text-sm">Input Data</span>
                         </div>
                         <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center gap-2 mt-8">
                            <Zap className="text-yellow-500" size={32}/>
                            <span className="font-bold text-slate-600 text-sm">AI Process</span>
                         </div>
                         <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center gap-2">
                            <Cpu className="text-emerald-500" size={32}/>
                            <span className="font-bold text-slate-600 text-sm">Analyze</span>
                         </div>
                         <div className="bg-indigo-600 p-4 rounded-2xl shadow-lg shadow-indigo-200 flex flex-col items-center gap-2 mt-8 text-white">
                            <CheckCircle2 size={32}/>
                            <span className="font-bold text-sm">Result</span>
                         </div>
                      </div>
                   </div>
                </div>
            </div>

            {/* FOOTER */}
            <div className="text-center pt-10 border-t border-slate-200">
               <div className="flex justify-center items-center gap-2 text-slate-400 font-bold uppercase text-sm mb-2">
                  <Heart size={16} className="text-rose-400 fill-rose-400" /> 
                  <span>Phát triển với tâm huyết vì nền giáo dục Việt Nam</span>
               </div>
               <p className="text-slate-300 text-xs">© 2024 EduMaster Studio. All rights reserved.</p>
            </div>
          </div>
        )}

        {/* MODULE THIẾT KẾ ĐỀ KIỂM TRA - QUY TRÌNH 3 BƯỚC */}
        {activeTab === 'spec' && (
          <div className="animate-in fade-in">
            {/* Stepper Navigation */}
            <div className="max-w-4xl mx-auto mb-10">
              <div className="flex justify-between items-center relative">
                <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -z-10 rounded-full"></div>
                <div className={`absolute top-1/2 left-0 h-1 bg-indigo-600 -z-10 rounded-full transition-all duration-500`} style={{ width: specStep === 1 ? '0%' : specStep === 2 ? '50%' : '100%' }}></div>
                
                {[
                  { step: 1, label: 'Tài liệu nguồn', icon: FileUp },
                  { step: 2, label: 'Thiết lập', icon: Settings },
                  { step: 3, label: 'Kết quả', icon: CheckCircle2 }
                ].map((s) => (
                  <div key={s.step} className="flex flex-col items-center gap-2 bg-slate-50 px-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-4 transition-all ${specStep >= s.step ? 'bg-indigo-600 border-indigo-100 text-white shadow-lg shadow-indigo-200' : 'bg-white border-slate-200 text-slate-400'}`}>
                      {specStep > s.step ? <Check size={24} strokeWidth={4} /> : <s.icon size={20} />}
                    </div>
                    <span className={`text-xs font-black uppercase tracking-wider ${specStep >= s.step ? 'text-indigo-700' : 'text-slate-400'}`}>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* STEP 1: UPLOAD TÀI LIỆU */}
            {specStep === 1 && (
              <div className="max-w-6xl mx-auto space-y-8 animate-in slide-in-from-right-8 fade-in duration-300">
                <div className="bg-white p-10 rounded-[40px] border border-slate-200 shadow-xl relative text-center space-y-4">
                   <h2 className="text-3xl font-black text-slate-800">Bước 1: Chuẩn bị tài liệu</h2>
                   <p className="text-slate-500 font-medium max-w-2xl mx-auto text-lg">Vui lòng tải lên các tài liệu tham chiếu cần thiết (PDF). AI sẽ sử dụng nội dung này để trích xuất dữ liệu chính xác cho việc xây dựng ma trận, đặc tả và đề kiểm tra.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[{ key: 'gdpt2018', name: "CT GDPT 2018" }, { key: 'sgk', name: "Sách giáo khoa (SGK)" }, { key: 'ppct', name: "Phân phối chương trình (PL3)" }, { key: 'mauBdt', name: "Mẫu bảng đặc tả (BĐT)" }].map(item => (
                    <div key={item.key} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
                      <div className="flex items-center gap-4 mb-4">
                        <div className={`p-3 rounded-xl ${config.files[item.key as keyof AppConfig['files']] ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                          <FileText size={24} />
                        </div>
                        <h4 className="text-lg font-bold text-slate-700">{item.name}</h4>
                      </div>
                      
                      {config.files[item.key as keyof AppConfig['files']] ? (
                        <div className="flex justify-between items-center bg-emerald-50 border border-emerald-100 p-4 rounded-xl">
                          <span className="text-emerald-700 truncate w-40 font-bold text-sm">{config.files[item.key as keyof AppConfig['files']]?.name}</span>
                          <button onClick={() => removeFile(item.key, 'config')} className="text-emerald-500 hover:text-rose-500 transition-colors"><XCircle size={20}/></button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-xl py-8 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-all group">
                          <Upload size={24} className="text-slate-400 group-hover:text-indigo-500 transition-colors" /> 
                          <span className="text-sm font-bold text-slate-400 group-hover:text-indigo-600">Nhấn để tải file PDF</span>
                          <input type="file" accept=".pdf" className="hidden" onChange={e => handleFileUpload(item.key, e, 'config')} />
                        </label>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-6">
                  <button onClick={() => setSpecStep(2)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl font-black text-lg shadow-xl shadow-indigo-200 flex items-center gap-3 transition-all hover:scale-105">
                    TIẾP TỤC <ArrowRight size={20} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: CẤU HÌNH CHI TIẾT */}
            {specStep === 2 && (
              <div className="max-w-6xl mx-auto space-y-6 animate-in slide-in-from-right-8 fade-in duration-300">
                <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-black text-slate-800 uppercase tracking-wide flex items-center gap-3 mb-6">
                    <Settings size={24} className="text-slate-700" />
                    Thiết lập thông số đề kiểm tra
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <ConfigField label="Loại bài kiểm tra" type="select" value={config.testType} onChange={(v: any) => setConfig({ ...config, testType: v })} options={[{id: TestType.MID_TERM, label: 'GIỮA HỌC KỲ'}, {id: TestType.END_TERM, label: 'CUỐI HỌC KỲ'}]} icon={Calendar} />
                    <ConfigField label="Môn học" type="select" value={config.subject} onChange={(v: any) => setConfig({ ...config, subject: v })} options={SUBJECTS} icon={BookOpen} />
                    <ConfigField label="Khối lớp" type="select" value={config.grade} onChange={(v: any) => setConfig({ ...config, grade: v })} options={GRADES} icon={GraduationCap} />
                    
                    <ConfigField label="Hình thức đề" type="input" value={config.examFormat} onChange={(v: any) => setConfig({ ...config, examFormat: v })} samples={EXAM_FORMATS} placeholder="Nhập hình thức đề..." icon={Layout} />
                    <ConfigField label="Mức độ nhận thức" type="input" value={config.cognitiveLevel} onChange={(v: any) => setConfig({ ...config, cognitiveLevel: v })} samples={COGNITIVE_LEVELS} placeholder="Nhập mức độ nhận thức..." icon={Brain} />
                    
                    <ConfigField label="Tiết KTRA (theo PPCT)" type="input" value={config.testPeriod} onChange={(v: any) => setConfig({ ...config, testPeriod: v })} placeholder="Ví dụ: 17, 34" icon={ListOrdered} />
                    <ConfigField label="Thời gian làm bài" type="input" value={config.duration} onChange={(v: any) => setConfig({ ...config, duration: parseInt(v) || 45 })} placeholder="45" icon={Clock} />
                    <ConfigField label="Học kỳ" type="select" value={config.semester} onChange={(v: any) => setConfig({ ...config, semester: v })} options={[{id: 'I', label: 'Học kỳ I'}, {id: 'II', label: 'Học kỳ II'}]} icon={Layers} />
                  </div>
                </div>

                <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm">
                   <TopicForm topics={config.topics} setTopics={t => setConfig({ ...config, topics: t })} testType={config.testType} />
                </div>

                <div className="flex justify-between pt-6">
                  <button onClick={() => setSpecStep(1)} className="text-slate-500 font-bold hover:text-slate-800 flex items-center gap-2 px-6 py-3 rounded-xl hover:bg-slate-100 transition-all">
                    <ArrowLeft size={18} /> QUAY LẠI
                  </button>
                  <button onClick={handleGenerate} className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white px-8 py-4 rounded-2xl font-black text-lg shadow-xl shadow-indigo-200 flex items-center gap-3 transition-all hover:scale-105">
                    <Sparkles size={20} /> BẮT ĐẦU TẠO ĐỀ
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3 IS HANDLED IN "RESULT" TAB below */}
          </div>
        )}

        {/* CÁC TAB CHỨC NĂNG KHÁC */}
        {activeTab === 'lessonPlan' && (
          <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in">
             <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex flex-col md:flex-row gap-8">
               <div className="flex-1 space-y-6">
                 <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3"><BookMarked className="text-indigo-600"/> Soạn Kế hoạch bài dạy (KHBD)</h2>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ConfigField label="Môn học" type="select" value={lessonPlanConfig.subject} onChange={(v: any) => setLessonPlanConfig({ ...lessonPlanConfig, subject: v })} options={SUBJECTS} icon={BookOpen} />
                    <ConfigField label="Khối lớp" type="select" value={lessonPlanConfig.grade} onChange={(v: any) => setLessonPlanConfig({ ...lessonPlanConfig, grade: v })} options={GRADES} icon={GraduationCap} />
                    
                    <ConfigField label="Bộ sách giáo khoa" type="select" value={lessonPlanConfig.textbook} onChange={(v: any) => setLessonPlanConfig({ ...lessonPlanConfig, textbook: v })} options={TEXTBOOKS} icon={Book} />
                    <ConfigField label="Thời lượng thực hiện" type="input" value={lessonPlanConfig.duration} onChange={(v: any) => setLessonPlanConfig({ ...lessonPlanConfig, duration: v })} placeholder="Ví dụ: 1 tiết (45 phút)" icon={Clock} />
                 </div>

                 <ConfigField label="Tên bài học (Tiết)" type="input" value={lessonPlanConfig.lessonName} onChange={(v: any) => setLessonPlanConfig({ ...lessonPlanConfig, lessonName: v })} placeholder="Ví dụ: Tiết 89: Luyện tập" icon={ListOrdered} />
                 <ConfigField label="Phương pháp dạy học chủ đạo" type="textarea" value={lessonPlanConfig.methods} onChange={(v: any) => setLessonPlanConfig({ ...lessonPlanConfig, methods: v })} samples={PPDH_SAMPLES} icon={Wrench} />

                 <div className="grid grid-cols-2 gap-4 pt-2">
                    {[
                      {key: 'sgk', label: 'File SGK (PDF)'},
                      {key: 'ppct', label: 'PPCT (PL3) (PDF)'}, 
                      {key: 'gdpt2018', label: 'CT GDPT 2018 (PDF)'}, 
                      {key: 'mauKhbd', label: 'Mẫu KHBD (PDF)'}, 
                      {key: 'nlsCode', label: 'Mã Năng lực số (PDF)'}, 
                      {key: 'nlsDoc', label: 'Tài liệu NLS (PDF)'}
                    ].map(f => (
                       <div key={f.key} className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col gap-2">
                          <span className="text-xs font-black text-slate-400 uppercase">{f.label}</span>
                          {lessonPlanConfig.files[f.key as keyof LessonPlanConfig['files']] ? (
                             <div className="flex justify-between items-center text-sm font-bold text-emerald-600">
                                <span className="truncate">{lessonPlanConfig.files[f.key as keyof LessonPlanConfig['files']]?.name}</span>
                                <button onClick={() => removeFile(f.key, 'lessonPlan')}><XCircle size={16}/></button>
                             </div>
                          ) : (
                             <label className="cursor-pointer text-indigo-600 font-bold text-sm flex items-center gap-1 hover:underline">
                                <Upload size={14}/> Tải lên
                                <input type="file" accept=".pdf" className="hidden" onChange={e => handleFileUpload(f.key, e, 'lessonPlan')} />
                             </label>
                          )}
                       </div>
                    ))}
                 </div>

                 <button onClick={handleGenerateLessonPlan} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                    <Sparkles size={18}/> SOẠN GIÁO ÁN NGAY
                 </button>
               </div>
               
               {/* Result Column for Lesson Plan */}
               <div className="flex-1 bg-slate-50 rounded-2xl border border-slate-200 p-6 min-h-[500px]">
                 {isLoading ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4">
                      <Loader2 size={40} className="animate-spin text-indigo-500" />
                      <p className="font-medium animate-pulse">Đang biên soạn giáo án...</p>
                    </div>
                 ) : result && lessonPlanStep === 2 ? (
                    <div className="h-full flex flex-col">
                      <div className="flex justify-between items-center mb-4">
                         <h3 className="font-bold text-slate-700">Kết quả biên soạn</h3>
                         <button onClick={() => {navigator.clipboard.writeText(result); alert('Đã sao chép!');}} className="text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600">Sao chép</button>
                      </div>
                      <div className="flex-1 overflow-auto custom-scrollbar p-4 bg-white rounded-xl border border-slate-200 text-sm leading-relaxed whitespace-pre-wrap">
                        {result}
                      </div>
                    </div>
                 ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center p-8 border-2 border-dashed border-slate-200 rounded-xl">
                      <BookMarked size={48} className="mb-4 text-slate-300"/>
                      <p className="font-bold">Kết quả giáo án sẽ hiển thị tại đây</p>
                    </div>
                 )}
               </div>
             </div>
          </div>
        )}

        {activeTab === 'presentation' && (
           <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
              <div className="text-center space-y-4">
                 <div className="inline-flex p-4 bg-indigo-100 text-indigo-600 rounded-3xl shadow-inner mb-2">
                    <Presentation size={48} strokeWidth={2.5}/>
                 </div>
                 <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Thiết kế bài trình chiếu AI</h2>
                 <p className="text-slate-500 font-bold text-lg">Tự động soạn thảo và xuất tệp PowerPoint (.pptx) chuyên nghiệp</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                 {/* Cấu hình & Tải file */}
                 <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm space-y-6">
                       <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                          <Settings className="text-indigo-500"/> Cấu hình Slide
                       </h3>
                       
                       <div className="space-y-4">
                          <ConfigField 
                             label="Chủ đề hoặc Ý tưởng" 
                             type="textarea" 
                             placeholder="Nhập chủ đề bài học hoặc ý tưởng chính..."
                             value={presentationConfig.topic} 
                             onChange={(v: string) => setPresentationConfig(p => ({ ...p, topic: v }))} 
                             icon={Brain} 
                          />
                          <ConfigField 
                             label="Phong cách trình bày" 
                             type="select" 
                             options={[
                                { id: 'Chuyên nghiệp, hiện đại', label: 'Chuyên nghiệp, hiện đại' },
                                { id: 'Sáng tạo, sinh động', label: 'Sáng tạo, sinh động' },
                                { id: 'Tối giản, tinh tế', label: 'Tối giản, tinh tế' },
                                { id: 'Hàn lâm, sư phạm', label: 'Hàn lâm, sư phạm' }
                             ]}
                             value={presentationConfig.style} 
                             onChange={(v: string) => setPresentationConfig(p => ({ ...p, style: v }))} 
                             icon={Monitor} 
                          />
                       </div>

                       <div className="pt-4 border-t border-slate-100">
                          <label className="block text-sm font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                             <Upload size={16}/> Tài liệu tham khảo (Tối đa 10 file)
                          </label>
                          <div className="relative group mb-4">
                             <input type="file" multiple accept=".pdf,.docx,image/*" onChange={(e) => handleFileUpload('', e, 'presentation')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                             <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 group-hover:border-indigo-400 group-hover:bg-indigo-50 transition-all">
                                <FileUp size={24} className="text-slate-400 group-hover:text-indigo-500 transition-colors" />
                                <span className="text-xs font-bold text-slate-500 group-hover:text-indigo-600">PDF, Word, Ảnh (Max 50MB)</span>
                             </div>
                          </div>

                          <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                             {presentationConfig.files.map((file, idx) => (
                                <div key={idx} className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                                   <div className="flex items-center gap-3 overflow-hidden">
                                      <FileText size={16} className="text-indigo-500 flex-shrink-0" />
                                      <span className="text-xs font-bold text-slate-700 truncate">{file.name}</span>
                                   </div>
                                   <button onClick={() => removeFile(idx.toString(), 'presentation')} className="text-slate-400 hover:text-rose-500 transition-colors">
                                      <XCircle size={16} />
                                   </button>
                                </div>
                             ))}
                          </div>
                       </div>

                       <button 
                          onClick={handleGeneratePresentation} 
                          disabled={isLoading}
                          className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 text-white py-4 rounded-2xl font-black shadow-lg shadow-indigo-100 hover:shadow-indigo-200 hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:translate-y-0"
                       >
                          {isLoading ? <Loader2 className="animate-spin" size={20}/> : <Sparkles size={20}/>}
                          {isLoading ? "ĐANG THIẾT KẾ..." : "THIẾT KẾ SLIDE NGAY"}
                       </button>
                    </div>
                 </div>

                 {/* Kết quả */}
                 <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
                    <div className="bg-slate-50 px-8 py-4 border-b border-slate-200 flex justify-between items-center">
                       <h3 className="font-black text-slate-700 flex items-center gap-2 uppercase tracking-wider">
                          <Monitor size={18} className="text-indigo-500"/> Cấu trúc bài trình chiếu
                       </h3>
                       {presentationSlides.length > 0 && (
                          <div className="flex gap-2">
                             <button onClick={downloadPPTX} className="flex items-center gap-2 text-xs font-black bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
                                <Download size={14}/> TẢI VỀ POWERPOINT (.PPTX)
                             </button>
                          </div>
                       )}
                    </div>
                    <div className="flex-1 p-8 overflow-auto custom-scrollbar bg-slate-50/30">
                       {isLoading ? (
                          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-6">
                             <div className="relative">
                                <Loader2 size={64} className="animate-spin text-indigo-500" />
                                <Presentation size={32} className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-indigo-300" />
                             </div>
                             <div className="text-center space-y-2">
                                <p className="font-black text-xl text-slate-600 animate-pulse">AI ĐANG THIẾT KẾ BÀI TRÌNH CHIẾU...</p>
                                <p className="text-sm font-medium">Đang phân tích nội dung và xây dựng cấu trúc slide</p>
                             </div>
                          </div>
                       ) : presentationSlides.length > 0 ? (
                          <div className="space-y-6">
                             {presentationSlides.map((slide, idx) => (
                                <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                                   <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                      <span className="text-xs font-black text-indigo-500 uppercase tracking-widest">Slide {idx + 1}</span>
                                      <Monitor size={16} className="text-slate-300"/>
                                   </div>
                                   <h4 className="text-xl font-black text-slate-800">{slide.title}</h4>
                                   
                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div className="space-y-2">
                                         <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest flex items-center gap-1">
                                            <Image size={12}/> Slide Visual
                                         </span>
                                         <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs font-medium text-slate-600 italic">
                                            {slide.visual}
                                         </div>
                                      </div>
                                      <div className="space-y-2">
                                         <span className="text-[10px] font-black text-cyan-500 uppercase tracking-widest flex items-center gap-1">
                                            <User size={12}/> Hoạt động Học sinh
                                         </span>
                                         <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs font-medium text-slate-700">
                                            {slide.studentActivity}
                                         </div>
                                      </div>
                                   </div>

                                   <div className="space-y-2 pt-2">
                                      <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-1">
                                         <BookOpen size={12}/> Lời dẫn & Tổ chức (Teacher's Guide)
                                      </span>
                                      <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 text-sm font-medium text-slate-700 leading-relaxed">
                                         {slide.teacherGuide}
                                      </div>
                                   </div>
                                </div>
                             ))}
                          </div>
                       ) : (
                          <div className="h-full flex flex-col items-center justify-center text-slate-300 text-center p-12 border-4 border-dashed border-slate-50 rounded-[40px]">
                             <Presentation size={80} className="mb-6 opacity-20"/>
                             <h4 className="text-2xl font-black text-slate-400 mb-2 uppercase">Chưa có nội dung</h4>
                             <p className="font-bold max-w-xs mx-auto">Tải lên tài liệu hoặc nhập ý tưởng và nhấn "Thiết kế slide ngay" để bắt đầu</p>
                          </div>
                       )}
                    </div>
                 </div>
              </div>
           </div>
        )}

        {activeTab === 'quiz' && (
           <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
              <div className="text-center space-y-4">
                 <div className="inline-flex p-4 bg-orange-100 text-orange-600 rounded-3xl shadow-inner mb-2">
                    <HelpCircle size={48} strokeWidth={2.5}/>
                 </div>
                 <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Tạo câu hỏi trắc nghiệm AI</h2>
                 <p className="text-slate-500 font-bold text-lg">Biên soạn bộ câu hỏi trắc nghiệm chuyên nghiệp từ tài liệu bài học của bạn</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                 {/* Cấu hình & Tải file */}
                 <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm space-y-6">
                       <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                          <Settings className="text-orange-500"/> Cấu hình bộ câu hỏi
                       </h3>
                       
                       <div className="space-y-4">
                          <ConfigField 
                             label="Nhận biết" 
                             type="number" 
                             value={quizConfig.knowingCount} 
                             onChange={(v: number) => setQuizConfig(p => ({ ...p, knowingCount: v }))} 
                             icon={Zap} 
                          />
                          <ConfigField 
                             label="Thông hiểu" 
                             type="number" 
                             value={quizConfig.understandingCount} 
                             onChange={(v: number) => setQuizConfig(p => ({ ...p, understandingCount: v }))} 
                             icon={Search} 
                          />
                          <ConfigField 
                             label="Vận dụng" 
                             type="number" 
                             value={quizConfig.applyingCount} 
                             onChange={(v: number) => setQuizConfig(p => ({ ...p, applyingCount: v }))} 
                             icon={TrendingUp} 
                          />
                          <ConfigField 
                             label="Vận dụng cao" 
                             type="number" 
                             value={quizConfig.highApplyingCount} 
                             onChange={(v: number) => setQuizConfig(p => ({ ...p, highApplyingCount: v }))} 
                             icon={Award} 
                          />
                       </div>

                       <div className="pt-4 border-t border-slate-100">
                          <label className="block text-sm font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                             <Upload size={16}/> Tài liệu bài học (Tối đa 10 file)
                          </label>
                          <div className="relative group mb-4">
                             <input type="file" multiple accept=".pdf,.docx,image/*" onChange={(e) => handleFileUpload('', e, 'quiz')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                             <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 group-hover:border-orange-400 group-hover:bg-orange-50 transition-all">
                                <FileUp size={24} className="text-slate-400 group-hover:text-orange-500 transition-colors" />
                                <span className="text-xs font-bold text-slate-500 group-hover:text-orange-600">PDF, Word, Ảnh (Max 50MB)</span>
                             </div>
                          </div>

                          <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                             {quizConfig.files.map((file, idx) => (
                                <div key={idx} className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                                   <div className="flex items-center gap-3 overflow-hidden">
                                      <FileText size={16} className="text-orange-500 flex-shrink-0" />
                                      <span className="text-xs font-bold text-slate-700 truncate">{file.name}</span>
                                   </div>
                                   <button onClick={() => removeFile(idx.toString(), 'quiz')} className="text-slate-400 hover:text-rose-500 transition-colors">
                                      <XCircle size={16} />
                                   </button>
                                </div>
                             ))}
                          </div>
                       </div>

                       <button 
                          onClick={handleGenerateQuiz} 
                          disabled={isLoading}
                          className="w-full bg-gradient-to-r from-orange-600 to-orange-500 text-white py-4 rounded-2xl font-black shadow-lg shadow-orange-100 hover:shadow-orange-200 hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:translate-y-0"
                       >
                          {isLoading ? <Loader2 className="animate-spin" size={20}/> : <Sparkles size={20}/>}
                          {isLoading ? "ĐANG BIÊN SOẠN..." : "TẠO CÂU HỎI NGAY"}
                       </button>
                    </div>
                 </div>

                 {/* Kết quả */}
                 <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
                    <div className="bg-slate-50 px-8 py-4 border-b border-slate-200 flex justify-between items-center">
                       <h3 className="font-black text-slate-700 flex items-center gap-2 uppercase tracking-wider">
                          <FileText size={18} className="text-orange-500"/> Kết quả biên soạn
                       </h3>
                       {result && (
                          <div className="flex gap-2">
                             <button onClick={() => {navigator.clipboard.writeText(result); alert('Đã sao chép!');}} className="text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-orange-50 text-orange-600 transition-colors">Sao chép</button>
                             <button onClick={() => exportToPDF('quiz-result', 'Bo-Cau-Hoi-Trac-Nghiem')} className="text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-orange-50 text-orange-600 transition-colors">Xuất PDF</button>
                          </div>
                       )}
                    </div>
                    <div className="flex-1 p-8 overflow-auto custom-scrollbar bg-white" id="quiz-result">
                       {isLoading ? (
                          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-6">
                             <div className="relative">
                                <Loader2 size={64} className="animate-spin text-orange-500" />
                                <HelpCircle size={32} className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-orange-300" />
                             </div>
                             <div className="text-center space-y-2">
                                <p className="font-black text-xl text-slate-600 animate-pulse">AI ĐANG PHÂN TÍCH TÀI LIỆU...</p>
                                <p className="text-sm font-medium">Đang biên soạn bộ câu hỏi trắc nghiệm chuẩn sư phạm</p>
                             </div>
                          </div>
                       ) : result ? (
                          <div className="prose prose-slate max-w-none">
                             <div className="markdown-body whitespace-pre-wrap font-medium text-slate-700 leading-relaxed">
                                {result}
                             </div>
                          </div>
                       ) : (
                          <div className="h-full flex flex-col items-center justify-center text-slate-300 text-center p-12 border-4 border-dashed border-slate-50 rounded-[40px]">
                             <HelpCircle size={80} className="mb-6 opacity-20"/>
                             <h4 className="text-2xl font-black text-slate-400 mb-2 uppercase">Chưa có nội dung</h4>
                             <p className="font-bold max-w-xs mx-auto">Tải lên tài liệu và nhấn "Tạo câu hỏi ngay" để bắt đầu</p>
                          </div>
                       )}
                    </div>
                 </div>
              </div>
           </div>
        )}

        {activeTab === 'tikz' && (
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in">
             <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm space-y-6">
                <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3"><Code className="text-indigo-600"/> Chuyển đổi đề bài sang mã TikZ</h2>
                
                <div className="bg-slate-50 p-6 rounded-2xl border-2 border-dashed border-slate-200 hover:border-indigo-300 transition-colors text-center group">
                  <input type="file" multiple accept="image/*" onChange={(e) => handleFileUpload('', e, 'tikz')} className="hidden" id="tikz-upload" />
                  <label htmlFor="tikz-upload" className="cursor-pointer flex flex-col items-center justify-center gap-3">
                    <div className="bg-white p-4 rounded-full shadow-sm text-indigo-500 group-hover:scale-110 transition-transform"><Image size={32}/></div>
                    <span className="font-bold text-slate-600 group-hover:text-indigo-600">Tải lên hình ảnh của đề bài/yêu cầu cần vẽ hình (JPG, PNG)</span>
                    <span className="text-xs text-slate-400 font-medium">Hỗ trợ tối đa 10 ảnh</span>
                  </label>
                </div>

                {tikzConfig.files.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {tikzConfig.files.map((f, i) => (
                      <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group">
                        <img src={`data:${f.mimeType};base64,${f.data}`} className="w-full h-full object-cover" alt="preview" />
                        <button onClick={() => removeTikzFile(i)} className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 hover:bg-rose-500 transition-all"><XCircle size={14}/></button>
                      </div>
                    ))}
                  </div>
                )}

                <ConfigField label="Mô tả bổ sung (Yêu cầu đặc biệt)" type="textarea" value={tikzConfig.description} onChange={(v: any) => setTikzConfig({ ...tikzConfig, description: v })} placeholder="Ví dụ: Vẽ tam giác đều, đường tròn nội tiếp màu xanh nhạt..." icon={FileText} />
                
                <button onClick={handleGenerateTikz} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                    <Sparkles size={18}/> TẠO MÃ TIKZ
                 </button>
             </div>

             <div className="bg-slate-900 text-slate-300 p-6 rounded-[32px] font-mono text-sm overflow-hidden flex flex-col h-[600px]">
                <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-4">
                  <span className="font-bold text-emerald-400 flex items-center gap-2"><Code size={16}/> Output Code</span>
                  {result && <button onClick={() => {
                    let codeToCopy = result;
                    const codeBlockMatch = result.match(/```(?:latex|tex)?\s*([\s\S]*?)\s*```/i);
                    if (codeBlockMatch) {
                      codeToCopy = codeBlockMatch[1];
                    } else {
                      const start = result.indexOf('\\documentclass');
                      const end = result.lastIndexOf('\\end{document}');
                      if (start !== -1 && end !== -1) {
                        codeToCopy = result.substring(start, end + 14);
                      }
                    }
                    navigator.clipboard.writeText(codeToCopy); 
                    alert('Đã copy riêng mã TikZ!');
                  }} className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-white transition-colors">Copy Code</button>}
                </div>
                {isLoading ? (
                  <div className="flex-1 flex items-center justify-center flex-col gap-4">
                    <Loader2 className="animate-spin text-indigo-500" size={32}/>
                    <p className="animate-pulse">Đang phân tích hình ảnh và sinh mã...</p>
                  </div>
                ) : (
                  <textarea readOnly value={result} className="flex-1 bg-transparent border-none outline-none resize-none custom-scrollbar text-xs leading-relaxed" placeholder="// Mã LaTeX sẽ hiện thị ở đây..."></textarea>
                )}
             </div>
          </div>
        )}

        {/* CÁC TAB KHÁC TƯƠNG TỰ (VideoScript, TTS, ImageGen...) - Rút gọn để tập trung vào logic chính */}
        {activeTab === 'videoScript' && (
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in">
             <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm space-y-6">
                <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3"><Video className="text-indigo-600"/> Thông tin cho Kịch bản và Prompt video của phần mở đầu bài học</h2>
                {/* Upload Section Similar to TikZ */}
                <div className="bg-slate-50 p-6 rounded-2xl border-2 border-dashed border-slate-200 hover:border-indigo-300 transition-colors text-center group">
                  <input type="file" multiple accept="image/*,.pdf" onChange={(e) => handleFileUpload('', e, 'videoScript')} className="hidden" id="video-upload" />
                  <label htmlFor="video-upload" className="cursor-pointer flex flex-col items-center justify-center gap-3">
                    <div className="bg-white p-4 rounded-full shadow-sm text-indigo-500 group-hover:scale-110 transition-transform"><Image size={32}/></div>
                    <span className="font-bold text-slate-600 group-hover:text-indigo-600">Tải lên ảnh/PDF của toàn bộ bài học</span>
                  </label>
                </div>
                {/* File Previews */}
                {videoScriptConfig.files.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {videoScriptConfig.files.map((f, i) => (
                      <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group bg-slate-50 flex items-center justify-center">
                        {f.mimeType.includes('image') ? (
                            <img src={`data:${f.mimeType};base64,${f.data}`} className="w-full h-full object-cover" alt="preview" />
                        ) : (
                            <div className="flex flex-col items-center gap-1 p-2 text-center">
                                <FileText className="text-rose-500" size={32} />
                                <span className="text-[10px] font-bold text-slate-500 line-clamp-2 break-all">{f.name}</span>
                            </div>
                        )}
                        <button onClick={() => removeVideoScriptFile(i)} className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 hover:bg-rose-500 transition-all"><XCircle size={14}/></button>
                      </div>
                    ))}
                  </div>
                )}
                {/* Inputs */}
                <div className="grid grid-cols-2 gap-4">
                    <ConfigField label="Môn học" type="select" value={videoScriptConfig.subject} onChange={(v: any) => setVideoScriptConfig({ ...videoScriptConfig, subject: v })} options={SUBJECTS.map(s => ({id:s, label:s}))} icon={BookOpen} />
                    <ConfigField label="Lớp" type="select" value={videoScriptConfig.grade} onChange={(v: any) => setVideoScriptConfig({ ...videoScriptConfig, grade: v })} options={GRADES.map(g => ({id:g, label: `Lớp ${g}`}))} icon={GraduationCap} />
                </div>
                <ConfigField label="Tên bài học" type="input" value={videoScriptConfig.lessonName} onChange={(v: any) => setVideoScriptConfig({ ...videoScriptConfig, lessonName: v })} icon={BookOpen} />
                
                <ConfigField 
                    label="Nhân vật" 
                    type="textarea" 
                    value={videoScriptConfig.characters} 
                    onChange={(v: any) => setVideoScriptConfig({ ...videoScriptConfig, characters: v })} 
                    placeholder={`Cô Mai: Giáo viên trẻ, đeo kính gọng tròn, trang phục hiện đại, phong thái năng động (Phong cách Pixar).\nBi: Học sinh lớp 6, thông minh, hay tò mò.`} 
                    icon={User} 
                />

                <ConfigField label="Giọng đọc & Phong cách" type="select" value={videoScriptConfig.style} onChange={(v: any) => setVideoScriptConfig({ ...videoScriptConfig, style: v })} options={VIDEO_STYLE_SAMPLES.map(s => ({id:s, label:s}))} icon={Mic} />
                
                <button onClick={handleGenerateVideoScript} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                    <Sparkles size={18}/> TẠO KỊCH BẢN & PROMPT VIDEO
                </button>
             </div>
             
             {/* Result Output */}
             <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm h-[600px] flex flex-col">
                <h3 className="font-black text-slate-800 mb-4">Kết quả Kịch bản & Prompt Video</h3>
                {isLoading ? <div className="m-auto"><Loader2 className="animate-spin text-indigo-600" size={40}/></div> : (
                  <>
                    <textarea readOnly value={result} className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-4 resize-none outline-none custom-scrollbar" placeholder="Kịch bản sẽ xuất hiện tại đây..."></textarea>
                    <p className="text-xs text-slate-400 mt-3 italic border-t border-slate-100 pt-2">
                        * Hướng dẫn: Hãy sao chép thủ công từng phân cảnh (Scene) trong Prompt tiếng Anh để tạo video. Mỗi phân cảnh là 1 video ngắn 8 giây. Nội dung sao chép bắt đầu từ mô tả phong cách (ví dụ: '3D Pixar style...') và kết thúc bởi 'duration 8s'.
                    </p>
                  </>
                )}
             </div>
          </div>
        )}

        {activeTab === 'tts' && (
           <div className="max-w-4xl mx-auto bg-white p-10 rounded-[32px] border border-slate-200 shadow-sm space-y-8 animate-in fade-in">
              <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3"><Mic className="text-indigo-600"/> Text-to-Speech (Giọng đọc AI)</h2>
              <ConfigField label="Văn bản cần đọc" type="textarea" value={ttsConfig.text} onChange={(v: any) => setTtsConfig({ ...ttsConfig, text: v })} placeholder="Nhập nội dung văn bản..." icon={FileText} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <ConfigField label="Giọng đọc" type="select" value={ttsConfig.voice} onChange={(v: any) => setTtsConfig({ ...ttsConfig, voice: v })} options={TTS_VOICES} icon={User} />
                 <ConfigField label="Cảm xúc" type="select" value={ttsConfig.style} onChange={(v: any) => setTtsConfig({ ...ttsConfig, style: v })} options={TTS_STYLES.map(s => ({id:s, label:s}))} icon={Smile} />
                 <ConfigField label="Tốc độ" type="select" value={ttsConfig.speed} onChange={(v: any) => setTtsConfig({ ...ttsConfig, speed: v })} options={TTS_SPEEDS.map(s => ({id:s, label:s}))} icon={Clock} />
              </div>
              <button onClick={handleGenerateTTS} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                 <Sparkles size={18}/> CHUYỂN ĐỔI GIỌNG NÓI
              </button>
              {result && result.startsWith('data:audio') && (
                 <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 mt-6 flex flex-col items-center gap-4">
                    <audio controls src={result} className="w-full" />
                    <a href={result} download="audio.wav" className="text-indigo-600 font-bold hover:underline flex items-center gap-2"><Download size={16}/> Tải xuống file Audio</a>
                 </div>
              )}
           </div>
        )}

        {activeTab === 'convert' && (
           <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in">
              <div className="bg-white p-10 rounded-[32px] border border-slate-200 shadow-sm space-y-8">
                 <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3"><FileType className="text-indigo-600"/> Chuyển đổi định dạng File</h2>
                 
                 <div className="bg-slate-50 p-8 rounded-2xl border-2 border-dashed border-slate-200 hover:border-indigo-300 transition-colors text-center group">
                    <input type="file" accept=".pdf,.docx" onChange={(e) => handleFileUpload('', e, 'convert')} className="hidden" id="convert-upload" />
                    <label htmlFor="convert-upload" className="cursor-pointer flex flex-col items-center justify-center gap-4">
                      <div className="bg-white p-5 rounded-full shadow-sm text-indigo-500 group-hover:scale-110 transition-transform"><FileUp size={40}/></div>
                      <div>
                        <span className="block font-black text-slate-700 text-lg group-hover:text-indigo-600">
                          {convertConfig.file ? convertConfig.file.name : "Tải lên file Word (.docx) hoặc PDF (.pdf)"}
                        </span>
                        <span className="text-slate-400 font-bold text-sm">Hỗ trợ chuyển đổi qua lại giữa Word và PDF</span>
                      </div>
                    </label>
                 </div>

                 {convertConfig.file && (
                    <div className="space-y-6 animate-in slide-in-from-top-4">
                       <div className="flex items-center justify-center gap-4 bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                          <span className="font-black text-indigo-900">Định dạng đích:</span>
                          <div className="flex gap-2">
                             <button 
                                onClick={() => { setConvertConfig(p => ({ ...p, targetFormat: 'pdf' })); setConvertedFile(null); }}
                                className={`px-6 py-2 rounded-xl font-bold transition-all ${convertConfig.targetFormat === 'pdf' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'}`}
                             >
                                PDF (.pdf)
                             </button>
                             <button 
                                onClick={() => { setConvertConfig(p => ({ ...p, targetFormat: 'docx' })); setConvertedFile(null); }}
                                className={`px-6 py-2 rounded-xl font-bold transition-all ${convertConfig.targetFormat === 'docx' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'}`}
                             >
                                Word (.docx)
                             </button>
                          </div>
                       </div>

                       <button 
                          onClick={handleConvertFile} 
                          disabled={isLoading}
                          className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                       >
                          {isLoading ? <Loader2 className="animate-spin" size={24}/> : <RefreshCw size={24}/>}
                          {isLoading ? "ĐANG CHUYỂN ĐỔI..." : "BẮT ĐẦU CHUYỂN ĐỔI"}
                       </button>

                       {convertedFile && (
                          <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl flex flex-col items-center gap-4 animate-in zoom-in-95">
                             <div className="flex items-center gap-3 text-emerald-700">
                                <CheckCircle2 size={32} />
                                <div className="flex flex-col">
                                   <span className="font-black text-lg">Chuyển đổi hoàn tất!</span>
                                   <span className="text-sm font-bold opacity-70">{convertedFile.name}</span>
                                </div>
                             </div>
                             <a 
                                href={convertedFile.data} 
                                download={convertedFile.name}
                                className="w-full bg-emerald-600 text-white py-4 rounded-xl font-black shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"
                             >
                                <Download size={20}/> TẢI FILE VỀ MÁY
                             </a>
                          </div>
                       )}
                    </div>
                 )}

                 <div className="bg-amber-50 border border-amber-100 p-6 rounded-2xl space-y-3">
                    <h4 className="font-black text-amber-800 flex items-center gap-2 text-sm uppercase tracking-wider"><Info size={16}/> Lưu ý quan trọng:</h4>
                    <ul className="text-sm text-amber-700 font-bold space-y-2 list-disc pl-5">
                       <li>Chuyển đổi Word sang PDF: Giữ nguyên định dạng văn bản, hình ảnh.</li>
                       <li>Chuyển đổi PDF sang Word: Tập trung vào việc trích xuất nội dung văn bản đầy đủ các trang.</li>
                       <li>Hệ thống xử lý trực tiếp trên trình duyệt, đảm bảo an toàn và bảo mật dữ liệu của bạn.</li>
                    </ul>
                 </div>
              </div>
           </div>
        )}
        
        {activeTab === 'podcast' && (
           <div className="max-w-4xl mx-auto space-y-10 animate-in slide-in-from-bottom-10 duration-700">
              <div className="text-center space-y-4">
                 <div className="inline-flex p-4 bg-rose-100 text-rose-600 rounded-3xl shadow-inner mb-2">
                    <Mic size={48} strokeWidth={2.5}/>
                 </div>
                 <h2 className="text-4xl font-black text-slate-900 tracking-tight">TẠO PODCAST BÀI HỌC</h2>
                 <p className="text-slate-500 font-bold text-lg">Biến nội dung bài học thành bản tin audio hấp dẫn cho học sinh</p>
              </div>

              <div className="bg-white rounded-[40px] p-10 shadow-2xl shadow-slate-200/50 border border-slate-100 space-y-8">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <ConfigField label="Môn học" value={podcastConfig.subject} onChange={(v: string) => setPodcastConfig(p => ({ ...p, subject: v }))} type="select" options={SUBJECTS.map(s => ({id:s, label:s}))} icon={Book} />
                    <ConfigField label="Khối lớp" value={podcastConfig.grade} onChange={(v: string) => setPodcastConfig(p => ({ ...p, grade: v }))} type="select" options={GRADES.map(g => ({id:g, label: `Lớp ${g}`}))} icon={GraduationCap} />
                 </div>

                 <ConfigField label="Tên bài học" value={podcastConfig.lessonName} onChange={(v: string) => setPodcastConfig(p => ({ ...p, lessonName: v }))} type="input" placeholder="Ví dụ: Bài 1. Lịch sử và truyền thống..." icon={FileText} />

                 <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <ConfigField label="Giọng đọc" value={podcastConfig.voice} onChange={(v: string) => setPodcastConfig(p => ({ ...p, voice: v }))} type="select" options={TTS_VOICES} icon={User} />
                    <ConfigField label="Phong cách" value={podcastConfig.style} onChange={(v: string) => setPodcastConfig(p => ({ ...p, style: v }))} type="select" options={TTS_STYLES.map(s => ({id:s, label:s}))} icon={Smile} />
                    <ConfigField label="Tốc độ" value={podcastConfig.speed} onChange={(v: string) => setPodcastConfig(p => ({ ...p, speed: v }))} type="select" options={TTS_SPEEDS.map(s => ({id:s, label:s}))} icon={Clock} />
                 </div>

                 <div className="space-y-4">
                    <label className="block text-base font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                       <Upload size={18}/> Tài liệu tham khảo (Tối đa 5 file)
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="relative group">
                          <input type="file" multiple onChange={(e) => handleFileUpload('', e, 'podcast')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-8 flex flex-col items-center justify-center gap-3 group-hover:border-rose-400 group-hover:bg-rose-50 transition-all">
                             <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-slate-400 group-hover:text-rose-500 transition-colors">
                                <FileUp size={24} />
                             </div>
                             <span className="text-slate-500 font-bold group-hover:text-rose-600">Kéo thả hoặc chọn file</span>
                          </div>
                       </div>
                       <div className="space-y-2 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                          {podcastConfig.files.map((file, idx) => (
                             <div key={idx} className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                                <div className="flex items-center gap-3 overflow-hidden">
                                   <FileText size={18} className="text-rose-500 flex-shrink-0" />
                                   <span className="text-sm font-bold text-slate-700 truncate">{file.name}</span>
                                </div>
                                <button onClick={() => removeFile(idx.toString(), 'podcast')} className="text-slate-400 hover:text-rose-500 transition-colors">
                                   <XCircle size={18} />
                                </button>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>

                 <button 
                    onClick={handleGeneratePodcast} 
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-rose-600 to-rose-500 text-white py-6 rounded-[24px] font-black text-xl shadow-xl shadow-rose-100 hover:shadow-rose-200 hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center gap-4 disabled:opacity-50 disabled:translate-y-0"
                 >
                    {isLoading ? <Loader2 className="animate-spin" size={28}/> : <Mic size={28}/>}
                    {isLoading ? "ĐANG TẠO PODCAST..." : "BẮT ĐẦU TẠO PODCAST"}
                 </button>
              </div>
           </div>
        )}

        {activeTab === 'summary' && (
           <div className="max-w-4xl mx-auto space-y-10 animate-in slide-in-from-bottom-10 duration-700">
              <div className="text-center space-y-4">
                 <div className="inline-flex p-4 bg-emerald-100 text-emerald-600 rounded-3xl shadow-inner mb-2">
                    <FileSearch size={48} strokeWidth={2.5}/>
                 </div>
                 <h2 className="text-4xl font-black text-slate-900 tracking-tight">TÓM TẮT TÀI LIỆU AI</h2>
                 <p className="text-slate-500 font-bold text-lg">Đọc và tóm tắt mọi loại tài liệu, website, video YouTube chỉ trong vài giây</p>
              </div>

              <div className="bg-white rounded-[40px] p-10 shadow-2xl shadow-slate-200/50 border border-slate-100 space-y-8">
                 <div className="space-y-4">
                    <label className="block text-base font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                       <Upload size={18}/> Tải lên tài liệu (Sách, báo, giáo án...)
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="relative group">
                          <input type="file" multiple onChange={(e) => handleFileUpload('', e, 'summary')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-8 flex flex-col items-center justify-center gap-3 group-hover:border-emerald-400 group-hover:bg-emerald-50 transition-all">
                             <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-slate-400 group-hover:text-emerald-500 transition-colors">
                                <FileUp size={24} />
                             </div>
                             <span className="text-slate-500 font-bold group-hover:text-emerald-600">Kéo thả hoặc chọn file</span>
                          </div>
                       </div>
                       <div className="space-y-2 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                          {summaryConfig.files.length > 0 ? summaryConfig.files.map((file, idx) => (
                             <div key={idx} className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                                <div className="flex items-center gap-3 overflow-hidden">
                                   <FileText size={18} className="text-emerald-500 flex-shrink-0" />
                                   <span className="text-sm font-bold text-slate-700 truncate">{file.name}</span>
                                </div>
                                <button onClick={() => removeFile(idx.toString(), 'summary')} className="text-slate-400 hover:text-rose-500 transition-colors">
                                   <XCircle size={18} />
                                </button>
                             </div>
                          )) : (
                             <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-100 rounded-3xl text-slate-300 font-bold text-sm">
                                Chưa có file nào được tải lên
                             </div>
                          )}
                       </div>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <label className="block text-base font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                       <Link size={18}/> Hoặc nhập URL (Website, YouTube...)
                    </label>
                    <div className="relative">
                       <input 
                          type="text" 
                          value={summaryConfig.url} 
                          onChange={(e) => setSummaryConfig(p => ({ ...p, url: e.target.value }))}
                          placeholder="Dán link website hoặc video YouTube tại đây..."
                          className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 outline-none focus:border-emerald-400 focus:bg-white transition-all font-bold text-slate-700"
                       />
                       <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                          <ExternalLink size={20} />
                       </div>
                    </div>
                 </div>

                 <ConfigField 
                    label="Hình thức tóm tắt" 
                    value={summaryConfig.summaryType} 
                    onChange={(v: string) => setSummaryConfig(p => ({ ...p, summaryType: v as any }))} 
                    type="select" 
                    options={['Súc tích', 'Chi tiết', 'Dạng sơ đồ', 'Dạng câu hỏi ôn tập'].map(o => ({id: o, label: o}))} 
                    icon={Layout} 
                 />

                 <button 
                    onClick={handleGenerateSummary} 
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white py-6 rounded-[24px] font-black text-xl shadow-xl shadow-emerald-100 hover:shadow-emerald-200 hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center gap-4 disabled:opacity-50 disabled:translate-y-0"
                 >
                    {isLoading ? <Loader2 className="animate-spin" size={28}/> : <Sparkles size={28}/>}
                    {isLoading ? "ĐANG PHÂN TÍCH & TÓM TẮT..." : "BẮT ĐẦU TÓM TẮT"}
                 </button>
              </div>
           </div>
        )}

        {activeTab === 'translate' && (
           <div className="max-w-4xl mx-auto space-y-10 animate-in slide-in-from-bottom-10 duration-700">
              <div className="text-center space-y-4">
                 <div className="inline-flex p-4 bg-blue-100 text-blue-600 rounded-3xl shadow-inner mb-2">
                    <Languages size={48} strokeWidth={2.5}/>
                 </div>
                 <h2 className="text-4xl font-black text-slate-900 tracking-tight">DỊCH THUẬT CHUYÊN NGHIỆP</h2>
                 <p className="text-slate-500 font-bold text-lg">Dịch thuật tài liệu giáo dục đa ngôn ngữ, bảo toàn thuật ngữ sư phạm</p>
              </div>

              <div className="bg-white rounded-[40px] p-10 shadow-2xl shadow-slate-200/50 border border-slate-100 space-y-8">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ConfigField 
                       label="Ngôn ngữ nguồn" 
                       value={translateConfig.sourceLang} 
                       onChange={(v: string) => setTranslateConfig(p => ({ ...p, sourceLang: v }))} 
                       type="select" 
                       options={['Tự động phát hiện', 'Tiếng Việt', 'Tiếng Anh', 'Tiếng Pháp', 'Tiếng Đức', 'Tiếng Nhật', 'Tiếng Hàn', 'Tiếng Trung'].map(o => ({id: o, label: o}))} 
                       icon={Languages} 
                    />
                    <ConfigField 
                       label="Ngôn ngữ đích" 
                       value={translateConfig.targetLang} 
                       onChange={(v: string) => setTranslateConfig(p => ({ ...p, targetLang: v }))} 
                       type="select" 
                       options={['Tiếng Việt', 'Tiếng Anh', 'Tiếng Pháp', 'Tiếng Đức', 'Tiếng Nhật', 'Tiếng Hàn', 'Tiếng Trung'].map(o => ({id: o, label: o}))} 
                       icon={ArrowRight} 
                    />
                 </div>

                 <div className="space-y-4">
                    <label className="block text-base font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                       <Clipboard size={18}/> Văn bản cần dịch
                    </label>
                    <textarea 
                       value={translateConfig.text} 
                       onChange={(e) => setTranslateConfig(p => ({ ...p, text: e.target.value }))}
                       placeholder="Nhập hoặc dán văn bản giáo dục cần dịch tại đây..."
                       className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 outline-none focus:border-blue-400 focus:bg-white transition-all font-bold text-slate-700 min-h-[200px] resize-none"
                    />
                 </div>

                 <div className="space-y-4">
                    <label className="block text-base font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                       <Upload size={18}/> Hoặc tải lên tệp tài liệu
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="relative group">
                          <input type="file" multiple onChange={(e) => handleFileUpload('', e, 'translate')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-8 flex flex-col items-center justify-center gap-3 group-hover:border-blue-400 group-hover:bg-blue-50 transition-all">
                             <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-slate-400 group-hover:text-blue-500 transition-colors">
                                <FileUp size={24} />
                             </div>
                             <span className="text-slate-500 font-bold group-hover:text-blue-600">Kéo thả hoặc chọn file</span>
                          </div>
                       </div>
                       <div className="space-y-2 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                          {translateConfig.files.length > 0 ? translateConfig.files.map((file, idx) => (
                             <div key={idx} className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                                <div className="flex items-center gap-3 overflow-hidden">
                                   <FileText size={18} className="text-blue-500 flex-shrink-0" />
                                   <span className="text-sm font-bold text-slate-700 truncate">{file.name}</span>
                                </div>
                                <button onClick={() => removeFile(idx.toString(), 'translate')} className="text-slate-400 hover:text-rose-500 transition-colors">
                                   <XCircle size={18} />
                                </button>
                             </div>
                          )) : (
                             <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-100 rounded-3xl text-slate-300 font-bold text-sm">
                                Chưa có file nào được tải lên
                             </div>
                          )}
                       </div>
                    </div>
                 </div>

                 <button 
                    onClick={handleGenerateTranslate} 
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white py-6 rounded-[24px] font-black text-xl shadow-xl shadow-blue-100 hover:shadow-blue-200 hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center gap-4 disabled:opacity-50 disabled:translate-y-0"
                 >
                    {isLoading ? <Loader2 className="animate-spin" size={28}/> : <Sparkles size={28}/>}
                    {isLoading ? "ĐANG DỊCH THUẬT..." : "BẮT ĐẦU DỊCH"}
                 </button>
              </div>
           </div>
        )}

        {activeTab === 'wordFix' && (
           <div className="max-w-[1200px] mx-auto space-y-12 animate-in fade-in">
              {/* Instructions Header */}
              <div className="text-center space-y-4">
                  <div className="inline-flex items-center justify-center p-4 bg-indigo-100 rounded-full mb-2">
                    <Wrench className="text-indigo-600" size={32} />
                  </div>
                  <h2 className="text-3xl font-black text-slate-800 uppercase tracking-wide">HƯỚNG DẪN SỬA LỖI & CHUẨN HÓA TRONG WORD</h2>
                  <p className="text-slate-500 font-medium max-w-2xl mx-auto text-lg">Để kết quả từ AI hiển thị đẹp nhất trong báo cáo, bạn hãy thực hiện các thao tác chuẩn hóa nhanh dưới đây trong Microsoft Word.</p>
              </div>

              {/* Instructions Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Card 1 */}
                  <div className="bg-white rounded-[32px] p-8 border border-slate-200 shadow-sm flex flex-col gap-6 relative overflow-hidden group hover:shadow-lg transition-all">
                      <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">
                             <Table size={24} />
                          </div>
                          <h3 className="text-lg font-black text-slate-800 uppercase">1. CHUYỂN TEXT THÀNH BẢNG</h3>
                      </div>
                      <p className="text-slate-600 text-sm leading-relaxed">Khi copy bảng từ AI vào Word, nếu bị vỡ format thành các dòng text ngăn cách bởi dấu gạch đứng ( | ), hãy làm như sau:</p>
                      <div className="bg-slate-50 rounded-2xl p-4 space-y-3 text-sm">
                          <div className="flex gap-3">
                              <span className="font-black text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-200 text-xs h-fit">B1</span>
                              <span className="text-slate-700 font-medium">Bôi đen toàn bộ vùng văn bản cần tạo bảng.</span>
                          </div>
                          <div className="flex gap-3">
                              <span className="font-black text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-200 text-xs h-fit">B2</span>
                              <span className="text-slate-700 font-medium">Vào tab <span className="font-bold">Insert (Chèn)</span> → chọn <span className="font-bold">Table (Bảng)</span>.</span>
                          </div>
                          <div className="flex gap-3">
                              <span className="font-black text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-200 text-xs h-fit">B3</span>
                              <span className="text-slate-700 font-medium">Chọn <span className="font-bold">Convert Text to Table...</span></span>
                          </div>
                          <div className="flex gap-3">
                              <span className="font-black text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-200 text-xs h-fit">B4</span>
                              <span className="text-slate-700 font-medium">Tại mục "Separate text at", chọn <span className="font-bold">Other</span> và điền dấu gạch đứng | vào ô bên cạnh. Nhấn OK.</span>
                          </div>
                      </div>
                  </div>

                  {/* Card 2 */}
                  <div className="bg-white rounded-[32px] p-8 border border-slate-200 shadow-sm flex flex-col gap-6 relative overflow-hidden group hover:shadow-lg transition-all">
                      <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-600">
                             <Eraser size={24} />
                          </div>
                          <h3 className="text-lg font-black text-slate-800 uppercase">2. XÓA KÝ TỰ THỪA</h3>
                      </div>
                      <p className="text-slate-600 text-sm leading-relaxed">Loại bỏ các ký tự Markdown như **, &lt;br&gt;, dấu * đầu dòng.</p>
                      <div className="bg-slate-50 rounded-2xl p-4 space-y-4">
                          <div className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
                             <Keyboard size={12}/> Phím tắt: CTRL + H
                          </div>
                          <div className="space-y-2">
                              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
                                  <span className="w-20">Find what</span> <ArrowRight size={12}/> <span className="w-20">Replace with</span>
                              </div>
                              <div className="flex items-center gap-2">
                                  <div className="bg-white border border-slate-200 px-2 py-1.5 rounded text-sm font-mono text-rose-500 w-24">&lt;br&gt;</div>
                                  <ArrowRight size={14} className="text-slate-300"/>
                                  <div className="bg-white border border-slate-200 px-2 py-1.5 rounded text-sm font-mono text-slate-300 italic w-24">(để trống)</div>
                              </div>
                              <div className="flex items-center gap-2">
                                  <div className="bg-white border border-slate-200 px-2 py-1.5 rounded text-sm font-mono text-rose-500 w-24">*</div>
                                  <ArrowRight size={14} className="text-slate-300"/>
                                  <div className="bg-white border border-slate-200 px-2 py-1.5 rounded text-sm font-mono text-slate-300 italic w-24">(để trống)</div>
                              </div>
                          </div>
                      </div>
                      <p className="text-xs text-slate-400 italic">* Nhấn <span className="font-bold">Replace All</span> để áp dụng cho toàn bộ văn bản.</p>
                  </div>

                  {/* Card 3 */}
                  <div className="bg-white rounded-[32px] p-8 border border-slate-200 shadow-sm flex flex-col gap-6 relative overflow-hidden group hover:shadow-lg transition-all">
                      <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
                             <Sigma size={24} />
                          </div>
                          <h3 className="text-lg font-black text-slate-800 uppercase">3. CHUYỂN CÔNG THỨC TOÁN</h3>
                      </div>
                      <p className="text-slate-600 text-sm leading-relaxed">Chuyển đổi công thức dạng $x^2$ sang MathType chuẩn:</p>
                      
                      <div className="bg-emerald-50 rounded-2xl p-4 space-y-3 border border-emerald-100">
                          <div className="flex justify-between items-center text-xs font-black uppercase tracking-wider">
                              <span className="flex items-center gap-1 text-slate-500"><Keyboard size={12}/> CTRL + H</span>
                              <span className="text-emerald-600">DÙNG WILDCARDS</span>
                          </div>
                          
                          <div className="space-y-1">
                             <div className="text-[10px] font-bold text-slate-400 uppercase">FIND WHAT:</div>
                             <div className="bg-white border border-emerald-200 px-3 py-2 rounded-lg text-sm font-mono text-emerald-700 font-bold">\$(*)\$</div>
                          </div>
                          <div className="space-y-1">
                             <div className="text-[10px] font-bold text-slate-400 uppercase">REPLACE WITH:</div>
                             <div className="bg-white border border-emerald-200 px-3 py-2 rounded-lg text-sm font-mono text-indigo-600 font-bold">{"${\\1}$"}</div>
                          </div>
                          <div className="flex items-center gap-2">
                              <div className="w-4 h-4 bg-emerald-500 rounded flex items-center justify-center"><Check size={10} className="text-white"/></div>
                              <span className="text-xs font-bold text-slate-700">Tích chọn Use wildcards</span>
                          </div>
                      </div>

                      <div className="flex gap-2 items-start">
                          <MousePointer2 size={16} className="text-slate-400 mt-1 shrink-0"/>
                          <p className="text-xs text-slate-600"><span className="font-bold">Bước cuối:</span> Bôi đen công thức → vào Tab <span className="font-bold">MathType</span> → chọn nút <span className="font-bold">Toggle TeX</span>.</p>
                      </div>
                  </div>
              </div>

              {/* Tool Interface */}
              <div className="bg-white p-10 rounded-[32px] border border-slate-200 shadow-sm space-y-8">
                  <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3 border-b border-slate-100 pb-4">
                     <Wrench className="text-indigo-600"/> 
                     TRỢ LÝ AI: RÀ SOÁT & SỬA LỖI VĂN BẢN
                  </h2>
                  
                  <div className="bg-slate-50 p-6 rounded-2xl border-2 border-dashed border-slate-200 hover:border-indigo-300 transition-colors text-center group">
                      <input type="file" onChange={(e) => handleFileUpload('', e, 'wordFix')} className="hidden" id="wordfix-upload" />
                      <label htmlFor="wordfix-upload" className="cursor-pointer flex flex-col items-center justify-center gap-3">
                        <div className="bg-white p-4 rounded-full shadow-sm text-indigo-500 group-hover:scale-110 transition-transform"><FileText size={32}/></div>
                        <span className="font-bold text-slate-600 group-hover:text-indigo-600">Tải lên tài liệu cần soát lỗi (Ảnh chụp/PDF)</span>
                      </label>
                  </div>
                  
                  {wordFixConfig.files.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {wordFixConfig.files.map((f, i) => (
                          <div key={i} className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-lg border border-emerald-100 text-sm font-bold">
                            <span>{f.name}</span>
                            <button onClick={() => removeFile(i.toString(), 'wordFix')} className="text-emerald-500 hover:text-rose-500"><XCircle size={14}/></button>
                          </div>
                        ))}
                      </div>
                  )}

                  <ConfigField label="Văn bản cần xử lý (Hoặc nội dung OCR từ file)" type="textarea" value={wordFixConfig.text} onChange={(v: any) => setWordFixConfig({ ...wordFixConfig, text: v })} placeholder="Dán văn bản cần kiểm tra lỗi chính tả, ngữ pháp tại đây..." icon={FileText} />
                  
                  <ConfigField label="Yêu cầu xử lý" type="select" value={wordFixConfig.style} onChange={(v: any) => setWordFixConfig({ ...wordFixConfig, style: v })} options={[{id: 'Sửa lỗi chính tả & Ngữ pháp', label: 'Sửa lỗi chính tả & Ngữ pháp'}, {id: 'Văn phong Học thuật/Sư phạm', label: 'Văn phong Học thuật/Sư phạm'}, {id: 'Viết lại cho hay hơn', label: 'Viết lại cho hay hơn'}, {id: 'Tóm tắt nội dung', label: 'Tóm tắt nội dung'}]} icon={Wrench} />

                  <button onClick={handleGenerateWordFix} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                    <Sparkles size={18}/> BẮT ĐẦU RÀ SOÁT
                  </button>
              </div>
           </div>
        )}

        {/* MÀN HÌNH KẾT QUẢ CHUNG (Cho module Spec & WordFix) */}
        {(activeTab === 'result' || (activeTab === 'spec' && specStep === 3)) && (
          <div className="max-w-5xl mx-auto animate-in slide-in-from-bottom-8 fade-in duration-500 space-y-6">
            
            {/* Controls for Spec Tab */}
            {activeTab === 'spec' && specStep === 3 && (
                <div className="flex justify-between items-center">
                    <button onClick={() => setSpecStep(2)} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold transition-colors bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200">
                        <ArrowLeft size={20}/> Quay lại chỉnh sửa
                    </button>
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full font-bold text-sm">
                            Đề số {examVariant}
                        </div>
                        <button onClick={handleGenerateMore} disabled={isLoading} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-xl font-bold shadow-lg shadow-emerald-200 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                            {isLoading ? <Loader2 className="animate-spin" size={20}/> : <Sparkles size={20}/>}
                            Tạo thêm đề KTĐG
                        </button>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-[40px] shadow-2xl overflow-hidden border border-slate-200">
              <div className="bg-slate-900 px-8 py-6 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${isLoading ? 'bg-indigo-500/20 text-indigo-400 animate-pulse' : 'bg-emerald-500/20 text-emerald-400'}`}>
                    {isLoading ? <Loader2 size={24} className="animate-spin" /> : <CheckCircle2 size={24} />}
                  </div>
                  <h2 className="text-xl font-bold text-white tracking-wide">
                    {isLoading ? 'Đang xử lý dữ liệu...' : 'Kết quả từ EduMaster AI'}
                  </h2>
                </div>
                {!isLoading && result && (
                  <button onClick={() => {navigator.clipboard.writeText(result); alert('Đã sao chép nội dung!');}} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl font-bold text-sm transition-all flex items-center gap-2">
                    <Clipboard size={16} /> Sao chép
                  </button>
                )}
              </div>
              
              <div className="p-0 bg-slate-50 min-h-[500px] max-h-[80vh] overflow-y-auto custom-scrollbar relative">
                {isLoading ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-white/80 backdrop-blur-sm z-10">
                    <div className="relative">
                      <div className="w-20 h-20 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Sparkles size={24} className="text-indigo-600 animate-pulse" />
                      </div>
                    </div>
                    <div className="text-center space-y-2">
                      <p className="text-xl font-black text-slate-800">Đang phân tích dữ liệu...</p>
                      <p className="text-slate-400 font-medium">Quá trình này có thể mất từ 30-60 giây</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-10 font-sans text-slate-800 leading-relaxed whitespace-pre-wrap text-base selection:bg-indigo-100 selection:text-indigo-900">
                    {podcastAudio && (
                      <div className="mb-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center gap-4 animate-in slide-in-from-top-4">
                        <div className="flex items-center gap-3 text-rose-600 mb-2">
                          <Mic size={24} />
                          <span className="font-black uppercase tracking-wider">Bản tin Podcast Audio</span>
                        </div>
                        <audio controls src={podcastAudio} className="w-full" />
                        <a href={podcastAudio} download="podcast.wav" className="text-rose-600 font-bold hover:underline flex items-center gap-2 text-sm"><Download size={14}/> Tải xuống file Audio</a>
                      </div>
                    )}
                    {result || <div className="text-center text-slate-400 py-20 italic">Chưa có dữ liệu kết quả. Vui lòng quay lại bước trước để tạo.</div>}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;