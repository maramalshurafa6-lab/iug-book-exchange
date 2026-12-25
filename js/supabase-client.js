import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://kfxfktpizbkibsosnrfl.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_IuUP2MLEhc23TnKl8BsBFA_NjKPgAHD";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);