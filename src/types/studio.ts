export type ToolCategory = 'image' | 'pdf' | 'creator' | 'calculator';

export type ToolId =
  | 'image-compressor'
  | 'image-converter'
  | 'image-resizer'
  | 'photo-watermark'
  | 'ocr-scanner'
  | 'color-palette'
  | 'images-to-pdf'
  | 'signature-maker'
  | 'invoice-generator'
  | 'resume-builder'
  | 'qr-studio'
  | 'voice-notepad'
  | 'social-seo-kit'
  | 'password-generator'
  | 'text-converter'
  | 'age-calculator'
  | 'bmi-calculator'
  | 'finance-calculator';

export type LanguageCode = 'en' | 'bn' | 'es' | 'ar' | 'hi' | 'fr' | 'de' | 'pt' | 'ru' | 'zh';

export type ModalType =
  | null
  | 'pro'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'contact'
  | 'install-guide';

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolMeta {
  id: ToolId;
  category: ToolCategory;
  name: string;
  shortDesc: string;
  badgeText?: string;
  howToSteps: string[];
  faqs: ToolFaqItem[];
}
