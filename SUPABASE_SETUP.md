# Supabase Setup Guide for Chimera

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or sign in
3. Click "New Project"
4. Choose your organization
5. Fill in project details:
   - Name: `chimera-email-ai`
   - Database Password: (choose a secure password)
   - Region: (choose closest to you)
6. Click "Create new project"

## Step 2: Get Your Project Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **Anon (public) key** (starts with `eyJ`)
   - **Service role key** (starts with `eyJ`) - keep this secret!

## Step 3: Configure Backend

1. Copy `backend/.env.example` to `backend/.env`
2. Replace the placeholder values:

```env
# Supabase Configuration
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Database Configuration (from Supabase Settings → Database)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.your-project-ref.supabase.co:5432/postgres
DB_HOST=db.your-project-ref.supabase.co
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_supabase_db_password
DB_DATABASE=postgres

# Application Configuration
JWT_SECRET=your_very_long_and_secure_jwt_secret_key_here
```

## Step 4: Configure Frontend

1. Copy `frontend/.env.example` to `frontend/.env`
2. Replace the placeholder values:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Step 5: Create Database Schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Run this SQL to create the basic schema:

```sql
-- Enable Row Level Security
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Threads table
CREATE TABLE public.threads (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  subject TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Emails table
CREATE TABLE public.emails (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  thread_id UUID REFERENCES public.threads(id) ON DELETE CASCADE NOT NULL,
  subject TEXT,
  body TEXT NOT NULL,
  sender TEXT,
  recipient TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- AI Insights table
CREATE TABLE public.ai_insights (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  thread_id UUID REFERENCES public.threads(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL, -- 'summary', 'qa', 'sentiment', etc.
  content JSONB NOT NULL,
  confidence FLOAT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Row Level Security Policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_insights ENABLE ROW LEVEL SECURITY;

-- Users can only see their own data
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

-- Threads policies
CREATE POLICY "Users can view own threads" ON public.threads FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own threads" ON public.threads FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own threads" ON public.threads FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own threads" ON public.threads FOR DELETE USING (auth.uid() = user_id);

-- Emails policies
CREATE POLICY "Users can view emails in own threads" ON public.emails FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.threads WHERE threads.id = emails.thread_id AND threads.user_id = auth.uid())
);
CREATE POLICY "Users can create emails in own threads" ON public.emails FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.threads WHERE threads.id = emails.thread_id AND threads.user_id = auth.uid())
);

-- AI Insights policies  
CREATE POLICY "Users can view insights for own threads" ON public.ai_insights FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.threads WHERE threads.id = ai_insights.thread_id AND threads.user_id = auth.uid())
);
CREATE POLICY "Users can create insights for own threads" ON public.ai_insights FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.threads WHERE threads.id = ai_insights.thread_id AND threads.user_id = auth.uid())
);

-- Functions and triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_threads_updated_at BEFORE UPDATE ON public.threads FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
```

## Step 6: Test the Connection

1. Start your backend: `npm run dev` (in the backend directory)
2. You should see successful database connection logs
3. Start your frontend: `npm run dev` (in the frontend directory)

## Step 7: Features You Get with Supabase

✅ **Real-time Updates**: Changes sync instantly across users  
✅ **Authentication**: Built-in user management  
✅ **Row Level Security**: Data is automatically secured per user  
✅ **Auto-generated APIs**: REST and GraphQL endpoints  
✅ **Dashboard**: Visual database management  
✅ **Edge Functions**: Serverless functions for advanced logic  
✅ **Storage**: File uploads for attachments  

## Troubleshooting

- **Connection refused**: Check your database URL and password
- **Auth errors**: Verify your anon key and service role key
- **CORS issues**: Make sure your frontend URL is in Supabase settings
- **RLS errors**: Check that Row Level Security policies are correctly set up

## Next Steps

1. Set up email authentication in Supabase Auth settings
2. Configure social login providers (Google, GitHub, etc.)
3. Add file storage for email attachments
4. Set up Edge Functions for advanced AI processing
5. Configure webhooks for real-time notifications