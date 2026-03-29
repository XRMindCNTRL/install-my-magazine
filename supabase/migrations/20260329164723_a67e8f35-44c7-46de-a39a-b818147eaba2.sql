
-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS policy: admins can read all roles, users can read their own
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Create page_overlays table for interactive elements per page
CREATE TABLE public.page_overlays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_number INTEGER NOT NULL,
  business_name TEXT NOT NULL,
  description TEXT DEFAULT '',
  website_url TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  cta_text TEXT DEFAULT 'Visit Website',
  position_x REAL DEFAULT 50,
  position_y REAL DEFAULT 85,
  is_visible BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.page_overlays ENABLE ROW LEVEL SECURITY;

-- Public can read visible overlays
CREATE POLICY "Anyone can view visible overlays"
  ON public.page_overlays FOR SELECT
  USING (is_visible = true);

-- Admins can do everything
CREATE POLICY "Admins can manage overlays"
  ON public.page_overlays FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_page_overlays_updated_at
  BEFORE UPDATE ON public.page_overlays
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
