# AH Blood Connect Rangpur

রক্ত দিন কিংবা রক্ত নিন, সংযোগ হোক মানবতার বন্ধনে।

Rangpur Division blood donor website by Al Hera Association.
Static site on GitHub Pages + free Supabase database. Admin panel at `/admin/`.

## Setup (one time)
1. Supabase Dashboard > SQL Editor: paste and run `supabase/schema.sql`.
2. Authentication > Users: create the admin email + password, then add the
   user UUID to the `admins` table (SQL is at the bottom of schema.sql).
3. Project Settings > API: copy Project URL + **anon public** key into
   `assets/config.js`. Never commit the `service_role` key.
4. GitHub repo > Settings > Pages > Deploy from a branch: `main` / `/ (root)`.

Site: https://mssujonsarkar11-wq.github.io/ah-blood-connect/
Admin: https://mssujonsarkar11-wq.github.io/ah-blood-connect/admin/
