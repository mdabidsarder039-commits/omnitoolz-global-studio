import { ToolMeta } from '../types/studio';

export const TOOLS_CATALOG: ToolMeta[] = [
  {
    id: 'image-compressor',
    category: 'image',
    name: 'Smart Image Compressor',
    shortDesc: 'Compress JPG, PNG & WebP locally with live Before vs. After byte savings.',
    howToSteps: [
      'Upload any JPG, PNG, or WebP photo (or click "Try Sample Image" to test immediately).',
      'Adjust the Compression Quality slider (10%–100%) and choose WebP or JPEG output.',
      'Compare original vs. compressed dimensions, file sizes, and visual clarity side-by-side.',
      'Click Download to save your optimized image directly to your device.',
    ],
    faqs: [
      {
        question: 'Are my photos uploaded to any cloud server?',
        answer: 'No. OmniToolz Global Studio processes every pixel exclusively inside your browser using HTML5 Canvas. Your images never leave your device.',
      },
      {
        question: 'Which format achieves the smallest file size?',
        answer: 'WebP typically achieves 25%–35% smaller file sizes than JPEG at comparable visual sharpness, making it ideal for websites and faster page loads.',
      },
      {
        question: 'Does reducing quality change the image resolution?',
        answer: 'By default, original pixel dimensions are preserved. You can optionally enable a Max Width cap if you also want to downscale large camera photos.',
      },
    ],
  },
  {
    id: 'image-converter',
    category: 'image',
    name: 'Universal Image Converter',
    shortDesc: 'Instant conversion between PNG, JPG, and WebP formats using native Canvas.',
    howToSteps: [
      'Drop or choose an image file (PNG, JPG, WebP, GIF, BMP, or SVG).',
      'Select your desired output format: PNG (lossless), JPEG (universal), or WebP (modern web).',
      'If converting a transparent PNG to JPEG, pick a matte background color.',
      'Download the converted file immediately with zero quality loss in lossless mode.',
    ],
    faqs: [
      {
        question: 'What happens to transparency when converting PNG to JPG?',
        answer: 'JPEG does not support alpha transparency, so OmniToolz lets you select a clean white, black, or custom background matte color.',
      },
      {
        question: 'Can I convert WebP images back to standard PNG or JPG?',
        answer: 'Yes. Load any WebP file and export it as a universally compatible PNG or JPEG in one click.',
      },
    ],
  },
  {
    id: 'image-resizer',
    category: 'image',
    name: 'Image Resizer',
    shortDesc: 'Resize by exact pixels or one-click social media and passport presets.',
    howToSteps: [
      'Upload your image or load the studio sample frame.',
      'Enter custom Width & Height in pixels (keep Aspect Ratio locked to avoid stretching) or select a social/passport preset.',
      'Preview the crisp high-quality resampled output and verify exact dimensions.',
      'Export in PNG, JPEG, or WebP format.',
    ],
    faqs: [
      {
        question: 'What social media and document presets are included?',
        answer: 'Presets include Instagram Square (1080×1080), Instagram Story (1080×1920), YouTube Thumbnail (1280×720), LinkedIn Banner (1584×396), X Post (1600×900), and US/Global 2×2 Passport Photo (600×600).',
      },
      {
        question: 'How does the resizer maintain sharpness?',
        answer: 'It configures HTML5 Canvas with high-quality bicubic smoothing (imageSmoothingQuality = "high") to preserve crisp edges.',
      },
    ],
  },
  {
    id: 'photo-watermark',
    category: 'image',
    name: 'Photo Filter & Watermark Studio',
    shortDesc: 'Apply curated photo filters, tune exposure, and add custom text watermarks.',
    howToSteps: [
      'Upload your photo to open it in the live studio canvas.',
      'Pick a curated color preset (Vivid, Warm Sunset, Cool Slate, B&W Noir, Sepia) and fine-tune Brightness, Contrast, and Saturation.',
      'Enter your brand or copyright text watermark, choose placement (Corner, Center, or Tiled Grid), opacity, and font size.',
      'Click Download Watermarked Image to save a flattened, protected file.',
    ],
    faqs: [
      {
        question: 'Can I tile my watermark diagonally across the entire photo?',
        answer: 'Yes. Select "Tiled Pattern" in the watermark position menu to protect portfolio previews and client proofs.',
      },
      {
        question: 'Are edits non-destructive while previewing?',
        answer: 'Yes, you can adjust sliders, swap filters, and reposition watermarks endlessly before exporting the final image.',
      },
    ],
  },
  {
    id: 'ocr-scanner',
    category: 'image',
    name: 'Image to Text Extractor (OCR)',
    shortDesc: 'Extract editable, copyable text from screenshots, receipts & book pages in your browser.',
    badgeText: 'NEW / AI',
    howToSteps: [
      'Upload any photo, receipt, screenshot, or scanned book page (or click "Try Sample Document").',
      'Select the document language (English, Bengali, Hindi, Spanish, Arabic, French, German, or Chinese) and optionally enable Contrast Boost.',
      'Click "Extract Text (OCR)" and watch the live progress bar recognize text locally.',
      'Edit the extracted text if needed, then Copy or Download as a .TXT file.',
    ],
    faqs: [
      {
        question: 'Does the OCR Scanner send my documents to any server?',
        answer: 'No. Optical Character Recognition runs locally inside your browser using WebAssembly OCR workers—your documents never leave your device.',
      },
      {
        question: 'How can I improve accuracy on low-contrast photos?',
        answer: 'Enable "High-Contrast Pre-Processing" before scanning to sharpen dark text against noisy or shadowed paper backgrounds.',
      },
    ],
  },
  {
    id: 'color-palette',
    category: 'image',
    name: 'Smart Color Palette & HEX Extractor',
    shortDesc: 'Extract the top 6 dominant colors with one-click HEX & RGB codes from any photo or logo.',
    badgeText: 'NEW / AI',
    howToSteps: [
      'Upload any logo, photography, or brand graphic (or click "Try Sample Image").',
      'The HTML5 Canvas clustering engine instantly extracts the top 6 dominant colors with visual dominance percentages.',
      'Click any HEX or RGB button to copy the exact color code, or click directly on the preview image to inspect any pixel color.',
      'Export the full palette as CSS variables or a downloadable PNG swatch card.',
    ],
    faqs: [
      {
        question: 'How are dominant colors selected?',
        answer: 'OmniToolz samples pixels on an HTML5 Canvas and groups perceptually similar shades using color quantization clustering so distinct brand colors stand out cleanly.',
      },
    ],
  },
  {
    id: 'images-to-pdf',
    category: 'pdf',
    name: 'Images to PDF Creator',
    shortDesc: 'Upload multiple images, reorder pages, and download a real multi-page PDF.',
    howToSteps: [
      'Add one or more JPG, PNG, or WebP images using the upload zone.',
      'Use the Up/Down controls to arrange the exact page sequence.',
      'Select your Page Size (A4, US Letter, or Fit to Image), Orientation, and Margins.',
      'Click "Download Multi-Page PDF" for an instant .pdf file or "Print / Save as PDF" for system print dialog.',
    ],
    faqs: [
      {
        question: 'Does this generate a real PDF file without uploading my documents?',
        answer: 'Yes! OmniToolz includes a pure native PDF 1.4 binary builder written in TypeScript that packages your JPEG-encoded pages directly in browser memory.',
      },
      {
        question: 'Is there a page limit?',
        answer: 'No artificial limit—you can combine receipts, scanned IDs, or portfolio slides as needed within your device memory.',
      },
    ],
  },
  {
    id: 'signature-maker',
    category: 'pdf',
    name: 'Digital E-Signature Maker',
    shortDesc: 'Smooth touch/mouse signature pad with customizable ink and Transparent PNG export.',
    badgeText: 'NEW / AI',
    howToSteps: [
      'Draw your signature smoothly using a mouse, trackpad, stylus, or touchscreen.',
      'Select pen color (Black, Royal Blue, or Red) and adjust stroke thickness.',
      'Use Undo Stroke or Clear Pad to refine your signature.',
      'Click "Download Transparent PNG" to save a crisp, auto-cropped signature ready for PDFs and official forms.',
    ],
    faqs: [
      {
        question: 'Does the downloaded signature have a white background?',
        answer: 'No! By default it exports a 100% Transparent PNG so you can layer your signature cleanly over contracts, PDFs, and Word documents.',
      },
      {
        question: 'Is my signature stored anywhere online?',
        answer: 'Never. Everything is drawn on a local HTML5 Canvas in memory and cleared when you close the page.',
      },
    ],
  },
  {
    id: 'invoice-generator',
    category: 'pdf',
    name: 'Pro Invoice & Receipt Generator',
    shortDesc: 'Live split-screen invoice builder with auto-math, multi-currency & PDF export.',
    howToSteps: [
      'Fill in your Business/Freelancer details and upload an optional company logo.',
      'Enter Client billing info, Invoice #, dates, and select Currency (USD, BDT, EUR, GBP).',
      'Add itemized line items—Subtotal, Discount, Tax, and Balance Due calculate automatically.',
      'Click "Save as PDF / Print" to export a clean, ad-free A4/Letter invoice.',
    ],
    faqs: [
      {
        question: 'Does it support Bangladeshi Taka (BDT ৳) alongside USD, EUR, and GBP?',
        answer: 'Yes, you can switch instantly between USD ($), BDT (৳), EUR (€), and GBP (£) with automatic tabular numeral formatting.',
      },
      {
        question: 'Will my invoice draft stay saved if I refresh?',
        answer: 'Your current invoice data is automatically saved in local browser storage (localStorage) on your device and never sent to any server.',
      },
    ],
  },
  {
    id: 'resume-builder',
    category: 'pdf',
    name: 'Quick Resume / CV Builder',
    shortDesc: 'Clean executive resume builder with live paper preview and one-click PDF export.',
    howToSteps: [
      'Update Personal Details, Professional Summary, and core Skills on the left panel.',
      'Add or edit Work Experience and Education entries dynamically.',
      'Switch between Classic Minimal and Modern Indigo header accents.',
      'Click "Save as PDF / Print" and choose "Save as PDF" in your browser print dialog with margins set to None/Default.',
    ],
    faqs: [
      {
        question: 'Is the exported PDF ATS-friendly?',
        answer: 'Yes. Because it prints real crisp selectable vector text rather than a flat screenshot, Applicant Tracking Systems can parse every word accurately.',
      },
      {
        question: 'Can I start from scratch?',
        answer: 'Click "Clear All" at any time to wipe the pre-filled template and write your own CV cleanly.',
      },
    ],
  },
  {
    id: 'qr-studio',
    category: 'creator',
    name: 'Custom QR Code Studio',
    shortDesc: 'Offline high-res QR code generator for URLs, Wi-Fi & WhatsApp with custom colors.',
    howToSteps: [
      'Choose a QR Mode: Website URL, Wi-Fi Network Auto-Join, WhatsApp Chat Link, or Plain Text.',
      'Enter your destination link or credentials and select Error Correction level (L, M, Q, or H).',
      'Customize foreground/background colors, corner style, and high-res export size (up to 1024px).',
      'Download as crisp PNG or scalable SVG vector.',
    ],
    faqs: [
      {
        question: 'Do these QR codes ever expire or track users?',
        answer: 'Never. OmniToolz generates static ISO-standard QR matrices 100% locally with zero URL shorteners or tracking redirects.',
      },
      {
        question: 'How does the Wi-Fi QR mode work?',
        answer: 'Entering your SSID and password generates a standard WIFI:T:WPA;S:...;P:...;; payload that smartphones scan to connect automatically.',
      },
    ],
  },
  {
    id: 'voice-notepad',
    category: 'creator',
    name: 'Live Voice-to-Text Notepad',
    shortDesc: 'Real-time multi-language speech dictation studio with live word count and TXT export.',
    badgeText: 'NEW / AI',
    howToSteps: [
      'Choose your dictation language (English, Bengali, Hindi, Spanish, or Arabic).',
      'Click "Start Dictation" and allow microphone access when prompted by your browser.',
      'Speak naturally—your words appear in real time inside the editable notepad.',
      'Edit punctuation anytime, then Copy or Download your notes as a .TXT file.',
    ],
    faqs: [
      {
        question: 'Which browsers work best for Live Voice-to-Text?',
        answer: 'Desktop and Android Chrome, Microsoft Edge, and Safari support the native Web Speech API for real-time speech recognition.',
      },
      {
        question: 'Can I edit or add punctuation manually while dictating?',
        answer: 'Yes. The notepad remains fully editable at all times, and quick punctuation buttons let you insert periods, commas, or new paragraphs effortlessly.',
      },
    ],
  },
  {
    id: 'social-seo-kit',
    category: 'creator',
    name: 'YouTube & Social Media SEO Kit',
    shortDesc: 'Title CTR length checker, smart hashtag formatter, and live thumbnail previewer.',
    howToSteps: [
      'Type your video or post title to inspect exact character counts and YouTube/Google truncation thresholds.',
      'Paste comma or line-separated keywords to auto-generate clean hashtags and comma-separated YouTube tags.',
      'Upload a 16:9 thumbnail (or load a sample frame) to preview how your video appears on YouTube Home & Search in Light and Dark mode.',
    ],
    faqs: [
      {
        question: 'What is the ideal YouTube title length?',
        answer: 'Aim for 50–60 characters so your core hook stays visible before mobile or search truncation around ~65–70 characters.',
      },
      {
        question: 'Can I preview thumbnails in Dark Mode?',
        answer: 'Yes—toggle the preview frame between Light and Dark YouTube themes to verify thumbnail contrast.',
      },
    ],
  },
  {
    id: 'password-generator',
    category: 'creator',
    name: 'Strong Password & PIN Generator',
    shortDesc: 'Cryptographically random passwords & PINs with bit-entropy meter.',
    howToSteps: [
      'Choose Password, Passphrase, or Numeric PIN mode.',
      'Set character length (6–64 chars) and toggle Uppercase, Lowercase, Numbers, Symbols, or Ambiguous exclusion.',
      'Review the Entropy (bits) and Strength indicator, then copy any generated credential in one click.',
    ],
    faqs: [
      {
        question: 'How is randomness generated?',
        answer: 'It uses the browser’s hardware-backed crypto.getRandomValues() Web Crypto API rather than Math.random().',
      },
      {
        question: 'Are generated passwords stored anywhere?',
        answer: 'Never. They exist only in transient screen memory until you refresh or regenerate.',
      },
    ],
  },
  {
    id: 'text-converter',
    category: 'creator',
    name: 'Smart Word, Character & Case Converter',
    shortDesc: 'Real-time text analytics, case transformations, and duplicate line remover.',
    howToSteps: [
      'Paste or type any article, code list, or social caption into the editor.',
      'Inspect live Word, Character, Sentence, Paragraph, Reading Time, and Speaking Time counters.',
      'Click any one-click transform (UPPERCASE, Title Case, camelCase, Remove Duplicates, Sort A–Z) to clean your text.',
    ],
    faqs: [
      {
        question: 'How is reading time calculated?',
        answer: 'Reading time uses an average adult reading speed of 225 words per minute, and speaking time uses 135 words per minute.',
      },
      {
        question: 'Does Remove Duplicate Lines preserve order?',
        answer: 'Yes, it keeps the first occurrence of each unique line in its original position.',
      },
    ],
  },
  {
    id: 'age-calculator',
    category: 'calculator',
    name: 'Age & Exact Date Difference Calculator',
    shortDesc: 'Calculate exact chronological age, next birthday countdown, and date spans.',
    howToSteps: [
      'Switch between "Exact Age" and "Date Difference" modes.',
      'Select your Date of Birth (or Start Date) and Target Date.',
      'View exact Years, Months, Days, Total Days/Weeks/Hours, weekday born, and next birthday countdown.',
    ],
    faqs: [
      {
        question: 'Does it account for leap years and varying month lengths?',
        answer: 'Yes. Calendar arithmetic uses true JavaScript Date month boundaries and leap-year February lengths (28 vs. 29 days).',
      },
    ],
  },
  {
    id: 'bmi-calculator',
    category: 'calculator',
    name: 'BMI & Health Metrics Calculator',
    shortDesc: 'Calculate Body Mass Index, BMR, daily calories (TDEE), and ideal weight range.',
    howToSteps: [
      'Choose Metric (cm / kg) or Imperial (ft-in / lbs) units.',
      'Enter Height, Weight, Age, Gender, and Activity Level.',
      'Read your BMI score, WHO category, healthy weight band, Basal Metabolic Rate, and daily calorie maintenance target.',
    ],
    faqs: [
      {
        question: 'Which formula is used for Daily Calorie Needs?',
        answer: 'OmniToolz uses the clinically validated Mifflin-St Jeor equation multiplied by standard activity factors.',
      },
    ],
  },
  {
    id: 'finance-calculator',
    category: 'calculator',
    name: 'Percentage, Profit Margin & Discount Calculator',
    shortDesc: 'Instant retail discount pricing, business profit margin, markup, and % change.',
    howToSteps: [
      'Choose Discount Calculator, Profit Margin & Markup, or Percentage Explorer.',
      'Enter price, cost, tax, or percentage inputs.',
      'Inspect instant breakdowns of Savings, Gross Profit, Margin %, and Markup %.',
    ],
    faqs: [
      {
        question: 'What is the difference between Profit Margin and Markup?',
        answer: 'Profit Margin is profit divided by selling price (Revenue), whereas Markup is profit divided by product Cost.',
      },
    ],
  },
];
