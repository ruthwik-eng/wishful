import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { WishDataProvider, useWishData, WishNote } from '../context/WishDataContext';
import { playBirthdaySong, playAmbientChimes, stopAllAudio } from '../utils/audio';
import { 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Heart, 
  Send,
  MessageSquare,
  Gift
} from 'lucide-react';
import { getOccasionTemplate } from '../config/occasionTemplates';

// Sub-components
import ConfettiCanvas from '../components/ConfettiCanvas';
import FloatingBackground from '../components/FloatingBackground';
import PhotoFrame from '../components/PhotoFrame';
import CenterpieceChapter from '../components/CenterpieceChapter';
import Toast from '../components/Toast';

// Theme configuration mapping for recipient views
const themeStyles: Record<string, {
  tagline: string;
  quote: string;
  signature: string;
  gradient: string;
}> = {
  sweet: {
    tagline: "Celebrate big, smile wide 🌸",
    quote: "“A day made just for you, filled with sweet moments and beautiful surprises.”",
    signature: "With love & sweet thoughts",
    gradient: "from-rose-100 via-pink-100 to-amber-100"
  },
  funny: {
    tagline: "Aging like fine cheese (smelly but classy) 🤪",
    quote: "“May your heart be full and your cake be bigger than your problems! 🍰”",
    signature: "Your favorite instigator",
    gradient: "from-amber-100 via-yellow-100 to-rose-100"
  },
  emotional: {
    tagline: "You’re truly special ❤️",
    quote: "“You are deeply loved, and the world is a far more beautiful place with you in it.”",
    signature: "From the bottom of my heart",
    gradient: "from-pink-100 via-rose-150 to-indigo-100"
  },
  classy: {
    tagline: "May your year shine brightly ✨",
    quote: "“To a life well-lived, a heart well-loved, and another brilliant year of endless elegance.”",
    signature: "Sincerely & with distinguished regard",
    gradient: "from-slate-100 via-zinc-100 to-amber-50"
  },
  cute: {
    tagline: "Wishing you happiness today and always 🧸",
    quote: "“Sprinkles, sunshine, fuzzy socks, and warm wishes meant to make your nose wiggle!”",
    signature: "Hugs & high fives",
    gradient: "from-pink-100 via-yellow-50 to-cyan-100"
  }
};

function WishViewContent() {
  const { wish, photos, notes, loading, error, addNote } = useWishData();
  
  // Interactive / Audio states
  const [confettiCount, setConfettiCount] = useState<number>(0);
  const [confettiType, setConfettiType] = useState<'fountain' | 'explosion' | 'side'>('explosion');
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [activeNote, setActiveNote] = useState<string>('');
  const [toast, setToast] = useState<{ message: string | null; type: 'success' | 'info' | 'sparkle' }>({
    message: null,
    type: 'success'
  });

  // Guestbook form states
  const [guestName, setGuestName] = useState('');
  const [guestMessage, setGuestMessage] = useState('');
  const [honeypot, setHoneypot] = useState(''); // honeypot spam protection
  const [sendingNote, setSendingNote] = useState(false);
  const [isOpened, setIsOpened] = useState<boolean>(false);

  // Custom Audio element ref (for uploaded files)
  const customAudioRef = useRef<HTMLAudioElement | null>(null);

  // Audio Cleanup
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [wish?.music_path]);

  const stopAudio = () => {
    stopAllAudio();
    if (customAudioRef.current) {
      customAudioRef.current.pause();
      customAudioRef.current = null;
    }
    setIsAudioPlaying(false);
    setActiveNote('');
  };

  const playAudio = () => {
    if (!wish) return;

    if (wish.music_path) {
      // Play creator uploaded audio track
      const audio = new Audio(wish.music_path);
      audio.loop = true;
      audio.volume = 0.5;
      customAudioRef.current = audio;
      
      audio.play().then(() => {
        setIsAudioPlaying(true);
        setToast({ message: "🎵 Playing custom background chimes! 🔊", type: 'sparkle' });
      }).catch((err) => {
        console.error('Audio playback failed:', err);
        setIsAudioPlaying(false);
        setToast({ message: "Click again to play background vibes.", type: 'info' });
      });
    } else {
      // Fallback to built-in chimes synth
      setToast({ message: "🎵 Playing chime box vibes! Volume up! 🔊", type: 'sparkle' });
      setIsAudioPlaying(true);
      
      const isBirthday = wish.occasion === 'birthday';
      const playFn = isBirthday ? playBirthdaySong : playAmbientChimes;
      
      const success = playFn(
        (noteName, active) => {
          if (active) {
            setActiveNote(noteName);
          }
        },
        () => {
          setIsAudioPlaying(false);
          setActiveNote('');
          setToast({ message: "✨ Song completed! Hope you enjoyed the chimes! 🌠", type: 'success' });
        }
      );

      if (!success) {
        setIsAudioPlaying(false);
        setToast({ message: "Unable to play audio. Unmute or click again to retry.", type: 'info' });
      }
    }
  };

  const togglePlayAudio = () => {
    if (isAudioPlaying) {
      stopAudio();
      setToast({ message: "Vibes muted 🔕", type: 'info' });
    } else {
      playAudio();
    }
  };

  const triggerConfetti = (type: 'fountain' | 'explosion' | 'side' = 'explosion') => {
    setConfettiType(type);
    setConfettiCount((prev) => prev + 1);
  };

  const handleManualCelebrate = () => {
    triggerConfetti('fountain');
    const isBirthday = !wish || wish.occasion === 'birthday';
    const occasionTemplate = getOccasionTemplate(wish?.occasion);
    const celebrationMsg = isBirthday 
      ? "🎉 Celebrating you! Have a beautiful birthday! 🍰"
      : `🎉 Celebrating you on this special ${occasionTemplate.label}! 🌸`;
    setToast({ message: celebrationMsg, type: 'sparkle' });
  };

  const handleGuestbookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestMessage.trim()) return;

    // Honeypot validation (bots will fill this hidden input field)
    if (honeypot.trim()) {
      console.warn('Spam submission blocked');
      // Silently ignore or show fake success
      setGuestName('');
      setGuestMessage('');
      return;
    }

    try {
      setSendingNote(true);
      const success = await addNote(guestName, guestMessage);
      if (success) {
        setGuestName('');
        setGuestMessage('');
        setToast({ message: '✨ Guestbook note added successfully! 📋', type: 'success' });
      } else {
        setToast({ message: 'Failed to post note. Please try again.', type: 'info' });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSendingNote(false);
    }
  };

  // 1. Loading State
  if (loading) {
    return (
      <div className="min-h-dynamic-screen w-full bg-gradient-to-tr from-rose-100 via-pink-100 to-amber-100 flex flex-col items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full border-4 border-pink-200 border-t-pink-500 animate-spin mb-2" />
          <span className="font-display text-lg font-black text-slate-700 tracking-wider uppercase">Loading Surprise...</span>
          <span className="text-[10px] text-slate-450 uppercase font-mono font-medium">Baking dynamic elements</span>
        </div>
      </div>
    );
  }

  // 2. Error / Not Found State
  if (error || !wish) {
    return (
      <div className="min-h-dynamic-screen w-full bg-gradient-to-tr from-rose-100 via-pink-100 to-amber-100 flex flex-col items-center justify-center p-6 text-center select-none">
        <div className="w-full max-w-md bg-white/60 backdrop-blur-xl border border-white rounded-[40px] p-8 sm:p-10 shadow-2xl flex flex-col items-center">
          <div className="text-6xl mb-5 animate-bounce">🎈</div>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-800 uppercase tracking-tight mb-2">
            Link Not Available 
          </h2>
          <p className="text-xs text-slate-500 font-sans leading-relaxed max-w-xs mb-6">
            This birthday surprise might have ended, been unpublished, or is no longer hosted here. Check with your friend to create a new one!
          </p>
          <Link
            to="/login"
            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-widest rounded-2xl shadow-lg transition-transform hover:scale-103 cursor-pointer"
          >
            Create Your Own
          </Link>
        </div>
      </div>
    );
  }

  // Loaded successfully
  const displayName = wish.recipient_name;
  const activeTheme = themeStyles[wish.theme] || themeStyles.sweet;

  // Custom colors injection for visual customizations
  const primaryThemeColor = wish.primary_color || '#ec4899';
  const accentThemeColor = wish.accent_color || '#be185d';

  const occasionTemplate = getOccasionTemplate(wish.occasion);
  const revealText = occasionTemplate.copy.reveal(displayName, wish.occasion_meta);
  const headlineText = occasionTemplate.copy.centerpieceHeadline(displayName, wish.occasion_meta);
  const subtextText = occasionTemplate.copy.centerpieceSubtext;

  // Unopened Splash Screen (bypasses browser autoplay policies elegantly)
  if (!isOpened) {
    return (
      <div 
        className={`min-h-dynamic-screen w-full relative bg-gradient-to-tr ${activeTheme.gradient} text-neutral-800 flex flex-col items-center justify-center p-6 text-center select-none z-50`}
      >
        <FloatingBackground />
        
        <div className="w-full max-w-md bg-white/60 backdrop-blur-xl border border-white rounded-[40px] p-8 sm:p-12 shadow-2xl flex flex-col items-center gap-6 relative overflow-hidden transition-all duration-500 hover:shadow-2xl">
          {/* Animated Gift Box Icon */}
          <div className="w-24 h-24 rounded-full bg-pink-50 border border-pink-100 flex items-center justify-center shadow-lg animate-bounce duration-1000 relative">
            <Gift className="w-12 h-12 text-pink-500" />
            <div className="absolute inset-0 rounded-full border-4 border-pink-300 animate-ping opacity-25" />
          </div>

          <div className="flex flex-col gap-2">
            <span className="inline-block px-3 py-1 bg-pink-100 text-pink-600 text-[10px] font-black uppercase tracking-[0.3em] rounded-full self-center">
              Special Surprise
            </span>
            <h1 
              style={{ color: primaryThemeColor }}
              className="font-display text-3xl sm:text-4xl font-black tracking-tight uppercase mt-2"
            >
              For {displayName} 💌
            </h1>
            <p className="text-xs text-slate-500 font-sans leading-relaxed max-w-xs mt-1">
              Someone has crafted a magical {occasionTemplate.label.toLowerCase()} surprise for you! Turn up your volume.
            </p>
          </div>

          <button
            onClick={() => {
              setIsOpened(true);
              playAudio();
              triggerConfetti('explosion');
            }}
            style={{ backgroundColor: primaryThemeColor }}
            className="w-full py-4 text-white text-xs font-bold uppercase tracking-widest rounded-2xl shadow-lg hover:scale-105 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer focus:outline-none"
          >
            <Sparkles size={14} />
            <span>Open Surprise ✨</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`min-h-dynamic-screen w-full relative bg-gradient-to-tr ${activeTheme.gradient} text-neutral-800 flex flex-col justify-between overflow-x-hidden`}
    >
      {/* Background Floats (Translucent Balloons, Stars, Hearts) */}
      <FloatingBackground />

      {/* Physics Confetti Canvas */}
      <ConfettiCanvas triggerCount={confettiCount} burstType={confettiType} />

      {/* Glass Header */}
      <header className="sticky top-0 w-full z-40 bg-white/50 backdrop-blur-xl border-b border-rose-100/60 px-6 sm:px-10 pt-[calc(1.25rem+env(safe-area-inset-top,0px))] pb-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md shadow-pink-100">
            <span className="text-pink-500 text-lg">🎉</span>
          </div>
          <div>
            <span className="font-sans font-extrabold text-sm tracking-[0.25em] uppercase text-slate-800">Wishes Hub</span>
            <span className="text-[9px] block font-sans font-medium text-pink-600/80 -mt-0.5 uppercase tracking-widest">Surprise view</span>
          </div>
        </div>

        {/* Music Player */}
        <div className="flex items-center gap-3">
          {isAudioPlaying && !wish.music_path && activeNote && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 bg-pink-50 border border-pink-150 text-pink-600 rounded-full font-mono text-[10px] font-black animate-bounce shadow-sm">
              CHIME: {activeNote}
            </span>
          )}

          <button
            onClick={togglePlayAudio}
            style={{ 
              backgroundColor: isAudioPlaying ? primaryThemeColor : 'white',
              color: isAudioPlaying ? 'white' : accentThemeColor,
              borderColor: isAudioPlaying ? primaryThemeColor : '#ffe4e6'
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-[11px] tracking-widest uppercase shadow-md border cursor-pointer select-none transition-all duration-300 focus:outline-none hover:scale-103"
          >
            {isAudioPlaying ? (
              <>
                <Volume2 size={14} className="animate-bounce" />
                <span>MUSIC ON</span>
              </>
            ) : (
              <>
                <VolumeX size={14} />
                <span>PLAY MUSIC</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Recipient View Layout */}
      <main className="max-w-6xl mx-auto px-6 sm:px-10 py-10 w-full z-10 flex-grow flex flex-col gap-8">
        
        {/* HERO REVEAL SECTION */}
        <section className="relative overflow-hidden bg-white/60 backdrop-blur-xl rounded-[40px] p-8 sm:p-10 border border-white shadow-2xl flex flex-col items-start text-left w-full">
          <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl from-pink-500 to-rose-500 text-white flex items-center justify-center font-sans text-[9px] font-black uppercase tracking-widest rotate-45 translate-x-10 translate-y-[-10px] shadow-sm select-none">
            CELEBRATE
          </div>
          
          <div className="mb-4">
            <span className="inline-block px-3 py-1 bg-pink-100 text-pink-600 text-[10px] font-black uppercase tracking-[0.3em] rounded-full">Surprise Card</span>
          </div>

          <h1 
            style={{ color: primaryThemeColor }}
            className="font-display text-[clamp(2rem,6vw,4rem)] sm:text-6xl font-black leading-[1.0] tracking-tighter mb-6 italic uppercase"
          >
            {revealText} ✨
          </h1>
          
          <p className="font-sans text-slate-500 text-base sm:text-lg leading-relaxed max-w-xl mb-8">
            A beautiful, fully custom surprise greeting has been crafted for you. Go down memory lane, interact with the centerpiece, and read your personal letter!
          </p>

          <button
            onClick={handleManualCelebrate}
            style={{ backgroundColor: primaryThemeColor }}
            className="px-6 py-3 text-white text-xs font-bold uppercase tracking-widest rounded-2xl shadow-lg hover:scale-105 active:scale-98 transition-transform flex items-center gap-2 cursor-pointer focus:outline-none"
          >
            <Sparkles size={14} />
            BAKE MAGIC
          </button>
        </section>

        {/* INTERACTIVE OCCASION CENTERPIECE */}
        <CenterpieceChapter
          centerpieceType={occasionTemplate.centerpiece}
          recipientName={displayName}
          headline={headlineText}
          subtext={subtextText}
          triggerConfetti={triggerConfetti}
          primaryColor={primaryThemeColor}
          accentColor={accentThemeColor}
          occasionMeta={wish.occasion_meta}
        />

        {/* BENTO GRID */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start w-full">
          
          {/* COLUMN 1: Profile & Memories (Polaroids) */}
          <div id="memories-gallery" className="xl:col-span-4 w-full flex flex-col gap-8">
            <PhotoFrame customName={displayName} />
          </div>

          {/* COLUMN 2: Card Letter & Live Guestbook */}
          <div className="xl:col-span-8 w-full flex flex-col gap-8">
            
            {/* Heartfelt Wishes Card Letter */}
            <section className="bg-white/60 backdrop-blur-xl rounded-[40px] p-8 border border-white shadow-2xl flex flex-col gap-6 relative overflow-hidden">
              <div className="flex flex-col gap-1 border-b border-rose-100 pb-5">
                <span className="inline-block px-3 py-1 bg-pink-100 text-pink-600 text-[9px] font-black uppercase tracking-[0.25em] rounded-full self-start">Card Letter</span>
                <h3 className="font-sans text-xs font-black tracking-wider uppercase text-slate-400">
                  Inside Your {occasionTemplate.label} Envelope
                </h3>
              </div>

              {/* Simulated Card */}
              <div className="bg-white/85 border border-pink-100/50 rounded-[32px] p-8 sm:p-10 shadow-lg relative flex flex-col items-center justify-center min-h-[220px]">
                
                <span className="bg-pink-100 text-pink-600 text-[10px] font-black uppercase tracking-[0.2em] px-3.5 py-1.5 rounded-full mb-6 border border-pink-200/50 shadow-sm">
                  💌 {activeTheme.tagline}
                </span>

                <blockquote className="font-display italic text-slate-800 text-xl sm:text-2xl text-center leading-relaxed tracking-tight font-black px-4 mb-5 max-w-xl z-10">
                  &ldquo;{activeTheme.quote}&rdquo;
                </blockquote>

                <p className="font-sans text-slate-500 text-center leading-relaxed text-sm max-w-xl z-10 select-text px-2 sm:px-6">
                  {wish.message}
                </p>

                <div className="mt-8 border-t border-slate-100 pt-5 w-full max-w-md text-center flex flex-col items-center justify-between sm:flex-row z-10">
                  <div className="text-left">
                    <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">{occasionTemplate.copy.letterSignoffLabel}</p>
                    <p className="text-xs font-bold text-slate-900 uppercase tracking-tighter mt-0.5">
                      &mdash; {wish.from_name}
                    </p>
                  </div>
                  <button 
                    onClick={handleManualCelebrate}
                    style={{ backgroundColor: primaryThemeColor }}
                    className="mt-4 sm:mt-0 px-6 py-2.5 text-white text-[11px] font-bold uppercase tracking-widest rounded-2xl shadow-lg hover:scale-105 transition-transform"
                  >
                    BAKE MAGIC
                  </button>
                </div>

              </div>
            </section>

            {/* Live Guestbook Section */}
            <section className="bg-white/60 backdrop-blur-xl rounded-[40px] p-8 border border-white shadow-2xl flex flex-col gap-6">
              
              <div className="flex flex-col gap-1 border-b border-rose-100 pb-5">
                <span className="inline-block px-3 py-1 bg-pink-100 text-pink-600 text-[9px] font-black uppercase tracking-[0.25em] rounded-full self-start">Guestbook</span>
                <h3 className="font-sans text-xs font-black tracking-wider uppercase text-slate-400">
                  Leave a Message
                </h3>
              </div>

              {/* Feed of Notes */}
              <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto pr-1">
                {notes.length === 0 ? (
                  <p className="text-xs text-slate-400 italic text-center py-6">
                    No messages yet! Be the first to leave a warm note.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {notes.map((noteItem) => (
                      <div 
                        key={noteItem.id} 
                        className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm flex flex-col justify-between gap-3 transform hover:scale-[1.02] transition-transform duration-200"
                      >
                        <p className="text-xs text-slate-600 font-medium italic leading-relaxed">
                          &ldquo;{noteItem.note}&rdquo;
                        </p>
                        <div className="flex items-center justify-between border-t border-slate-50 pt-2 text-[9px] font-bold text-slate-450 uppercase">
                          <span>👤 {noteItem.author_name}</span>
                          <span>🕒 {new Date(noteItem.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Form Input */}
              <form onSubmit={handleGuestbookSubmit} className="flex flex-col gap-4 border-t border-rose-100 pt-5 w-full">
                
                {/* Honeypot hidden block */}
                <input
                  type="text"
                  name="fullname_verification_field"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
                  
                  {/* Name field */}
                  <div className="flex flex-col gap-1 md:col-span-1">
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      maxLength={30}
                      className="w-full bg-white border border-pink-100 rounded-2xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-pink-200 text-slate-700 transition-colors"
                    />
                  </div>

                  {/* Message field */}
                  <div className="flex flex-col gap-1 md:col-span-2 relative">
                    <input
                      type="text"
                      required
                      placeholder={`Write a sweet note for ${displayName}... (Max 300 chars)`}
                      value={guestMessage}
                      onChange={(e) => setGuestMessage(e.target.value)}
                      maxLength={300}
                      className="w-full bg-white border border-pink-100 rounded-2xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-pink-200 text-slate-700 transition-colors pr-12"
                    />
                    <button
                      type="submit"
                      disabled={sendingNote}
                      style={{ color: primaryThemeColor }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-slate-50 rounded-full transition-colors cursor-pointer disabled:opacity-50"
                      title="Post note"
                    >
                      <Send size={14} />
                    </button>
                  </div>

                </div>
              </form>

            </section>

          </div>

        </div>

      </main>

      {/* Styled Toast Popup */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: null, type: 'success' })}
      />

      {/* Footer */}
      <footer className="w-full bg-white/20 border-t border-white/10 backdrop-blur-sm pt-8 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] px-6 text-center mt-12 flex flex-col items-center gap-2">
        <div className="flex items-center gap-1 text-rose-600/80 font-semibold text-xs font-handwritten text-xl">
          <span>Made with</span>
          <Heart size={16} className="fill-rose-500 text-rose-500 animate-pulse mt-0.5" />
          <span>just for you</span>
        </div>
        <p className="text-[10px] font-mono font-medium text-stone-500 tracking-wider">
          Wishes Hub &copy; {new Date().getFullYear()} &bull; Send a Smile Today
        </p>
      </footer>

    </div>
  );
}

export default function RecipientView() {
  const { slug } = useParams<{ slug: string }>();

  return (
    <WishDataProvider slug={slug || ''}>
      <WishViewContent />
    </WishDataProvider>
  );
}
