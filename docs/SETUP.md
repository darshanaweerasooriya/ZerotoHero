# Setup guide (about 30 minutes, once)

You need: a Google account, a GitHub account, a Netlify account. All free.

How the pieces fit:

    Student's phone ──► your website (Netlify)
                              │  form submit
                              ▼
                   Google Apps Script (free "mini server" inside your Google account)
                      ├─► adds a row to your Google Sheet   (the student records)
                      └─► replies with that grade's WhatsApp group link ──► shown to the student

You do not run or pay for any server.

---

## Upgrading an existing site

1. Paste the new `Code.gs`, run **setup** once (adds the new rows to **Groups**).
2. Paste the group links next to `al-…` and `ol-…`. Keep the old `classes-…` rows for earlier students.
3. **Deploy → Manage deployments → ✏ → New version → Deploy**.
4. Then push the website to GitHub. Do the script first, or new registrations will fail.

## 1. Google Sheet + script

1. Go to sheets.google.com and create a blank spreadsheet. Name it e.g. **ICT Registrations**.
2. Menu **Extensions → Apps Script**. Delete the sample code and paste everything from
   `google-apps-script/Code.gs`. Press the save icon.
3. (Optional) At the top of the script, put your email in `notifyEmail` to get an email for each new registration.
4. In the function drop-down choose **setup** and press **Run**. Google asks for permission:
   Review permissions → choose your account → *Advanced* → *Go to project (unsafe)* → Allow.
   (It says "unsafe" only because you wrote the script yourself and Google hasn't reviewed it.)
5. Go back to the spreadsheet. You now have two tabs:
   - **Registrations**: every student appears here.
   - **Groups**: paste your WhatsApp group links in column B (one row per grade).
     Keys: `al-2029`, `al-2028`, `al-2027` and `ol-6` … `ol-11`.
     Only links starting with `https://chat.whatsapp.com/` are accepted.
6. Back in the script editor: **Deploy → New deployment → ⚙ Select type → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Press **Deploy**, then copy the **Web app URL** (ends with `/exec`).
7. Paste that URL into a browser. You should see `{"ok":true,"service":"ict-register"}`.

> If you ever change `Code.gs`, use **Deploy → Manage deployments → ✏ edit → Version: New version → Deploy**.
> The URL stays the same.

## 2. Put the code on GitHub

    cd ict-register
    git init
    git add .
    git commit -m "registration site"
    # create an empty repo on github.com, then:
    git remote add origin https://github.com/YOUR-NAME/ict-register.git
    git push -u origin main

## 3. Netlify

1. app.netlify.com → **Add new site → Import an existing project** → pick the GitHub repo.
   Build command `npm run build`, publish directory `dist` (already set in `netlify.toml`).
2. **Before the first deploy** open *Site configuration → Environment variables* and add:

       VITE_SCRIPT_URL = (the Web app URL from step 1.6)

3. Deploy. From now on every `git push` redeploys the site automatically (that is your CI/CD).
4. If you add the variable after the first deploy: *Deploys → Trigger deploy → Clear cache and deploy site*
   (the address is baked into the site when it is built).
5. Open `index.html` and replace `https://YOUR-SITE.netlify.app/og-image.jpg` with your real address.
   This is the picture WhatsApp and Facebook show when someone shares the link.

## 4. Test it like a student

1. Open your site on your phone, register with your own number.
2. Check the **Registrations** tab: a new row with the phone number starting with 0.
3. You should have been shown the right group link. If the page says
   "I'll send you your grade's WhatsApp group link shortly", that grade's row in **Groups** is empty.
4. Registering the same phone number for the same programme again will not add a second row – it just shows the link again.

## 5. Use it in the campaign

Give every flyer its own link so you can see which one works. Add `?ref=` and `#al` or `#ol`:

    https://YOUR-SITE.netlify.app/?ref=al-flyer-1#al
    https://YOUR-SITE.netlify.app/?ref=al-flyer-2#al
    https://YOUR-SITE.netlify.app/?ref=facebook#ol

The `ref` value is saved in the **Source** column. Put the link (and a QR code of it) on the flyers.
Count rows by Source with a pivot table (Insert → Pivot table).

---

## 6. "Already registered?" (there are no logins)

Netlify only hosts the website files, so there are no accounts or passwords. Instead:

- **Same phone:** right after registering, the phone remembers the student. When they open the site again they see
  their timetable and group link at the top of the Register section.
- **Another phone / cleared browser:** the student opens the site, taps **Already registered?**, enters their own phone
  number **and** a parent's number (exactly as registered) and gets their grade's timetable and WhatsApp link back.
  Only the programme, grade and group link are returned – never names or other details.
  Share this link on the group description: `https://YOUR-SITE.netlify.app/#find`

> **Important:** this feature needs the newer `Code.gs` (it adds the lookup). If you already deployed an older version, paste
> the new code and use **Deploy → Manage deployments → ✏ → Version: New version → Deploy**.

A real login (accounts, passwords, "forgot password") would need a proper backend or a service such as Firebase Auth.
For a class registration site that is not necessary.

## 7. Timetable and seminar dates

- The timetable is **not** shown to everyone any more. A student sees only their own grade's times *after*
  registering (or after "Already registered?"). Edit the times in `src/data/timetable.ts`.
- A/L times for 2027–2029 are not set yet. Add entries such as `grade: 2029` to show them.

## Good to know

- **Group full?** A WhatsApp group holds up to 1,024 people. When one is full, create the next group and
  paste its link over the old one in the **Groups** tab. The website uses the new link immediately – no redeploy.
- **Student privacy.** The sheet holds children's details and parents' numbers. Keep the spreadsheet private
  (don't share it with "anyone with the link"), and only share it with people who need it. Sri Lanka has a
  Personal Data Protection Act (No. 9 of 2022) – this is not legal advice, but keep the data only for the classes.
- **Spam.** The form has a hidden trap field and the script re-checks everything. If you ever get junk rows, you
  can add a free captcha (Cloudflare Turnstile) later.
- **Limits.** Google allows far more form submissions per day than you will get. Emails (`notifyEmail`) are limited
  to about 100 a day on a free account.
- **Changing grades or programmes:** keep `GRADES_BY_PROGRAMME` in `src/config.ts` and `PROGRAMMES` in `Code.gs` the same.
