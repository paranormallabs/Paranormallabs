import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/database';
const SUPABASE_URL=process.env.NEXT_PUBLIC_SUPABASE_URL||'https://jlcltwnzyvrxunpdlvjf.supabase.co';
const SUPABASE_PUBLISHABLE_KEY=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||'sb_publishable_fVG_425Bj7NbKRvXyxVNpw_DrSheW91';
export function createClient(){return createBrowserClient<Database>(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);}
