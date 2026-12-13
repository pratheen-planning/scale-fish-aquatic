# Finishing checklist (before the site goes live)

## Needs YOU (information only you have)
- [ ] **Instagram username.** Open `src/lib/site.js`, find `CHECK THIS`, put the real username. (Now set to `scale_fish_aquatic`, which is a guess.)
- [ ] **Phone / WhatsApp.** Currently `+91 90723 95865` (tap-to-call and WhatsApp). Change in `src/lib/site.js` if needed.
- [ ] **Shop address.** Currently "Mavelikara, Kerala 690101". If you want a precise map pin, add the street address in `src/lib/site.js`, or send the Google Maps share link.
- [ ] **Delivery details.** The site says "delivery and service across all of Kerala". Decide and be ready to answer: delivery charges, courier, how live plants are packed, minimum order, delivery time.
- [ ] **Shop category meanings.** "Paludarium & Terrarium" in the Shop is shown as ready-made or built-to-order paludariums and terrariums. Tell us if it means supplies and kits instead and we will change the wording.

## Content to add through the admin page
- [ ] Add real shop items with photos, prices and stock (start with Plants).
- [ ] Add more gallery photos and videos. The studio's current 11 photos and 2 videos are built in, so they always show. To re-sort or remove a built-in photo, edit `src/data/demo.js`.
- [ ] Add a stock message if needed.
- [ ] Check each built-in gallery photo is in the right category (Aquascaping has only 2 photos at the moment, because most current photos are paludariums or terrariums).

## Technical finishing
- [ ] Run `SETUP-ADMIN-GUIDE.md` (database, friend's login, `.env`).
- [ ] Test on a real phone (menu, gallery, shop, WhatsApp buttons, calling).
- [ ] Change the admin password to something strong; keep "Allow new users to sign up" OFF in Supabase.
- [ ] Choose hosting and publish (free options: Netlify or Vercel).
      - Build command: `npm run build`   Publish folder: `dist`
      - Add the two `VITE_SUPABASE_...` values as environment variables on the host.
      - `public/_redirects` (Netlify) and `vercel.json` (Vercel) are already included so page links work.
- [ ] Buy and connect a domain name (for example scalefishaquatic.in), then update the website address in your Instagram bio.
- [ ] Add the shop to Google Business Profile (Mavelikara, Kerala 690101, phone, photos).
- [ ] Optional: Google Analytics, a privacy policy page.

## Things deliberately not included
- Online payment and a shopping cart. Customers enquire on WhatsApp and pay you directly. Payment can be added later (Razorpay).
