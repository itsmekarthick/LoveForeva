import React, { useCallback, useState } from 'react';

interface ImageUploadProps {
  onUpload: (files: File[]) => void;
  multiple?: boolean;
  maxFiles?: number;
  preview?: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onUpload, multiple = false, maxFiles = 10, preview = true }) => {
  const [previews, setPreviews] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files) return;
      const arr = Array.from(files).slice(0, maxFiles);
      onUpload(arr);

      if (preview) {
        const urls = arr.map((f) => URL.createObjectURL(f));
        setPreviews(urls);
      }
    },
    [onUpload, maxFiles, preview]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const removePreview = (idx: number) => {
    setPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
          dragging ? 'border-pink-400 bg-pink-50' : 'border-gray-200 hover:border-pink-300 hover:bg-pink-50/50'
        }`}
      >
        <input
          type="file"
          accept="image/*"
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="text-4xl mb-2">📷</div>
        <p className="text-sm text-gray-600 font-medium">
          Drop images here or <span className="text-pink-500">browse</span>
        </p>
        <p className="text-xs text-gray-400 mt-1">
          {multiple ? `Up to ${maxFiles} images` : 'Single image'} (JPEG, PNG, WebP)
        </p>
      </div>

      {/* Previews */}
      {preview && previews.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {previews.map((url, i) => (
            <div key={i} className="relative aspect-square rounded-lg overflow-hidden group">
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button
                onClick={() => removePreview(i)}
                className="absolute top-1 right-1 w-5 h-5 bg-black/60 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
