import type { User } from '@supabase/supabase-js';

export type Env = {
  Bindings: {
    SUPABASE_URL: string;
    SUPABASE_ANON_KEY: string;
    SUPABASE_JWT_SECRET: string;
    GEMINI_API_KEY: string;
  };
  Variables: {
    user: User;
  };
};
