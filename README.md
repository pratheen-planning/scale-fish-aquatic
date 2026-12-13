# Scale Fish Aquatic website

React + Vite website with an admin page (Supabase).

| Page | Address |
|------|---------|
| Home | `/` |
| Gallery (Aquascaping, Paludarium & Vivarium, Terrarium) | `/gallery`, `/gallery/aquascaping`, ... |
| Shop (Plants, Paludarium & Terrarium, Terrarium Lights, Woods & Stones, Fertilizers) | `/shop`, `/shop/plants`, ... |
| Contact | `/contact` |
| About | `/about` |
| Admin (private login) | `/admin` |

## Run it
```
npm install
npm run dev
```
Open the address it prints (usually http://localhost:5173).

## Where things are
- Phone, WhatsApp, Instagram, location: `src/lib/site.js`
- Gallery and shop categories: `src/lib/catalog.js`
- Built-in photos and videos: `src/data/demo.js` and `public/media/`
- Logo: `public/brand/`
- Database setup: `supabase/schema.sql`

## Guides
- `SETUP-ADMIN-GUIDE.md` : switch on the admin page (10 minutes)
- `FINISHING-CHECKLIST.md` : what is left before going live
