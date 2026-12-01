// Publiczne dane projektu Supabase (adres i klucz anon/publishable są jawne z założenia;
// dostęp do danych chroni Row Level Security). Zmienne VITE_* mają pierwszeństwo.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://pnzessnpeecavsxksyfn.supabase.co'
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_DVIGBd9k_tWu_3nn_EuksQ_XkflIsq8'
