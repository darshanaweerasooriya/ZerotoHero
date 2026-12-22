# ICT Classes – registration site (premium design)

Same engine as the first version (React + TypeScript + Vite, Google Sheet via Apps Script, no server of your own),
with a different design: dark navy, gold accent, serif headlines, editorial layout, soft scroll reveals.

You can use the **same Google Sheet, Apps Script and SETUP.md** as the first version – only the front end changed.
Pick whichever design you like, or deploy both on two Netlify sites and compare which one registers more students.

    npm install
    npm run dev        # demo mode until VITE_SCRIPT_URL is set
    npm run build      # production files in /dist

Setup (Google Sheet, Netlify, GitHub): see docs/SETUP.md.

## Changing the look
- Colours and fonts: the variables at the top of `src/styles.css` (`--gold`, `--bg`, `--serif`, …)
- Wording: the files in `src/components/`
- Timetable: `src/data/timetable.ts`
- Scroll animation: `src/lib/useReveal.ts` (turns itself off for visitors who prefer reduced motion)

## Latest change
- The public timetable section is gone. Each student sees **their own grade's** timetable + WhatsApp link after registering,
  and again via **Already registered?** (student phone + parent phone, no passwords).
- This needs the updated `google-apps-script/Code.gs` (it has a `lookup` action). Redeploy it as a new version.
