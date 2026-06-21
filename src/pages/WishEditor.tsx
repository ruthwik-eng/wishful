import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { auth } from '../lib/firebase';
import { nanoid } from 'nanoid';
import { 
  ArrowLeft, 
  UploadCloud, 
  Trash2, 
  Music, 
  Image as ImageIcon, 
  MoveUp, 
  MoveDown,
  Sparkles,
  Save,
  Check,
  AlertCircle
} from 'lucide-react';
import Toast from '../components/Toast';
import { occasionKeys, occasionTemplates, OccasionKey } from '../config/occasionTemplates';

interface GalleryPhotoInput {
  id?: string; // database id if already saved
  tempId: string; // unique key for react rendering
  file: File | null;
  url: string; // existing image url
  caption: string;
  sort_order: number;
}

export default function WishEditor() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  
  // Basic Fields
  const [recipientName, setRecipientName] = useState('');
  const [fromName, setFromName] = useState('');
  const [message, setMessage] = useState('');
  const [theme, setTheme] = useState('playful');
  const [primaryColor, setPrimaryColor] = useState('#ec4899');
  const [accentColor, setAccentColor] = useState('#be185d');
  const [eventDate, setEventDate] = useState('');
  
  // Occasion Templates States
  const [occasion, setOccasion] = useState('birthday');
  const [yearsTogether, setYearsTogether] = useState<number | ''>('');
  const [customLabel, setCustomLabel] = useState('');

  const handleOccasionChange = (occ: string) => {
    setOccasion(occ);
    const template = occasionTemplates[occ as OccasionKey];
    if (template) {
      setPrimaryColor(template.theme.primaryColor);
      setAccentColor(template.theme.accentColor);
    }
  };
  
  // Media Files
  const [coverPhotoFile, setCoverPhotoFile] = useState<File | null>(null);
  const [coverPhotoUrl, setCoverPhotoUrl] = useState<string | null>(null);
  const [musicFile, setMusicFile] = useState<File | null>(null);
  const [musicUrl, setMusicUrl] = useState<string | null>(null);
  
  // Gallery
  const [gallery, setGallery] = useState<GalleryPhotoInput[]>([]);
  const [deletedPhotoIds, setDeletedPhotoIds] = useState<string[]>([]);
  
  // Form States
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string | null; type: 'success' | 'info' | 'sparkle' }>({
    message: null,
    type: 'success',
  });

  const fileInputCoverRef = useRef<HTMLInputElement>(null);
  const fileInputMusicRef = useRef<HTMLInputElement>(null);
  const fileInputGalleryRef = useRef<HTMLInputElement>(null);

  // Load existing wish details if editing
  useEffect(() => {
    if (isEdit && id) {
      const loadWishDetails = async () => {
        try {
          setLoading(true);
          // 1. Fetch wish info
          const { data: wish, error: wishError } = await supabase
            .from('wishes')
            .select('*')
            .eq('id', id)
            .single();

          if (wishError) throw wishError;
          if (wish) {
            setRecipientName(wish.recipient_name);
            setFromName(wish.from_name);
            setMessage(wish.message);
            setTheme(wish.theme);
            setPrimaryColor(wish.primary_color || '#ec4899');
            setAccentColor(wish.accent_color || '#be185d');
            setEventDate(wish.event_date || '');
            setCoverPhotoUrl(wish.cover_photo_path);
            setMusicUrl(wish.music_path);
            setOccasion(wish.occasion || 'birthday');
            const meta = wish.occasion_meta || {};
            if (meta.yearsTogether) setYearsTogether(meta.yearsTogether);
            if (meta.customLabel) setCustomLabel(meta.customLabel);
          }

          // 2. Fetch photos
          const { data: photos, error: photosError } = await supabase
            .from('wish_photos')
            .select('*')
            .eq('wish_id', id)
            .order('sort_order', { ascending: true });

          if (photosError) throw photosError;
          if (photos) {
            setGallery(
              photos.map((p) => ({
                id: p.id,
                tempId: nanoid(8),
                file: null,
                url: p.storage_path, // full public url stored in storage_path
                caption: p.caption || '',
                sort_order: p.sort_order,
              }))
            );
          }
        } catch (err: any) {
          console.error('Error loading wish details:', err);
          setToast({ message: 'Failed to load details: ' + err.message, type: 'info' });
        } finally {
          setLoading(false);
        }
      };
      loadWishDetails();
    }
  }, [id, isEdit]);

  // Upload Helper
  const uploadToStorage = async (file: File, folder: string): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${nanoid(10)}_${Date.now()}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('wish-media')
      .upload(filePath, file, { upsert: true });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('wish-media')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  // Generate a truly unique public slug (12 chars)
  const generateUniqueSlug = async (): Promise<string> => {
    let slug = '';
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      slug = nanoid(12);
      const { data, error } = await supabase
        .from('wishes')
        .select('slug')
        .eq('slug', slug)
        .maybeSingle();

      if (!error && !data) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      throw new Error('Slug collision limit reached. Please try saving again.');
    }

    return slug;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim() || !fromName.trim() || !message.trim()) {
      setToast({ message: 'Please fill in all required fields!', type: 'info' });
      return;
    }

    try {
      setSaving(true);

      const currentUser = auth.currentUser;
      if (!currentUser) {
        navigate('/login');
        return;
      }

      // 1. Upload Cover Image if selected
      let finalCoverUrl = coverPhotoUrl;
      if (coverPhotoFile) {
        finalCoverUrl = await uploadToStorage(coverPhotoFile, 'covers');
      }

      // 2. Upload Music if selected
      let finalMusicUrl = musicUrl;
      if (musicFile) {
        finalMusicUrl = await uploadToStorage(musicFile, 'music');
      }

      // 3. Upsert Wish row
      let wishId = id;
      if (!isEdit) {
        const publicSlug = await generateUniqueSlug();
        const { data: wishRow, error: insertError } = await supabase
          .from('wishes')
          .insert({
            slug: publicSlug,
            creator_id: currentUser.uid,
            recipient_name: recipientName.trim(),
            from_name: fromName.trim(),
            message: message.trim(),
            theme,
            primary_color: primaryColor,
            accent_color: accentColor,
            cover_photo_path: finalCoverUrl,
            music_path: finalMusicUrl,
            event_date: eventDate || null,
            is_published: true,
            occasion,
            occasion_meta: {
              ...(yearsTogether ? { yearsTogether: Number(yearsTogether) } : {}),
              ...(customLabel ? { customLabel: customLabel.trim() } : {}),
            },
          })
          .select('id')
          .single();

        if (insertError) throw insertError;
        wishId = wishRow.id;
      } else {
        const { error: updateError } = await supabase
          .from('wishes')
          .update({
            recipient_name: recipientName.trim(),
            from_name: fromName.trim(),
            message: message.trim(),
            theme,
            primary_color: primaryColor,
            accent_color: accentColor,
            cover_photo_path: finalCoverUrl,
            music_path: finalMusicUrl,
            event_date: eventDate || null,
            occasion,
            occasion_meta: {
              ...(yearsTogether ? { yearsTogether: Number(yearsTogether) } : {}),
              ...(customLabel ? { customLabel: customLabel.trim() } : {}),
            },
          })
          .eq('id', id);

        if (updateError) throw updateError;
      }

      // 4. Handle Deleted Photos from database
      if (isEdit && deletedPhotoIds.length > 0) {
        const { error: deletePhotosError } = await supabase
          .from('wish_photos')
          .delete()
          .in('id', deletedPhotoIds);
        if (deletePhotosError) throw deletePhotosError;
      }

      // 5. Handle Gallery Photos uploading + upserting
      for (const item of gallery) {
        let finalPhotoUrl = item.url;
        if (item.file) {
          finalPhotoUrl = await uploadToStorage(item.file, 'gallery');
        }

        if (item.id) {
          // Update existing
          const { error: photoUpdateError } = await supabase
            .from('wish_photos')
            .update({
              caption: item.caption.trim() || null,
              sort_order: item.sort_order,
              storage_path: finalPhotoUrl
            })
            .eq('id', item.id);
          if (photoUpdateError) throw photoUpdateError;
        } else {
          // Insert new
          const { error: photoInsertError } = await supabase
            .from('wish_photos')
            .insert({
              wish_id: wishId,
              storage_path: finalPhotoUrl,
              caption: item.caption.trim() || null,
              sort_order: item.sort_order,
            });
          if (photoInsertError) throw photoInsertError;
        }
      }

      setToast({ message: '✨ Surprise wish card saved successfully!', type: 'sparkle' });
      setTimeout(() => {
        navigate('/dashboard');
      }, 1200);

    } catch (err: any) {
      console.error('Save error:', err);
      setToast({ message: 'Failed to save card: ' + err.message, type: 'info' });
    } finally {
      setSaving(false);
    }
  };

  // Cover image select action
  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setCoverPhotoFile(file);
      setCoverPhotoUrl(URL.createObjectURL(file));
    }
  };

  // Music select action
  const handleMusicSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setMusicFile(e.target.files[0]);
      setMusicUrl(e.target.files[0].name);
    }
  };

  // Gallery multi-select uploader
  const handleGalleryAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const newPhotos: GalleryPhotoInput[] = filesArray.map((file, idx) => ({
        tempId: nanoid(8),
        file,
        url: URL.createObjectURL(file),
        caption: '',
        sort_order: gallery.length + idx,
      }));
      setGallery([...gallery, ...newPhotos]);
    }
  };

  const handleRemoveGallery = (tempId: string, dbId?: string) => {
    if (dbId) {
      setDeletedPhotoIds([...deletedPhotoIds, dbId]);
    }
    const updated = gallery.filter((p) => p.tempId !== tempId);
    // Recalculate sort order
    setGallery(updated.map((p, idx) => ({ ...p, sort_order: idx })));
  };

  const handleCaptionChange = (tempId: string, text: string) => {
    setGallery(gallery.map((p) => p.tempId === tempId ? { ...p, caption: text } : p));
  };

  const movePhoto = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === gallery.length - 1) return;

    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const updated = [...gallery];
    
    // Swap items
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;

    // Reassign sort orders
    setGallery(updated.map((p, idx) => ({ ...p, sort_order: idx })));
  };

  return (
    <div className="min-h-dynamic-screen w-full relative bg-gradient-to-tr from-rose-100 via-pink-100 to-amber-100 text-neutral-800 flex flex-col justify-between overflow-x-hidden pb-safe">
      
      {/* Header */}
      <header className="sticky top-0 w-full z-40 bg-white/50 backdrop-blur-xl border-b border-rose-100/60 px-6 sm:px-10 py-5 shadow-sm flex items-center justify-between">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 hover:text-pink-600 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Dashboard
        </Link>
        <span className="font-sans font-extrabold text-sm tracking-[0.25em] uppercase text-slate-800">
          Wishes Hub
        </span>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-6 py-10 w-full flex-grow flex flex-col gap-8">
        
        {loading ? (
          <div className="w-full h-64 bg-white/40 backdrop-blur-xl border border-white/50 rounded-[40px] flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full border-4 border-pink-200 border-t-pink-500 animate-spin" />
            <span className="text-xs font-sans font-bold text-slate-400 uppercase tracking-wider">Loading details...</span>
          </div>
        ) : (
          <form onSubmit={handleSave} className="flex flex-col gap-8 w-full z-10">
            
            {/* Title Section */}
            <div className="flex flex-col gap-1.5">
              <div className="mb-1">
                <span className="inline-block px-3 py-1 bg-pink-100 text-pink-600 text-[9px] font-black uppercase tracking-[0.25em] rounded-full">Editor</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-black text-slate-800 uppercase tracking-tight">
                {isEdit ? 'Edit Surprise Card ✨' : 'Design a New Surprise Card 🎈'}
              </h1>
              <p className="text-xs text-slate-400 font-sans">
                Fill in the details to customize the recipient's magical storytelling page.
              </p>
            </div>

            {/* Form Box */}
            <div className="bg-white/60 backdrop-blur-xl border border-white rounded-[40px] p-8 sm:p-10 shadow-2xl flex flex-col gap-6">
              
              <h3 className="font-sans text-xs font-black tracking-wider uppercase text-slate-400 border-b border-rose-100 pb-3 -mb-1 block">
                1. Story Identity & Customization
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
                
                {/* Occasion Selector Cards */}
                <div className="md:col-span-2 flex flex-col gap-2.5">
                  <span className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                    Select Occasion Template
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 w-full">
                    {occasionKeys.map((occKey) => {
                      const temp = occasionTemplates[occKey];
                      const isSelected = occasion === occKey;
                      return (
                        <button
                          key={occKey}
                          type="button"
                          onClick={() => handleOccasionChange(occKey)}
                          style={{
                            borderColor: isSelected ? temp.theme.primaryColor : 'transparent',
                            backgroundColor: isSelected ? `${temp.theme.primaryColor}10` : 'white',
                          }}
                          className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 transition-all cursor-pointer shadow-sm hover:scale-[1.03] active:scale-[0.98] ${
                            isSelected ? 'shadow-md' : 'border-slate-100 hover:border-slate-200'
                          }`}
                        >
                          <span className="text-2xl mb-1">{temp.icon}</span>
                          <span className="text-[11px] font-black text-slate-700 text-center">{temp.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {occasion === 'anniversary' && (
                  <div className="md:col-span-2 flex flex-col gap-1.5 animate-fade-in">
                    <label htmlFor="years-together-input" className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                      Years Together (Optional)
                    </label>
                    <input
                      id="years-together-input"
                      type="number"
                      placeholder="e.g. 5, 10, 25"
                      value={yearsTogether}
                      onChange={(e) => setYearsTogether(e.target.value ? parseInt(e.target.value) : '')}
                      min={1}
                      className="w-full bg-white border-2 border-pink-100/80 rounded-2xl px-5 py-3 text-slate-800 font-bold focus:outline-none focus:border-pink-300 shadow-sm transition-colors text-sm"
                    />
                  </div>
                )}

                {occasion === 'custom' && (
                  <div className="md:col-span-2 flex flex-col gap-1.5 animate-fade-in">
                    <label htmlFor="custom-label-input" className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                      What are you celebrating? (Required for custom)
                    </label>
                    <input
                      id="custom-label-input"
                      type="text"
                      placeholder="e.g. Graduation, Promotion, New Home"
                      value={customLabel}
                      onChange={(e) => setCustomLabel(e.target.value)}
                      maxLength={30}
                      className="w-full bg-white border-2 border-pink-100/80 rounded-2xl px-5 py-3 text-slate-800 font-bold focus:outline-none focus:border-pink-300 shadow-sm transition-colors text-sm"
                    />
                  </div>
                )}

                {/* Recipient Name */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="recipient-name-input" className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                    Recipient Name (Required)
                  </label>
                  <input
                    id="recipient-name-input"
                    type="text"
                    required
                    placeholder="Friend's Name"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    maxLength={25}
                    className="w-full bg-white border-2 border-pink-100/80 rounded-2xl px-5 py-3 text-slate-800 font-bold focus:outline-none focus:border-pink-300 shadow-sm transition-colors text-sm"
                  />
                </div>

                {/* From Name */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="from-name-input" className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                    From Whom? (Required)
                  </label>
                  <input
                    id="from-name-input"
                    type="text"
                    required
                    placeholder="Your Name / Team"
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    maxLength={25}
                    className="w-full bg-white border-2 border-pink-100/80 rounded-2xl px-5 py-3 text-slate-800 font-bold focus:outline-none focus:border-pink-300 shadow-sm transition-colors text-sm"
                  />
                </div>

                {/* Theme Selector */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="theme-select" className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                    Card Mood/Theme
                  </label>
                  <select
                    id="theme-select"
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    className="w-full bg-white border-2 border-pink-100/80 rounded-2xl px-5 py-3 text-slate-800 font-bold focus:outline-none focus:border-pink-300 shadow-sm transition-colors text-sm"
                  >
                    <option value="sweet">Sweet & Tender 🌸</option>
                    <option value="funny">Funny & Goofy 🤪</option>
                    <option value="emotional">Emotional & Nostalgic ❤️</option>
                    <option value="classy">Classy & Elegant ✨</option>
                    <option value="cute">Cute & Playful 🧸</option>
                  </select>
                </div>

                {/* Event Date (Optional) */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="event-date-input" className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                    {occasion === 'birthday' ? 'Birthday Date' : 'Celebration Date'} (Optional)
                  </label>
                  <input
                    id="event-date-input"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full bg-white border-2 border-pink-100/80 rounded-2xl px-5 py-3 text-slate-800 font-bold focus:outline-none focus:border-pink-300 shadow-sm transition-colors text-sm"
                  />
                </div>

                {/* Color Pickers */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="primary-color" className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                    Primary Branding Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="primary-color"
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-12 h-11 border border-pink-100 rounded-xl cursor-pointer p-1 bg-white focus:outline-none"
                    />
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="flex-1 bg-white border-2 border-pink-100/80 rounded-2xl px-4 py-2.5 text-slate-800 font-mono text-xs focus:outline-none focus:border-pink-300"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="accent-color" className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                    Accent Branding Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="accent-color"
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-12 h-11 border border-pink-100 rounded-xl cursor-pointer p-1 bg-white focus:outline-none"
                    />
                    <input
                      type="text"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="flex-1 bg-white border-2 border-pink-100/80 rounded-2xl px-4 py-2.5 text-slate-800 font-mono text-xs focus:outline-none focus:border-pink-300"
                    />
                  </div>
                </div>

              </div>

              {/* Message */}
              <div className="flex flex-col gap-1.5 w-full mt-2">
                <label htmlFor="wishes-message-textarea" className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                  Heartfelt Main Message (Required)
                </label>
                <textarea
                  id="wishes-message-textarea"
                  required
                  rows={5}
                  placeholder={occasionTemplates[occasion as OccasionKey]?.messageStarter || "Write your beautiful message here..."}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-white border-2 border-pink-100/80 rounded-2xl px-5 py-4 text-slate-800 font-medium focus:outline-none focus:border-pink-300 shadow-sm transition-colors text-sm"
                />
              </div>

              <h3 className="font-sans text-xs font-black tracking-wider uppercase text-slate-400 border-b border-rose-100 pb-3 mt-6 -mb-1 block">
                2. Story Hero & Background Vibes
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                
                {/* Cover Photo Drag-drop */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                    Recipient Spotlight Photo (Cover)
                  </span>
                  
                  <input
                    type="file"
                    ref={fileInputCoverRef}
                    onChange={handleCoverSelect}
                    accept="image/*"
                    className="hidden"
                  />

                  <div 
                    onClick={() => fileInputCoverRef.current?.click()}
                    className={`aspect-video w-full rounded-2xl border-2 border-dashed border-pink-200 bg-white/40 hover:bg-white/70 hover:border-pink-400 transition-all flex flex-col items-center justify-center p-4 text-center cursor-pointer relative overflow-hidden`}
                  >
                    {coverPhotoUrl ? (
                      <>
                        <img 
                          src={coverPhotoUrl.startsWith('blob:') ? coverPhotoUrl : coverPhotoUrl} 
                          alt="Cover preview" 
                          className="w-full h-full object-cover absolute inset-0"
                        />
                        <div className="absolute inset-0 bg-slate-950/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold uppercase tracking-widest gap-1.5">
                          <UploadCloud size={14} />
                          Change Photo
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5">
                        <UploadCloud size={24} className="text-pink-400 animate-bounce" style={{ animationDuration: '3s' }} />
                        <span className="text-xs font-bold text-slate-600">Spotlight Cover Photo</span>
                        <span className="text-[9px] text-slate-400 font-medium uppercase">PNG, JPG or WEBP (Max 5MB)</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Optional Music Upload */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                    Background Chimes / Music
                  </span>
                  
                  <input
                    type="file"
                    ref={fileInputMusicRef}
                    onChange={handleMusicSelect}
                    accept="audio/*"
                    className="hidden"
                  />

                  <div 
                    onClick={() => fileInputMusicRef.current?.click()}
                    className="aspect-video w-full rounded-2xl border-2 border-dashed border-pink-200 bg-white/40 hover:bg-white/70 hover:border-pink-400 transition-all flex flex-col items-center justify-center p-4 text-center cursor-pointer"
                  >
                    <Music size={24} className="text-pink-400 mb-1" />
                    {musicUrl ? (
                      <div className="flex flex-col items-center gap-1 px-4">
                        <span className="text-xs font-bold text-slate-700 truncate max-w-[200px]">
                          🎵 {musicFile ? musicFile.name : 'Vibe Music Configured'}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setMusicFile(null);
                            setMusicUrl(null);
                          }}
                          className="text-[10px] text-red-500 font-bold uppercase tracking-widest mt-1 hover:underline focus:outline-none"
                        >
                          Remove Audio
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-600">Upload Background Audio</span>
                        <span className="text-[9px] text-slate-400 font-medium uppercase">Optional MP3 / WAV chimes</span>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              <h3 className="font-sans text-xs font-black tracking-wider uppercase text-slate-400 border-b border-rose-100 pb-3 mt-6 -mb-1 block">
                3. Story memories Gallery (Drag-drop Multi photo)
              </h3>

              {/* Gallery Multi Uploader */}
              <div className="flex flex-col gap-4 w-full">
                <input
                  type="file"
                  multiple
                  ref={fileInputGalleryRef}
                  onChange={handleGalleryAdd}
                  accept="image/*"
                  className="hidden"
                />

                <div 
                  onClick={() => fileInputGalleryRef.current?.click()}
                  className="w-full py-6 border-2 border-dashed border-pink-200 bg-white/40 hover:bg-white/70 hover:border-pink-400 transition-all flex flex-col items-center justify-center rounded-2xl text-center cursor-pointer gap-1.5"
                >
                  <ImageIcon size={28} className="text-pink-400 animate-pulse" />
                  <span className="text-xs font-bold text-slate-600">Upload Polaroid Memory Photos</span>
                  <span className="text-[9px] text-slate-400 font-medium uppercase">Select multiple images to create your memory reel</span>
                </div>

                {/* Uploaded List */}
                {gallery.length > 0 && (
                  <div className="flex flex-col gap-3 w-full mt-2">
                    <span className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                      Memory Polaroid List ({gallery.length}) &mdash; Reorderable
                    </span>

                    <div className="flex flex-col gap-3">
                      {gallery.map((photo, index) => (
                        <div
                          key={photo.tempId}
                          className="bg-white border border-pink-100/60 rounded-2xl p-3 flex flex-col sm:flex-row items-center gap-4 shadow-sm group"
                        >
                          {/* Image Box */}
                          <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-slate-900 border border-slate-100">
                            <img src={photo.url} alt="Gallery item" className="w-full h-full object-cover" />
                          </div>

                          {/* Info Inputs */}
                          <div className="flex-1 flex flex-col gap-1 w-full">
                            <label className="text-[9px] font-sans font-extrabold text-slate-400 uppercase tracking-widest">
                              Polaroid Caption
                            </label>
                            <input
                              type="text"
                              value={photo.caption}
                              onChange={(e) => handleCaptionChange(photo.tempId, e.target.value)}
                              placeholder="Describe this beautiful moment..."
                              className="w-full bg-slate-50 border border-pink-50 rounded-xl px-4 py-2 text-xs font-semibold focus:outline-none focus:border-pink-200 transition-colors text-slate-700"
                            />
                          </div>

                          {/* Reordering / Delete Actions */}
                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                            
                            {/* Reorder Buttons */}
                            <button
                              type="button"
                              onClick={() => movePhoto(index, 'up')}
                              disabled={index === 0}
                              className={`p-2 rounded-lg border transition-colors ${
                                index === 0 
                                  ? 'border-slate-100 text-slate-300 cursor-not-allowed'
                                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <MoveUp size={11} />
                            </button>

                            <button
                              type="button"
                              onClick={() => movePhoto(index, 'down')}
                              disabled={index === gallery.length - 1}
                              className={`p-2 rounded-lg border transition-colors ${
                                index === gallery.length - 1
                                  ? 'border-slate-100 text-slate-300 cursor-not-allowed'
                                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <MoveDown size={11} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRemoveGallery(photo.tempId, photo.id)}
                              className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-100 rounded-lg transition-colors focus:outline-none ml-2"
                            >
                              <Trash2 size={11} />
                            </button>

                          </div>

                        </div>
                      ))}
                    </div>

                  </div>
                )}

              </div>

            </div>

            {/* Editor Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full justify-end">
              <Link
                to="/dashboard"
                className="w-full sm:w-auto px-6 py-4 bg-white text-slate-700 font-bold text-xs uppercase tracking-widest border border-slate-200 rounded-2xl shadow-md text-center hover:bg-slate-50 transition-colors"
              >
                Cancel Changes
              </Link>
              
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-pink-200 hover:scale-105 active:scale-98 transition-all disabled:opacity-60 flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none"
              >
                {saving ? (
                  <span>Saving details... ⏳</span>
                ) : (
                  <>
                    <Save size={14} />
                    <span>Save Card Surprise</span>
                  </>
                )}
              </button>
            </div>

          </form>
        )}

      </main>

      {/* Toast popup */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: null, type: 'success' })}
      />

      {/* Footer */}
      <footer className="w-full bg-white/20 border-t border-white/10 backdrop-blur-sm py-6 text-center mt-12">
        <p className="text-[10px] font-mono font-medium text-stone-500 tracking-wider">
          Wishes Hub &copy; {new Date().getFullYear()} &bull; Premium Card Creator
        </p>
      </footer>

    </div>
  );
}
