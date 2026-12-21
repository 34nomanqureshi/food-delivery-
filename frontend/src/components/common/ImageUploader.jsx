import React, { useState } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from '../../utils/constants';

export default function ImageUploader({ label = 'Upload Image', value, onChange, existingUrl }) {
  const [preview, setPreview] = useState(existingUrl || '');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error('Only JPG, PNG, and WEBP images are allowed.');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error('Image size must be 5MB or less.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result));
    reader.readAsDataURL(file);
    onChange?.(file);
  };

  const handleClear = () => {
    setPreview('');
    onChange?.(null);
  };

  const shownUrl = preview || (typeof value === 'string' ? value : '');

  return (
    <div className="space-y-1.5">
      {label && <label className="block text-sm font-semibold text-zinc-700">{label}</label>}
      {shownUrl ? (
        <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-50">
          <img src={shownUrl} alt="Preview" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={handleClear}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-zinc-900/70 text-white hover:bg-red-600 transition-colors cursor-pointer"
            aria-label="Remove image"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-zinc-300 rounded-2xl bg-zinc-50 hover:bg-orange-50/40 hover:border-orange-400 transition-colors cursor-pointer p-4 text-center">
          <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center mb-2">
            <UploadCloud className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-zinc-700">Click to upload image</p>
          <p className="text-xs text-zinc-500 mt-0.5 flex items-center gap-1">
            <ImageIcon className="h-3.5 w-3.5" /> PNG, JPG, WEBP up to 5MB
          </p>
          <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleFileChange} />
        </label>
      )}
    </div>
  );
}
