/*
# DB-stored HTML/CSS themes for every template

1. Modified Tables
- `templates`
  - `theme_html` (text): body HTML with {{placeholder}} slots (full_name, phone, etc.) rendered by both apps.
  - `theme_css` (text): the theme's CSS, stored in the database and applied by both apps.

2. Data Changes
- Adds the missing FREE designs so every category has 3 free + 3 paid:
  - contact: contact-classic, contact-modern, contact-minimal
  - short_bio: shortbio-classic, shortbio-modern, shortbio-minimal
- Populates theme_html + theme_css for all 18 rows (6 per category x free/paid families).

3. Security
- No RLS changes; templates stays a public read-only catalog.

4. Notes
- Placeholders use {{name}} syntax; apps replace them with the viewer's profile data.
- Themes are keyed by family: lime/paper (classic), sky (modern), mono (minimal),
  slate, onyx, champagne.
*/

ALTER TABLE public.templates
  ADD COLUMN IF NOT EXISTS theme_html text,
  ADD COLUMN IF NOT EXISTS theme_css text;

-- Free rows for contact + short_bio
INSERT INTO public.templates (key, name, description, is_premium, price, is_active, category)
VALUES
  ('contact-classic', 'Classic', 'Classic lime contact card', false, 0, true, 'contact'),
  ('contact-modern', 'Modern', 'Modern sky contact card', false, 0, true, 'contact'),
  ('contact-minimal', 'Minimal', 'Minimal mono contact card', false, 0, true, 'contact'),
  ('shortbio-classic', 'Classic', 'Classic lime short bio', false, 0, true, 'short_bio'),
  ('shortbio-modern', 'Modern', 'Modern sky short bio', false, 0, true, 'short_bio'),
  ('shortbio-minimal', 'Minimal', 'Minimal mono short bio', false, 0, true, 'short_bio')
ON CONFLICT (key) DO NOTHING;

-- ===== CSS per theme family =====
UPDATE public.templates SET theme_css = $$
  body{margin:0;font-family:Arial,Helvetica,sans-serif;background:#f5f6e9;color:#111}
  .card{max-width:420px;margin:24px auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:6px 6px 0 rgba(0,0,0,.12)}
  .banner{background:#0d0d0d;color:#c9f03d;padding:22px;text-align:center}
  .banner img{width:84px;height:84px;border-radius:50%;object-fit:cover;border:3px solid #c9f03d}
  .banner h1{margin:10px 0 2px;font-size:22px;color:#fff}
  .banner p{margin:0;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#c9f03d}
  .row{display:flex;justify-content:space-between;gap:10px;padding:9px 18px;border-bottom:1px solid #eee;font-size:14px}
  .row .k{color:#888;font-size:11px;text-transform:uppercase;letter-spacing:.1em;min-width:90px;padding-top:2px}
  .row .v{font-weight:600;text-align:right;word-break:break-word}
  .links{padding:12px 18px;display:flex;flex-wrap:wrap;gap:8px}
  .links a{background:#0d0d0d;color:#c9f03d;border-radius:999px;padding:5px 12px;font-size:12px;text-decoration:none}
  .section{padding:12px 18px}
  .section h2{margin:0 0 8px;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#0d0d0d;border-bottom:2px solid #c9f03d;padding-bottom:4px}
  .section p,.section li{font-size:13px;line-height:1.5;color:#444;margin:4px 0}
  .section ul{margin:0;padding-left:18px}
  .foot{background:#f5f6e9;text-align:center;font-size:10px;color:#999;padding:10px;letter-spacing:.14em;text-transform:uppercase}
$$ WHERE key LIKE 'contact-classic' OR key LIKE 'shortbio-classic' OR key IN ('classic','aurora');

UPDATE public.templates SET theme_css = $$
  body{margin:0;font-family:'Segoe UI',Arial,sans-serif;background:#eef6fb;color:#0c4a6e}
  .card{max-width:420px;margin:24px auto;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 10px 30px rgba(12,74,110,.15)}
  .banner{background:linear-gradient(135deg,#0ea5e9,#0369a1);color:#fff;padding:24px;text-align:center}
  .banner img{width:84px;height:84px;border-radius:50%;object-fit:cover;border:3px solid #bae6fd}
  .banner h1{margin:10px 0 2px;font-size:22px}
  .banner p{margin:0;font-size:12px;color:#bae6fd}
  .row{display:flex;justify-content:space-between;gap:10px;padding:9px 18px;border-bottom:1px solid #e0f2fe;font-size:14px}
  .row .k{color:#0369a1;font-size:11px;text-transform:uppercase;letter-spacing:.1em;min-width:90px;padding-top:2px}
  .row .v{font-weight:600;text-align:right;word-break:break-word}
  .links{padding:12px 18px;display:flex;flex-wrap:wrap;gap:8px}
  .links a{background:#0ea5e9;color:#fff;border-radius:999px;padding:5px 12px;font-size:12px;text-decoration:none}
  .section{padding:12px 18px}
  .section h2{margin:0 0 8px;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#0369a1}
  .section p,.section li{font-size:13px;line-height:1.5;color:#475569;margin:4px 0}
  .section ul{margin:0;padding-left:18px}
  .foot{background:#eef6fb;text-align:center;font-size:10px;color:#7dd3fc;padding:10px;letter-spacing:.14em;text-transform:uppercase}
$$ WHERE key IN ('contact-modern','shortbio-modern','modern');

UPDATE public.templates SET theme_css = $$
  body{margin:0;font-family:Georgia,'Times New Roman',serif;background:#fafaf7;color:#1a1a1a}
  .card{max-width:420px;margin:24px auto;background:#fff;border:1px solid #e4e4de;padding:28px}
  .top{text-align:center;border-bottom:1px solid #ddd;padding-bottom:16px}
  .top img{width:76px;height:76px;border-radius:50%;object-fit:cover;filter:grayscale(1)}
  .top h1{margin:10px 0 2px;font-size:22px;letter-spacing:.04em}
  .top p{margin:0;font-size:12px;color:#888;font-style:italic}
  .row{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px dotted #ddd;font-size:14px}
  .row .k{color:#999;font-size:11px;text-transform:uppercase;letter-spacing:.1em;min-width:90px;padding-top:2px}
  .row .v{font-weight:600;text-align:right;word-break:break-word}
  .links{padding:12px 0;display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
  .links a{border:1px solid #ccc;border-radius:999px;padding:4px 12px;font-size:12px;text-decoration:none;color:#444}
  .section{padding:12px 0}
  .section h2{margin:0 0 8px;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#1a1a1a}
  .section p,.section li{font-size:13px;line-height:1.5;color:#555;margin:4px 0}
  .section ul{margin:0;padding-left:18px}
  .foot{text-align:center;font-size:10px;color:#bbb;padding:8px;letter-spacing:.14em;text-transform:uppercase}
$$ WHERE key IN ('contact-minimal','shortbio-minimal','minimal','executive');

UPDATE public.templates SET theme_css = $$
  body{margin:0;font-family:'Segoe UI',Arial,sans-serif;background:#eef1f5;color:#0f172a}
  .card{max-width:420px;margin:24px auto;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 8px 24px rgba(15,23,42,.12)}
  .banner{background:#475569;color:#f1f5f9;padding:22px;text-align:center}
  .banner img{width:84px;height:84px;border-radius:50%;object-fit:cover;border:3px solid #94a3b8}
  .banner h1{margin:10px 0 2px;font-size:22px;color:#fff}
  .banner p{margin:0;font-size:12px;color:#cbd5e1}
  .row{display:flex;justify-content:space-between;gap:10px;padding:9px 18px;border-bottom:1px solid #e2e8f0;font-size:14px}
  .row .k{color:#64748b;font-size:11px;text-transform:uppercase;letter-spacing:.1em;min-width:90px;padding-top:2px}
  .row .v{font-weight:600;text-align:right;word-break:break-word}
  .links{padding:12px 18px;display:flex;flex-wrap:wrap;gap:8px}
  .links a{background:#475569;color:#fff;border-radius:999px;padding:5px 12px;font-size:12px;text-decoration:none}
  .section{padding:12px 18px}
  .section h2{margin:0 0 8px;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#475569}
  .section p,.section li{font-size:13px;line-height:1.5;color:#475569;margin:4px 0}
  .section ul{margin:0;padding-left:18px}
  .foot{background:#eef1f5;text-align:center;font-size:10px;color:#94a3b8;padding:10px;letter-spacing:.14em;text-transform:uppercase}
$$ WHERE key LIKE '%-slate';

UPDATE public.templates SET theme_css = $$
  body{margin:0;font-family:'Segoe UI',Arial,sans-serif;background:#0d0d0d;color:#e5e5e5}
  .card{max-width:420px;margin:24px auto;background:#161616;border:1px solid #2a2a2a;border-radius:18px;overflow:hidden}
  .banner{background:#000;padding:24px;text-align:center;border-bottom:2px solid #c9f03d}
  .banner img{width:84px;height:84px;border-radius:50%;object-fit:cover;border:3px solid #c9f03d}
  .banner h1{margin:10px 0 2px;font-size:22px;color:#fff}
  .banner p{margin:0;font-size:12px;color:#c9f03d}
  .row{display:flex;justify-content:space-between;gap:10px;padding:9px 18px;border-bottom:1px solid #242424;font-size:14px}
  .row .k{color:#777;font-size:11px;text-transform:uppercase;letter-spacing:.1em;min-width:90px;padding-top:2px}
  .row .v{font-weight:600;color:#eee;text-align:right;word-break:break-word}
  .links{padding:12px 18px;display:flex;flex-wrap:wrap;gap:8px}
  .links a{background:#c9f03d;color:#000;border-radius:999px;padding:5px 12px;font-size:12px;text-decoration:none;font-weight:700}
  .section{padding:12px 18px}
  .section h2{margin:0 0 8px;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#c9f03d}
  .section p,.section li{font-size:13px;line-height:1.5;color:#bbb;margin:4px 0}
  .section ul{margin:0;padding-left:18px}
  .foot{text-align:center;font-size:10px;color:#555;padding:10px;letter-spacing:.14em;text-transform:uppercase}
$$ WHERE key LIKE '%-onyx';

UPDATE public.templates SET theme_css = $$
  body{margin:0;font-family:Georgia,serif;background:#f7f1e5;color:#5a4a2a}
  .card{max-width:420px;margin:24px auto;background:#fffdf7;border-radius:14px;overflow:hidden;border:1px solid #e8dcc3}
  .banner{background:#c9a86a;color:#fff8ec;padding:24px;text-align:center}
  .banner img{width:84px;height:84px;border-radius:50%;object-fit:cover;border:3px solid #fff8ec}
  .banner h1{margin:10px 0 2px;font-size:22px}
  .banner p{margin:0;font-size:12px;color:#fff3dc;font-style:italic}
  .row{display:flex;justify-content:space-between;gap:10px;padding:9px 18px;border-bottom:1px solid #f0e6d2;font-size:14px}
  .row .k{color:#a8926b;font-size:11px;text-transform:uppercase;letter-spacing:.1em;min-width:90px;padding-top:2px}
  .row .v{font-weight:600;text-align:right;word-break:break-word}
  .links{padding:12px 18px;display:flex;flex-wrap:wrap;gap:8px}
  .links a{background:#c9a86a;color:#fff;border-radius:999px;padding:5px 12px;font-size:12px;text-decoration:none}
  .section{padding:12px 18px}
  .section h2{margin:0 0 8px;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#a8814b}
  .section p,.section li{font-size:13px;line-height:1.5;color:#7a6844;margin:4px 0}
  .section ul{margin:0;padding-left:18px}
  .foot{background:#f7f1e5;text-align:center;font-size:10px;color:#c2ad85;padding:10px;letter-spacing:.14em;text-transform:uppercase}
$$ WHERE key LIKE '%-champagne';

-- ===== HTML per category =====
UPDATE public.templates SET theme_html = $$
<div class="card">
  <div class="banner">
    {{photo_img}}
    <h1>{{full_name}}</h1>
    <p>{{headline}}</p>
  </div>
  <div class="row"><span class="k">Phone</span><span class="v">{{phone}}</span></div>
  <div class="row"><span class="k">Email</span><span class="v">{{email}}</span></div>
  <div class="row"><span class="k">Father</span><span class="v">{{father_name}}</span></div>
  <div class="row"><span class="k">Location</span><span class="v">{{city}}, {{country}} {{pin_code}}</span></div>
  <div class="links">{{social_links_html}}</div>
  <div class="foot">BioQR &middot; Contact card</div>
</div>
$$ WHERE category = 'contact';

UPDATE public.templates SET theme_html = $$
<div class="card">
  <div class="banner">
    {{photo_img}}
    <h1>{{full_name}}</h1>
    <p>{{headline}}</p>
  </div>
  <div class="row"><span class="k">Phone</span><span class="v">{{phone}}</span></div>
  <div class="row"><span class="k">Email</span><span class="v">{{email}}</span></div>
  <div class="row"><span class="k">Father</span><span class="v">{{father_name}}</span></div>
  <div class="row"><span class="k">Location</span><span class="v">{{city}}, {{country}} {{pin_code}}</span></div>
  <div class="section"><h2>About</h2><p>{{about}}</p></div>
  <div class="row"><span class="k">Business</span><span class="v">{{business_name}}</span></div>
  <div class="row"><span class="k">Website</span><span class="v">{{website}}</span></div>
  <div class="links">{{social_links_html}}</div>
  <div class="foot">BioQR &middot; Short bio</div>
</div>
$$ WHERE category = 'short_bio';

UPDATE public.templates SET theme_html = $$
<div class="card">
  <div class="banner">
    {{photo_img}}
    <h1>{{full_name}}</h1>
    <p>{{headline}}</p>
  </div>
  <div class="row"><span class="k">Phone</span><span class="v">{{phone}}</span></div>
  <div class="row"><span class="k">Email</span><span class="v">{{email}}</span></div>
  <div class="row"><span class="k">Father</span><span class="v">{{father_name}}</span></div>
  <div class="row"><span class="k">Born</span><span class="v">{{date_of_birth}}</span></div>
  <div class="row"><span class="k">Location</span><span class="v">{{city}}, {{country}} {{pin_code}}</span></div>
  <div class="row"><span class="k">Address</span><span class="v">{{address}}</span></div>
  <div class="section"><h2>About</h2><p>{{about}}</p></div>
  <div class="row"><span class="k">Business</span><span class="v">{{business_name}}</span></div>
  <div class="row"><span class="k">Website</span><span class="v">{{website}}</span></div>
  <div class="section"><h2>Experience</h2>{{experience_html}}</div>
  <div class="section"><h2>Education</h2>{{education_html}}</div>
  <div class="links">{{social_links_html}}</div>
  <div class="foot">BioQR &middot; Full resume</div>
</div>
$$ WHERE category = 'full_resume';
