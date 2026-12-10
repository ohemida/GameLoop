-- Make an GameLoop account an administrator (run once in the Supabase SQL Editor).
-- Admin rights are stored by account id, so they survive every website or function update.
-- Replace Insider with your exact GameLoop username if it is different.
INSERT INTO public.gameloop_admins(user_id)
SELECT id FROM public.gameloop_profiles WHERE lower(username)=lower('Insider')
ON CONFLICT (user_id) DO NOTHING;

-- Check: should list your username.
SELECT p.username FROM public.gameloop_admins a JOIN public.gameloop_profiles p ON p.id=a.user_id;
