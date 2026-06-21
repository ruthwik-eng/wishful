import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface Wish {
  id: string;
  slug: string;
  creator_id: string;
  recipient_name: string;
  from_name: string;
  message: string;
  theme: string;
  primary_color: string | null;
  accent_color: string | null;
  cover_photo_path: string | null;
  music_path: string | null;
  event_date: string | null;
  occasion: string;
  occasion_meta: Record<string, any>;
  is_published: boolean;
  created_at: string;
}

export interface WishPhoto {
  id: string;
  wish_id: string;
  storage_path: string;
  caption: string | null;
  sort_order: number;
}

export interface WishNote {
  id: string;
  wish_id: string;
  author_name: string;
  note: string;
  created_at: string;
}

interface WishDataContextType {
  wish: Wish | null;
  photos: WishPhoto[];
  notes: WishNote[];
  loading: boolean;
  error: string | null;
  addNote: (authorName: string, noteText: string) => Promise<boolean>;
  refetch: () => Promise<void>;
}

const WishDataContext = createContext<WishDataContextType | undefined>(undefined);

export function WishDataProvider({ slug, children }: { slug: string; children: React.ReactNode }) {
  const [wish, setWish] = useState<Wish | null>(null);
  const [photos, setPhotos] = useState<WishPhoto[]>([]);
  const [notes, setNotes] = useState<WishNote[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWishData = async () => {
    try {
      setLoading(true);
      setError(null);

      // 1. Fetch wish row
      const { data: wishData, error: wishError } = await supabase
        .from('wishes')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();

      if (wishError) throw wishError;
      if (!wishData) {
        setError('not_found');
        setWish(null);
        setLoading(false);
        return;
      }

      setWish(wishData);

      // 2. Fetch associated photos (sorted by sort_order)
      const { data: photosData, error: photosError } = await supabase
        .from('wish_photos')
        .select('*')
        .eq('wish_id', wishData.id)
        .order('sort_order', { ascending: true });

      if (photosError) throw photosError;
      setPhotos(photosData || []);

      // 3. Fetch guestbook notes (sorted by created_at)
      const { data: notesData, error: notesError } = await supabase
        .from('wish_notes')
        .select('*')
        .eq('wish_id', wishData.id)
        .order('created_at', { ascending: true });

      if (notesError) throw notesError;
      setNotes(notesData || []);

    } catch (err: any) {
      console.error('Error fetching wish details:', err);
      setError(err.message || 'An error occurred while loading this surprise.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (slug) {
      fetchWishData();
    }
  }, [slug]);

  // Realtime guestbook subscription
  useEffect(() => {
    if (!wish?.id) return;

    const channel = supabase
      .channel(`wish-notes-${wish.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'wish_notes',
          filter: `wish_id=eq.${wish.id}`,
        },
        (payload) => {
          setNotes((current) => {
            // Avoid adding duplicates if already refetched
            if (current.some((n) => n.id === payload.new.id)) return current;
            return [...current, payload.new as WishNote];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [wish?.id]);

  const addNote = async (authorName: string, noteText: string): Promise<boolean> => {
    if (!wish?.id) return false;
    try {
      const { error: insertError } = await supabase
        .from('wish_notes')
        .insert({
          wish_id: wish.id,
          author_name: authorName.trim(),
          note: noteText.trim(),
          honeypot: null // Enforce honeypot constraint
        });

      if (insertError) throw insertError;
      return true;
    } catch (err) {
      console.error('Failed to post note:', err);
      return false;
    }
  };

  return (
    <WishDataContext.Provider
      value={{
        wish,
        photos,
        notes,
        loading,
        error,
        addNote,
        refetch: fetchWishData,
      }}
    >
      {children}
    </WishDataContext.Provider>
  );
}

export function useWishData() {
  const context = useContext(WishDataContext);
  if (context === undefined) {
    throw new Error('useWishData must be used within a WishDataProvider');
  }
  return context;
}
