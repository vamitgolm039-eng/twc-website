-- 11: private storage for audio and video testimonies sent by visitors.
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run. Safe to run again.
-- Private: files can only be opened through the website, after a team member approves the testimony.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('testimony-uploads', 'testimony-uploads', false, 52428800, array[
  'audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/m4a', 'audio/aac', 'audio/ogg', 'audio/opus', 'audio/webm',
  'audio/wav', 'audio/x-wav', 'audio/3gpp', 'audio/amr', 'video/mp4', 'video/webm', 'video/quicktime', 'video/3gpp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
