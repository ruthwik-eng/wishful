import React, { useState, useRef } from 'react';
import { Camera, Image as ImageIcon, Heart, Trash2, UploadCloud, ChevronLeft, ChevronRight } from 'lucide-react';
import { useWishData } from '../context/WishDataContext';

interface PhotoFrameProps {
  customName: string;
}

export default function PhotoFrame({ customName }: PhotoFrameProps) {
  let context: any = null;
  try {
    context = useWishData();
  } catch (e) {
    // context not available, default to static fallback
  }

  const [localImageSrc, setLocalImageSrc] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isDynamic = !!context && !!context.wish;
  const recipientName = isDynamic ? context.wish.recipient_name : customName;

  // Compile list of images
  let images: { url: string; caption: string }[] = [];
  if (isDynamic) {
    // Include cover photo if available
    if (context.wish.cover_photo_path) {
      images.push({
        url: context.wish.cover_photo_path,
        caption: `Spotlight on ${recipientName} 💖`,
      });
    }
    // Include gallery photos
    if (context.photos && context.photos.length > 0) {
      context.photos.forEach((p: any) => {
        images.push({
          url: p.storage_path,
          caption: p.caption || 'Special Memory ✨',
        });
      });
    }
  }

  // Fallback to local uploads if no database images are available
  const hasImages = isDynamic && images.length > 0;

  const handleFileProcess = (file: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setLocalImageSrc(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileProcess(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (hasImages) return;
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    if (hasImages) return;
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const requestFileSelect = () => {
    if (hasImages) return;
    fileInputRef.current?.click();
  };

  const deleteImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLocalImageSrc(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const nextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  const prevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const filenamePlaceholder = recipientName.trim() ? recipientName : "Special Someone";

  // Dynamic slideshow renderer
  if (hasImages) {
    const currentPhoto = images[activeIndex];
    return (
      <div id="photo-frame-container" className="flex flex-col items-center justify-center p-8 bg-white/60 backdrop-blur-xl border border-white rounded-[40px] shadow-2xl max-w-sm w-full mx-auto relative select-none">
        
        {/* Decorative tag top */}
        <div className="mb-4">
          <span className="inline-block px-3 py-1 bg-pink-100 text-pink-600 text-[9px] font-black uppercase tracking-[0.25em] rounded-full">
            Memories Gallery ({activeIndex + 1}/{images.length})
          </span>
        </div>

        {/* Polaroid Card */}
        <div className="w-full bg-stone-50 border border-stone-200 p-4 pb-6 shadow-xl rounded-sm transform rotate-1 transition-all duration-300 hover:rotate-0">
          <div className="aspect-square w-full rounded-sm relative overflow-hidden bg-zinc-950 flex flex-col items-center justify-center">
            <img
              src={currentPhoto.url}
              alt="Birthday memory"
              loading="lazy"
              className="w-full h-full object-cover animate-fade-in"
              key={activeIndex} // Force re-render animation on change
            />

            {/* Navigation arrows (if multi photos) */}
            {images.length > 1 && (
              <>
                <button
                  onClick={prevSlide}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white text-slate-800 p-1.5 rounded-full shadow-md transition-all focus:outline-none cursor-pointer"
                  title="Previous image"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={nextSlide}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white text-slate-800 p-1.5 rounded-full shadow-md transition-all focus:outline-none cursor-pointer"
                  title="Next image"
                >
                  <ChevronRight size={16} />
                </button>
              </>
            )}
          </div>

          {/* Caption text */}
          <div className="mt-5 text-center font-display italic text-base text-slate-650 font-black truncate px-1 uppercase tracking-tight">
            ✨ {currentPhoto.caption} ✨
          </div>
        </div>
      </div>
    );
  }

  // Static/uploader fallback (original behaviour)
  return (
    <div id="photo-frame-container" className="flex flex-col items-center justify-center p-8 bg-white/60 backdrop-blur-xl border border-white rounded-[40px] shadow-2xl max-w-sm w-full mx-auto relative select-none">
      
      {/* Decorative tag top */}
      <div className="mb-4">
        <span className="inline-block px-3 py-1 bg-pink-100 text-pink-600 text-[9px] font-black uppercase tracking-[0.25em] rounded-full">Memory Frame</span>
      </div>

      {/* Realistic Polaroid card */}
      <div
        id="polaroid-wrapper"
        onClick={!localImageSrc ? requestFileSelect : undefined}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`w-full bg-stone-50 border border-stone-200 p-4 pb-6 shadow-xl rounded-sm transform rotate-3 transition-all duration-300 ${
          !localImageSrc ? 'cursor-pointer hover:rotate-1 hover:scale-102 active:scale-99' : 'hover:rotate-[1deg]'
        } ${isDragOver ? 'ring-4 ring-pink-400/50 scale-102' : ''}`}
      >
        {/* Hidden File Input */}
        <input
          id="photo-uploader-input"
          type="file"
          ref={fileInputRef}
          onChange={handleInputChange}
          className="hidden"
          accept="image/*"
        />

        {/* Content Box */}
        <div 
          className={`aspect-square w-full rounded-sm relative overflow-hidden flex flex-col items-center justify-center transition-colors ${
            localImageSrc ? 'bg-zinc-950' : 'bg-slate-50 border border-slate-100'
          }`}
        >
          {localImageSrc ? (
            <>
              <img
                src={localImageSrc}
                alt="Birthday portrait memory"
                loading="lazy"
                className="w-full h-full object-cover animate-fade-in"
              />
              <button
                id="photo-delete-action"
                type="button"
                onClick={deleteImage}
                title="Remove photo"
                className="absolute top-3 right-3 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-md transition-all focus:outline-none"
              >
                <Trash2 size={13} />
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-rose-300 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
              </div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                Upload Photo
              </p>
              <p className="text-[9px] text-slate-300 font-bold uppercase tracking-wider mt-1.5">
                A SPECIAL MEMORY OF {filenamePlaceholder}
              </p>
            </div>
          )}
        </div>

        {/* Polaroid footer caption */}
        <div className="mt-5 text-center font-display italic text-lg text-slate-600 font-black select-none truncate px-1 uppercase tracking-tight">
          {localImageSrc ? (
            <span>✨ {filenamePlaceholder} ✨</span>
          ) : (
            <span>✨ MEMORY CAROUSEL ✨</span>
          )}
        </div>
      </div>
    </div>
  );
}
