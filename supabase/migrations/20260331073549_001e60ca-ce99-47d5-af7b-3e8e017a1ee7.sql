
-- Add rich_content column for rich text HTML
ALTER TABLE public.page_overlays ADD COLUMN IF NOT EXISTS rich_content text DEFAULT '';

-- Create storage bucket for overlay images
INSERT INTO storage.buckets (id, name, public) VALUES ('overlay-images', 'overlay-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow anyone to view images
CREATE POLICY "Public read overlay images" ON storage.objects
FOR SELECT TO public USING (bucket_id = 'overlay-images');

-- Allow admins to upload/delete images
CREATE POLICY "Admins manage overlay images" ON storage.objects
FOR ALL TO authenticated USING (
  bucket_id = 'overlay-images' AND public.has_role(auth.uid(), 'admin'::app_role)
) WITH CHECK (
  bucket_id = 'overlay-images' AND public.has_role(auth.uid(), 'admin'::app_role)
);
