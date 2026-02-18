
-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create recolor history table
CREATE TABLE public.recolor_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  original_image_url TEXT NOT NULL,
  result_image_url TEXT NOT NULL,
  instruction TEXT NOT NULL,
  parent_id UUID REFERENCES public.recolor_history(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.recolor_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own history"
  ON public.recolor_history FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own history"
  ON public.recolor_history FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own history"
  ON public.recolor_history FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_recolor_history_user ON public.recolor_history(user_id, created_at DESC);

-- Storage bucket for miniature images
INSERT INTO storage.buckets (id, name, public) VALUES ('miniatures', 'miniatures', true);

CREATE POLICY "Users can upload their own miniatures"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'miniatures' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Anyone can view miniatures"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'miniatures');

CREATE POLICY "Users can delete their own miniatures"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'miniatures' AND auth.uid()::text = (storage.foldername(name))[1]);
