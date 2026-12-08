LOVEMOM.NET — NETLIFY PUBLISHING FILES
Approved version prepared November 23, 2026

UPLOAD TO YOUR EXISTING NETLIFY SITE
1. Download and unzip LoveMom_Netlify_Ready_to_Publish.zip.
2. Open the extracted folder. It should contain index.html, seven other HTML pages,
   this README, and the assets folder together at the top level.
3. Sign in to Netlify and open your existing LoveMom project.
4. Open Deploys and drag the entire extracted folder into the deployment drop zone.
   The project dashboard may also show a drop zone under Production deploys.
5. Wait for Netlify to finish the deployment, then open your site's address.

Upload the complete extracted folder, including assets. These are finished static
website files; no build command or additional software installation is needed.
This package updates the files when you upload it to your existing project.

Netlify's instructions:
https://docs.netlify.com/deploy/create-deploys/#drag-and-drop
https://docs.netlify.com/start/quickstarts/netlify-drop-quickstart/

PAGES INCLUDED
Home | Our Mission | Help & Support | Volunteer | Our Story |
Advocacy & Action | News | Contact

APPROVED UPDATES INCLUDED
- Home: circular photo holders, with the smaller photo positioned lower.
- Our Mission: photos in the circular loops of an infinity symbol.
- Contact: Harlow's first-birthday photo in the second square.
- Our Story: the approved wording changes and closing "Love, Mom";
  the family-disagreement sentence is removed. The photos sit beside the
  introduction on desktop and tablet widths, with a stacked layout on phones.
- Email links: a choice of an email app, Microsoft 365 / Outlook work email,
  Gmail, or copying the email address.

OPEN A LOCAL COPY
Open index.html in a browser and use the navigation to move through all eight tabs.

REPLACING PHOTOGRAPHS
All eight photo holders remain individually replaceable.
1. Save the replacement image in assets/photos/.
2. Open assets/site-config.js in a text editor.
3. Update the matching photo key with its new relative file path, for example:
   homeGirls: 'assets/photos/new-family-photo.jpg',
4. Save the file and upload the complete updated folder to Netlify again.

CURRENT PHOTO KEYS
homeGirls — larger homepage circle: Emory and Harlow
homeNina — smaller homepage circle: Nina with the girls
missionLeft — left infinity loop: Emory
missionRight — right infinity loop: Harlow
storyFamily — first rectangular Our Story photograph
storyGirls — second rectangular Our Story photograph
contactJustineEmory — first square Contact photograph
contactJustineHarlow — second square Contact photograph: Harlow's first birthday

To try a temporary photo in your browser, add ?edit=photos to a page address,
for example index.html?edit=photos or our-mission.html?edit=photos.
Use the Change photo control. These temporary previews are not saved to the
website files; use site-config.js for permanent changes.

EMAIL ADDRESSES
contact@lovemom.net — general contact
help@lovemom.net — Help & Support
volunteer@lovemom.net — Volunteer
news@lovemom.net — News and Advocacy & Action

An email link offers ways to compose a message or copy the address. Sending the
message happens in the visitor's chosen email service. The email-app option
depends on the visitor's device having an email application configured.

CORRESPONDENCE AND SITE STATUS
The Advocacy & Action page keeps the approved letter titles and their current
pending-review / not-yet-posted statuses. Add the corresponding document and
response links when they are ready.
The approved under-construction notice remains on the pages.
