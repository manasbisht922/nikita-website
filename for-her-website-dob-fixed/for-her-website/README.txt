# For Her — Mobile-first apology website

## How to use

1. Open `index.html` in a browser to preview the website.
2. Put your own photos into the `images` folder:
   - `photo1.jpg`
   - `photo2.jpg`
   - `photo3.jpg`
3. Edit the text in `index.html` to make the apology and memories personal.
4. The website works without a backend.

## Important
This is designed for a phone first. Test it on your phone before sending it.

If you want to publish it online, upload the whole folder to a static hosting service.

## DOB lock (new)
The very first thing any visitor sees is a birthdate lock screen. It only
unlocks (revealing the envelope, then the rest of the site) if the date
entered matches one of the accepted birthdates. Nothing else on the page
is reachable — not by scrolling, not by tabbing — until it's unlocked.

The accepted dates are hard-coded in `script.js`, in the `VALID_DOBS`
array near the top (search for "DOB LOCK"). They're listed as
`YYYY-MM-DD` because that's the format the date picker always returns.
Currently: June 5th of 2008, 2009, 2010, or 2011.

Note: since this is a static site with no backend, these dates do live
in the page's JavaScript source and could technically be found by
someone who opens the browser's dev tools — there's no way around that
without a server to check the date instead of the browser.

## Quick Q&A (new)
There is now a short 4-question Q&A screen between the "I'm sorry" letter
and the "Can we talk once?" screen. Each answer is sent to your Formspree
endpoint (https://formspree.io/f/xrpzapgv) using a plain fetch() call —
no email address or API key is ever shown in the page source or to the
visitor. Every submission includes: question, answer, question_number,
website, and a timestamp. If the request fails (e.g. no internet), the
visitor's experience is unaffected — it fails silently in the background.

You can edit the questions/answers by editing the `.qa-question` blocks
inside the "QUICK Q&A" section of index.html.
