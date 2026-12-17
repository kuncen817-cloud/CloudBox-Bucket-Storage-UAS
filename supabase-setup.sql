
-- Membuat 5 bucket CloudBox
INSERT INTO storage.buckets (id, name, public)
VALUES
('bucket-akademik', 'bucket-akademik', true),
('bucket-dosen', 'bucket-dosen', true),
('bucket-materi', 'bucket-materi', true),
('bucket-administrasi', 'bucket-administrasi', true),
('bucket-arsip', 'bucket-arsip', true)
ON CONFLICT (id)
DO UPDATE SET public = true;

-- Mengatur izin membaca file
DROP POLICY IF EXISTS "CloudBox Read" ON storage.objects;
CREATE POLICY "CloudBox Read"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (
  bucket_id IN (
    'bucket-akademik',
    'bucket-dosen',
    'bucket-materi',
    'bucket-administrasi',
    'bucket-arsip'
  )
);

-- Mengatur izin upload
DROP POLICY IF EXISTS "CloudBox Upload" ON storage.objects;
CREATE POLICY "CloudBox Upload"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (
  bucket_id IN (
    'bucket-akademik',
    'bucket-dosen',
    'bucket-materi',
    'bucket-administrasi',
    'bucket-arsip'
  )
);

-- Mengatur izin update
DROP POLICY IF EXISTS "CloudBox Update" ON storage.objects;
CREATE POLICY "CloudBox Update"
ON storage.objects FOR UPDATE
TO anon, authenticated
USING (bucket_id IN (
  'bucket-akademik',
  'bucket-dosen',
  'bucket-materi',
  'bucket-administrasi',
  'bucket-arsip'
));

-- Mengatur izin hapus
DROP POLICY IF EXISTS "CloudBox Delete" ON storage.objects;
CREATE POLICY "CloudBox Delete"
ON storage.objects FOR DELETE
TO anon, authenticated
USING (bucket_id IN (
  'bucket-akademik',
  'bucket-dosen',
  'bucket-materi',
  'bucket-administrasi',
  'bucket-arsip'
));
