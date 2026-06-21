import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { auth } from '../lib/firebase';
import { Wish } from '../context/WishDataContext';
import { 
  Plus, 
  Share2, 
  Copy, 
  Edit3, 
  Trash2, 
  LogOut, 
  Globe, 
  Lock, 
  Sparkles, 
  ExternalLink,
  Check,
  Send
} from 'lucide-react';
import Toast from '../components/Toast';
import { getOccasionTemplate } from '../config/occasionTemplates';

export default function Dashboard() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string | null; type: 'success' | 'info' | 'sparkle' }>({
    message: null,
    type: 'success',
  });
  const navigate = useNavigate();

  const fetchWishes = async () => {
    try {
      setLoading(true);
      const currentUser = auth.currentUser;
      if (!currentUser) {
        navigate('/login');
        return;
      }
      setUserEmail(currentUser.email || null);

      const { data, error } = await supabase
        .from('wishes')
        .select('*')
        .eq('creator_id', currentUser.uid)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWishes(data || []);
    } catch (err: any) {
      console.error('Error loading wishes:', err);
      setToast({ message: 'Failed to load wishes: ' + err.message, type: 'info' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishes();
  }, [navigate]);

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  const handleTogglePublish = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('wishes')
        .update({ is_published: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      
      setWishes(wishes.map(w => w.id === id ? { ...w, is_published: !currentStatus } : w));
      setToast({
        message: `Wish card is now ${!currentStatus ? 'Published 🌐' : 'Unpublished 🔒'}!`,
        type: 'success'
      });
    } catch (err: any) {
      console.error('Error toggling status:', err);
      setToast({ message: 'Failed to update status: ' + err.message, type: 'info' });
    }
  };

  const handleDeleteWish = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this wish card? This cannot be undone.')) return;

    try {
      const { error } = await supabase
        .from('wishes')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setWishes(wishes.filter(w => w.id !== id));
      setToast({ message: 'Wish surprise successfully deleted! 🗑️', type: 'success' });
    } catch (err: any) {
      console.error('Error deleting wish:', err);
      setToast({ message: 'Failed to delete wish: ' + err.message, type: 'info' });
    }
  };

  const getShareUrl = (slug: string) => {
    return `${window.location.origin}/w/${slug}`;
  };

  const handleCopyLink = (slug: string, id: string, recipientName: string, occasion?: string) => {
    const url = getShareUrl(slug);
    const template = getOccasionTemplate(occasion);
    const occasionLabel = template.label;
    if (navigator.share) {
      navigator.share({
        title: `${occasionLabel} Surprise for ${recipientName}! ${template.icon}✨`,
        text: `Open this magical surprise card I created!`,
        url: url
      }).catch((err) => {
        if (err.name !== 'AbortError') {
          navigator.clipboard.writeText(url).then(() => {
            setToast({ message: '💝 Link copied to clipboard!', type: 'sparkle' });
          });
        }
      });
    } else {
      navigator.clipboard.writeText(url)
        .then(() => {
          setCopiedId(id);
          setToast({ message: '💝 Public sharing link copied to clipboard!', type: 'sparkle' });
          setTimeout(() => setCopiedId(null), 2000);
        })
        .catch(() => {
          setToast({ message: 'Failed to copy link.', type: 'info' });
        });
    }
  };

  const handleWhatsAppShare = (slug: string, recipientName: string, occasion?: string) => {
    const url = getShareUrl(slug);
    const template = getOccasionTemplate(occasion);
    const text = encodeURIComponent(
      `Check out this magical surprise I created for you, ${recipientName}! ${template.icon}✨\n\nOpen it here: ${url}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="min-h-dynamic-screen w-full relative bg-gradient-to-tr from-rose-100 via-pink-100 to-amber-100 text-neutral-800 flex flex-col justify-between overflow-x-hidden pb-safe pt-safe">
      
      {/* Header */}
      <header className="sticky top-0 w-full z-40 bg-white/50 backdrop-blur-xl border-b border-rose-100/60 px-6 sm:px-10 py-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md shadow-pink-100">
            <span className="text-pink-500 text-lg">🎉</span>
          </div>
          <div>
            <span className="font-sans font-extrabold text-sm tracking-[0.25em] uppercase text-slate-800">Wishes Hub</span>
            <span className="text-[9px] block font-sans font-medium text-pink-600/80 -mt-0.5 uppercase tracking-widest">Creator Dashboard</span>
          </div>
        </div>

        {/* User Info & Actions */}
        <div className="flex items-center gap-3">
          {userEmail && (
            <span className="hidden md:inline-block px-3.5 py-1.5 bg-slate-900/5 text-slate-700 text-xs font-semibold rounded-full max-w-[200px] truncate">
              👤 {userEmail}
            </span>
          )}
          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-2.5 bg-white text-rose-600 border border-rose-100 hover:bg-rose-50 rounded-full shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer focus:outline-none"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 sm:px-10 py-10 w-full flex-grow flex flex-col gap-8">
        
        {/* Welcome Callout */}
        <div className="bg-white/60 backdrop-blur-xl border border-white rounded-[40px] p-8 sm:p-10 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl from-pink-500 to-rose-500 text-white flex items-center justify-center font-sans text-[9px] font-black uppercase tracking-widest rotate-45 translate-x-10 translate-y-[-10px] shadow-sm select-none">
            CREATOR
          </div>

          <div className="flex flex-col gap-1.5 max-w-xl">
            <div className="mb-2">
              <span className="inline-block px-3 py-1 bg-pink-100 text-pink-600 text-[10px] font-black uppercase tracking-[0.3em] rounded-full">Dashboard</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-black text-slate-800 uppercase tracking-tight">
              Manage Your Surprise Cards ✨
            </h1>
            <p className="font-sans text-slate-500 text-sm leading-relaxed">
              Create unique, personalized dynamic storytelling cards for all occasions. Share them securely via WhatsApp or direct links.
            </p>
          </div>

          <Link
            to="/create"
            className="shrink-0 px-6 py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold uppercase tracking-widest rounded-2xl shadow-xl shadow-pink-200 hover:scale-105 active:scale-98 transition-all flex items-center gap-2 cursor-pointer focus:outline-none"
          >
            <Plus size={16} />
            Create Surprise Card
          </Link>
        </div>

        {/* Wishes List */}
        {loading ? (
          <div className="w-full h-64 bg-white/40 backdrop-blur-xl border border-white/50 rounded-[40px] flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full border-4 border-pink-200 border-t-pink-500 animate-spin" />
            <span className="text-xs font-sans font-bold text-slate-400 uppercase tracking-wider">Loading wishes...</span>
          </div>
        ) : wishes.length === 0 ? (
          <div className="bg-white/40 backdrop-blur-xl border border-white/50 rounded-[40px] p-12 text-center flex flex-col items-center justify-center gap-5 min-h-[300px] shadow-lg">
            <div className="text-6xl animate-bounce">🎈</div>
            <div>
              <h3 className="font-display text-xl font-black text-slate-800 uppercase tracking-tight mb-2">No Surprises Yet!</h3>
              <p className="text-xs text-slate-400 font-sans max-w-sm mx-auto leading-relaxed">
                You haven't created any personalized surprise cards yet. Design one now to make their day truly magical!
              </p>
            </div>
            <Link
              to="/create"
              className="px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-widest rounded-2xl shadow-lg transition-transform hover:scale-105 cursor-pointer"
            >
              Start Creating Now 🚀
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
            {wishes.map((wish) => (
              <div
                key={wish.id}
                className="bg-white/70 backdrop-blur-xl border border-white/60 rounded-[32px] p-6 shadow-xl flex flex-col justify-between gap-6 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 relative group overflow-hidden"
              >
                {/* Accent color bar */}
                <div 
                  className="absolute top-0 left-0 right-0 h-1.5"
                  style={{ backgroundColor: wish.primary_color || '#ec4899' }}
                />

                {/* Wish Card Header */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-sans font-extrabold text-slate-400 uppercase tracking-widest">
                      📅 {new Date(wish.created_at).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-pink-50 text-pink-700 text-[9px] font-bold uppercase tracking-wider border border-pink-100">
                        {getOccasionTemplate(wish.occasion).icon} {getOccasionTemplate(wish.occasion).label}
                      </span>
                      <button
                        onClick={() => handleTogglePublish(wish.id, wish.is_published)}
                        title={wish.is_published ? 'Published (Click to hide)' : 'Unpublished (Click to share)'}
                        className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border flex items-center gap-1 transition-all ${
                          wish.is_published
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100'
                        }`}
                      >
                        {wish.is_published ? (
                          <>
                            <Globe size={10} />
                            Live
                          </>
                        ) : (
                          <>
                            <Lock size={10} />
                            Draft
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <h3 className="font-display text-2xl font-black text-slate-800 uppercase tracking-tight truncate">
                    {wish.recipient_name}
                  </h3>
                  <p className="text-xs text-slate-400 font-sans font-medium">
                    From: <strong className="text-slate-600">{wish.from_name}</strong> &bull; Theme: <span className="uppercase text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full">{wish.theme}</span>
                  </p>
                </div>

                {/* Preview Message */}
                <p className="text-xs text-slate-400 font-sans leading-relaxed line-clamp-3 italic">
                  &ldquo;{wish.message}&rdquo;
                </p>

                {/* Card Actions Footer */}
                <div className="border-t border-slate-100/80 pt-4 flex flex-col gap-2.5">
                  
                  {/* Share Tools */}
                  <div className="flex items-center gap-2 w-full">
                    <button
                      onClick={() => handleCopyLink(wish.slug, wish.id, wish.recipient_name, wish.occasion)}
                      disabled={!wish.is_published}
                      title="Copy Public Link"
                      className={`flex-1 py-2.5 text-[10px] font-black uppercase tracking-wider rounded-xl shadow-sm border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        !wish.is_published 
                          ? 'bg-slate-150 text-slate-400 border-slate-200 cursor-not-allowed'
                          : copiedId === wish.id
                            ? 'bg-emerald-500 text-white border-emerald-500'
                            : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {copiedId === wish.id ? (
                        <>
                          <Check size={11} />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy size={11} />
                          Copy Link
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleWhatsAppShare(wish.slug, wish.recipient_name, wish.occasion)}
                      disabled={!wish.is_published}
                      title="Share on WhatsApp"
                      className={`py-2.5 px-3.5 text-[10px] font-black uppercase tracking-wider rounded-xl shadow-sm border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        !wish.is_published
                          ? 'bg-slate-150 text-slate-400 border-slate-200 cursor-not-allowed'
                          : 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100'
                      }`}
                    >
                      <Send size={11} />
                    </button>
                  </div>

                  {/* Edit/Delete Actions */}
                  <div className="flex items-center justify-between gap-2 w-full">
                    <Link
                      to={`/edit/${wish.id}`}
                      className="py-2.5 px-3.5 bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 text-[10px] font-bold uppercase tracking-wider rounded-xl shadow-sm flex items-center justify-center gap-1.5 flex-1 transition-all"
                    >
                      <Edit3 size={11} />
                      Edit Details
                    </Link>

                    <button
                      onClick={() => handleDeleteWish(wish.id)}
                      title="Delete Surprise"
                      className="p-2.5 bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-100 rounded-xl shadow-sm transition-all cursor-pointer focus:outline-none"
                    >
                      <Trash2 size={11} />
                    </button>

                    <Link
                      to={`/w/${wish.slug}`}
                      target="_blank"
                      className={`p-2.5 rounded-xl border shadow-sm transition-all ${
                        wish.is_published
                          ? 'bg-pink-50 text-pink-600 border-pink-100 hover:bg-pink-100'
                          : 'bg-slate-150 text-slate-400 border-slate-200 cursor-not-allowed pointer-events-none'
                      }`}
                      title="Open recipient view"
                    >
                      <ExternalLink size={11} />
                    </Link>
                  </div>

                </div>

              </div>
            ))}
          </div>
        )}

      </main>

      {/* Toast Alert */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: null, type: 'success' })}
      />

      {/* Footer */}
      <footer className="w-full bg-white/20 border-t border-white/10 backdrop-blur-sm py-6 text-center mt-12">
        <p className="text-[10px] font-mono font-medium text-stone-500 tracking-wider">
          Wishes Hub &copy; {new Date().getFullYear()} &bull; Premium Card Hub
        </p>
      </footer>

    </div>
  );
}
