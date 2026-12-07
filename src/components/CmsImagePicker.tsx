import { ChangeEvent, useRef, useState } from 'react';
import { Image as ImageIcon, Upload, X } from 'lucide-react';
import { Lang } from '../types';

interface CmsImagePickerProps {
  lang: Lang;
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
}

const PRESET_IMAGES: { labelEn: string; labelBn: string; url: string }[] = [
  {
    labelEn: 'Hero Harvest',
    labelBn: 'হিরো ফসল',
    url: '/src/assets/images/hero_chalbari_harvest_1795860158039.jpg',
  },
  {
    labelEn: 'Miniket Grain',
    labelBn: 'মিনিকেট দানা',
    url: '/src/assets/images/rice_miniket_daily_1795860160303.jpg',
  },
  {
    labelEn: 'Jira / Nazir',
    labelBn: 'জিরা / নাজির',
    url: '/src/assets/images/rice_jira_shail_1795860161233.jpg',
  },
  {
    labelEn: 'Amon Red Fiber',
    labelBn: 'আমন লাল চাল',
    url: '/src/assets/images/rice_amon_full_fiber_1795860158664.jpg',
  },
  {
    labelEn: 'Half Fiber',
    labelBn: 'আধা ছাঁটা',
    url: '/src/assets/images/rice_amon_half_fiber_1795860157645.jpg',
  },
  {
    labelEn: 'Chinigura Polao',
    labelBn: 'চিনিগুঁড়া পোলাও',
    url: '/src/assets/images/rice_chinigura_polao_1795860162179.jpg',
  },
];

function compressImageToDataUrl(file: File, maxWidth = 960, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function CmsImagePicker({ lang, label, value, onChange }: CmsImagePickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showPresets, setShowPresets] = useState(false);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError(lang === 'en' ? 'Please choose an image file.' : 'দয়া করে একটি ছবির ফাইল বেছে নিন।');
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onChange(dataUrl);
    } catch {
      setUploadError(lang === 'en' ? 'Could not process image.' : 'ছবি প্রসেস করা যায়নি।');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-medium text-[#4A6355]">{label}</label>
        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#CCE5D4] bg-[#E6F4EA] hover:bg-[#D5ECDC] text-[11px] font-semibold text-[#137333] cursor-pointer"
          >
            <Upload className="w-3 h-3" aria-hidden="true" />
            <span>{lang === 'en' ? 'Upload Photo' : 'ছবি আপলোড'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPresets((s) => !s)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#CCE5D4] bg-white hover:bg-[#F3FAF5] text-[11px] font-medium text-[#12261B] cursor-pointer"
          >
            <ImageIcon className="w-3 h-3 text-[#257D4C]" aria-hidden="true" />
            <span>{lang === 'en' ? 'Preset Gallery' : 'গ্যালারি'}</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-16 h-16 rounded-xl border border-[#CCE5D4] bg-[#F3FAF5] overflow-hidden shrink-0 flex items-center justify-center">
          {value ? (
            <img src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-5 h-5 text-[#4A6355]/50" aria-hidden="true" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://... or /src/assets/images/..."
            className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg text-[#12261B] focus:outline-none focus:border-[#257D4C]"
          />
          <p className="mt-1 text-[11px] text-[#4A6355]">
            {lang === 'en'
              ? 'Upload from device, pick from gallery, or paste any image URL.'
              : 'ডিভাইস থেকে আপলোড করুন, গ্যালারি থেকে বেছে নিন, অথবা ছবির লিংক দিন।'}
          </p>
        </div>
      </div>

      {uploadError && <p className="text-xs text-red-700">{uploadError}</p>}

      {showPresets && (
        <div className="p-3 rounded-xl border border-[#CCE5D4] bg-[#F3FAF5] space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-[#12261B]">
              {lang === 'en' ? 'Built-in Chalbari Photos' : 'সংরক্ষিত চালবাড়ি ছবি'}
            </p>
            <button
              type="button"
              onClick={() => setShowPresets(false)}
              className="text-[#4A6355] hover:text-[#12261B] cursor-pointer"
              aria-label="Close gallery"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {PRESET_IMAGES.map((preset) => {
              const selected = value === preset.url;
              return (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => {
                    onChange(preset.url);
                    setShowPresets(false);
                  }}
                  className={`group rounded-lg overflow-hidden border text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-[#137333] ring-2 ring-[#137333]/30'
                      : 'border-[#CCE5D4] hover:border-[#257D4C]'
                  }`}
                >
                  <div className="aspect-square bg-white overflow-hidden">
                    <img
                      src={preset.url}
                      alt={preset.labelEn}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <p className="px-1.5 py-1 text-[10px] font-medium text-[#12261B] truncate bg-white">
                    {lang === 'en' ? preset.labelEn : preset.labelBn}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
