# Admin setup guide (about 10 minutes, done once)

The website works without this. This guide switches on the **admin page** so your
friend can add photos, videos and shop items, and change stock, without touching any code.

Everything below is free (Supabase free plan).

---

## Step 1. Create a free Supabase project
1. Go to https://supabase.com and sign up.
2. Click **New project**. Name it `scale-fish`. Choose a database password (save it) and a region near India (for example Mumbai or Singapore).
3. Wait about 2 minutes until the project is ready.

## Step 2. Create the tables (copy and paste once)
1. In Supabase, open **SQL Editor** (left menu) and click **New query**.
2. Open the file `supabase/schema.sql` from this project, select everything, copy it.
3. Paste it into the SQL Editor and click **Run**. You should see "Success".
   (It is safe to run again later. It never deletes anything.)

## Step 3. Create your friend's login
1. In Supabase, open **Authentication > Users > Add user > Create new user**.
2. Enter your friend's email and a strong password. Tick **Auto Confirm User**.
3. Open **Authentication > Sign In / Providers** (or **Settings**) and **turn OFF "Allow new users to sign up"**.
   This makes sure only the people you created can log in.

## Step 4. Connect the website to Supabase
1. In Supabase open **Project Settings > API**.
2. Copy the **Project URL** and the **anon public** key.
3. In the project folder, copy `.env.example` to a new file named `.env` and paste the two values:
   ```
   VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
4. Stop the site (Ctrl+C in the terminal) and start it again with `npm run dev`.

## Step 5. Log in
Open `http://localhost:5173/admin` (on the live site: `yourwebsite.com/admin`) and sign in.

---

# How your friend uses the admin

**Shop items**
- *Add an item*: name, category (Plants, Paludarium & Terrarium, Terrarium Lights, Woods & Stones, Fertilizers), price (optional), availability, photo.
- *Change stock in one tap*: use the **Availability** box on each row (In stock, Limited stock, Out of stock).
- The eye icon hides or shows an item. The pencil edits it. The bin deletes it.

**Photos & videos**
- Choose the category (Aquascaping, Paludarium & Vivarium, Terrarium), then choose one or many photos or videos. They appear in the Gallery straight away.
- Big phone photos are shrunk automatically so the site stays fast.
- Videos can be up to 50 MB. For longer videos, trim them first or post them on Instagram.
- You can rename a file, move it to another category, hide or delete it.

**Stock message**
- A short note shown at the top of the Shop page, for example "Fresh plants arriving Friday". Leave it empty to hide it.

---

## If something does not work
- *"Admin is not connected yet"*: the `.env` file is missing or has wrong values, or the site was not restarted.
- *"The database needs its latest setup"*: run `supabase/schema.sql` again (Step 2).
- *Cannot upload*: check you are signed in, the file is a JPG, PNG, WebP, MP4, MOV or WebM, and videos are under 50 MB.
