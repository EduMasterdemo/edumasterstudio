
export enum TestType {
  MID_TERM = 'GIỮA HỌC KỲ',
  END_TERM = 'CUỐI HỌC KỲ'
}

export interface AttachedFile {
  name: string;
  mimeType: string;
  data: string; // Base64 string
}

export interface Topic {
  id: string;
  name: string;
  lessons: number;
  group: 1 | 2; // Group 1: Old knowledge, Group 2: New knowledge
}

export interface CognitiveRatio {
  knowing: number;    // Nhận biết
  understanding: number; // Thông hiểu
  applying: number;      // Vận dụng
  highApplying: number;  // Vận dụng cao
}

export interface LessonPlanConfig {
  subject: string;
  grade: string;
  lessonName: string;
  duration: string;
  textbook: string;
  methods: string;
  files: {
    sgk?: AttachedFile;
    ppct?: AttachedFile;
    mauKhbd?: AttachedFile;
    gdpt2018?: AttachedFile;
    nlsCode?: AttachedFile; // Bảng mã chỉ báo năng lực số_CV 3456BGD
    nlsDoc?: AttachedFile;  // Tai lieu phat trien NLS V6.0
  };
}

export interface TikzConfig {
  files: AttachedFile[];
  description: string;
}

export interface VideoScriptConfig {
  subject: string;
  grade: string;
  textbook: string;
  lessonName: string;
  voice: string;
  style: string;
  characters?: string;
  files: AttachedFile[];
}

export interface TTSConfig {
  text: string;
  style: string;
  speed: string;
  voice: string;
}

export interface WordFixConfig {
  text: string;
  style: string;
  files: AttachedFile[];
}

export interface ConvertConfig {
  file: AttachedFile | null;
  targetFormat: 'pdf' | 'docx';
}

export interface PodcastConfig {
  files: AttachedFile[];
  subject: string;
  grade: string;
  lessonName: string;
  voice: string;
  style: string;
  speed: string;
}

export interface SummaryConfig {
  files: AttachedFile[];
  url: string;
  summaryType: 'Súc tích' | 'Chi tiết' | 'Dạng sơ đồ' | 'Dạng câu hỏi ôn tập';
}

export interface TranslateConfig {
  files: AttachedFile[];
  text: string;
  sourceLang: string;
  targetLang: string;
}

export interface QuizConfig {
  files: AttachedFile[];
  knowingCount: number;
  understandingCount: number;
  applyingCount: number;
  highApplyingCount: number;
}

export interface PresentationConfig {
  files: AttachedFile[];
  topic: string;
  style: string;
}

export interface AppConfig {
  testType: TestType;
  mcqCount: number;
  essayCount: number;
  cognitiveRatio: CognitiveRatio;
  
  examFormat: string; // Hình thức đề (text)
  cognitiveLevel: string; // Mức độ đề (text)

  subject: string;
  grade: string;
  testPeriod: string;
  duration: number;
  semester: string;
  topics: Topic[];
  files: {
    gdpt2018?: AttachedFile;
    sgk?: AttachedFile;
    ppct?: AttachedFile;
    mauBdt?: AttachedFile;
  };
}

export interface CalculatedWeight {
  topicId: string;
  score: number;
  mcqCount: number;
  essayCount: number;
}