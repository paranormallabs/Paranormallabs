-- Restrict public media uploads to safe raster image formats and 5 MiB.
update storage.buckets set file_size_limit=5242880, allowed_mime_types=array['image/jpeg','image/png','image/webp','image/avif']::text[] where id in ('product-images','site-media');
