# Start here • Current Supabase school portal

**Keep the old project folder as a backup.** Extract this complete ZIP into a fresh folder and open the folder containing package.json in VS Code. Requires Node.js 24. No npm install needed. Keep the server on a trusted computer.

1. Back up the existing database. For an existing public portal run ONLY final-upgrade.sql in Supabase SQL Editor. This adds append-only activity history for the app and enforces one normalized GR number per academic year. No school records are deleted or rewritten. If migration fails because of duplicate records, the transaction rolls back. Review conflicting GR numbers before retrying. Avoid using the old app for edits after promoting students.
2. Stop the previous server. Run npm run cloud. Visit http://127.0.0.1:4322 and sign in with your existing teacher email and password. To keep teacher ID aliases, retain only your previous TEACHER_IDS and PORT settings in .env.local. No admin key needed.
3. npm test runs independent local and simulated tests. npm run dev is an isolated local demonstration on port 4321. It does not use Supabase.
4. Public school footer and staff footer are centered. Certificate signatures retain their document-specific alignment.

## New teacher tools

- The dashboard shows current pupils, teaching staff, book copies and attendance on the latest recorded day. Choose a class bar for the count or a day bar for attendance. Attendance is based on recorded divisions only.
- Excel आयात imports the first worksheet of .xlsx files. Student-Import.xlsx is included. Keep the header row and use up to 500 data rows per batch. No formulas, macros, encryption, pictures or merged cells. Use the standard Excel 1900 date system or ISO dates. Use Text format for IDs, phone numbers and accounts so leading zeros are preserved. Avoid placing sensitive data in spreadsheets unless authorized.
- Fill GR, name, class, year (for example 2026-27), sex (मुलगा, मुलगी, इतर), category (ST, SC, SBC, OBC, OPEN, OTHER). If year is blank, the selected year applies. Verify the preview before confirming. A batch containing errors cannot be submitted. Import is for new students only.
- Excel ↓ exports the filtered columns displayed in register tables. It respects the on-screen masking of account and Aadhaar fields. These reports are not full database backups or import templates.
- वर्गोन्नती creates linked enrollment copies for the next academic year. Choose the source grade, confirm the target and division and deselect any students staying back. The suggested grade advances numeric classes below 10. Other classes require manual entry. Students with a leaving date or archived status are excluded. Earlier records and certificates remain. Existing target-year GR numbers are skipped. A new enrollment carries a copy of student details and photo. Later edits do not sync between years. The limit is 500 records or roughly 13 MB per promotion. Use smaller groups for photos.
- कामकाजाचा इतिहास shows 50 changes per page, with time, teacher email, action, module and abbreviated record ID. Logging begins after the SQL upgrade. It covers database changes to entries and school profile, not page views or sign-ins. Local SQLite uses a shared local identity.
- Changing the birth date fills its Marathi words. Review the spelling and edit it if required. Existing saved certificates are never rewritten automatically.

## Previous features and setup notes

## Student deletion and recovery
Linked records are listed before deletion. To hide a linked student, choose संग्रहित करा and confirm. To restore, select the correct year and जनरल रजिस्टर → सर्व विद्यार्थी → संग्रहित → परत आणा. Archiving retains the GR number and linked records. Unlinked records can still be permanently deleted after confirmation. No database migration needed.

# विद्यावैभव विद्यालय • Final VS Code project

## Start here • existing Vidyavaibhav Portal

1. Stop your old server with Ctrl+C. Extract the full archive to a new folder. Open the folder containing package.json in VS Code. Use Node 24 LTS. Nothing needs to be merged or installed.
2. Run npm run cloud in Terminal. Open http://127.0.0.1:4322 and sign in via शिक्षक प्रवेश with the existing teacher email and password. The app connects to the same Supabase project. Before using cloud mode, run final-upgrade.sql once on your existing portal. Do not rerun initial setup.
3. Optional teacher aliases are server configuration, not saved in Supabase. For T001 etc. set the TEACHER_IDS mapping as in .env.example in your own .env.local. Keep your credentials off shared drives. No secret key is needed.
4. The original database and student images remain in Supabase. No private configuration, local SQLite data or edits made only on your PC are bundled. Local test mode (npm run dev) starts with a new database on port 4321. Use fictitious entries.

## Publishing for families

On the dashboard choose मुख्यपृष्ठावर प्रकाशित करा. Use ＋ सूचना for notices, ＋ उपक्रम for activity stories or ＋ छायाचित्रे for gallery photos. Enter the title and date. Use one approved photo per post. The browser compresses JPG, PNG or WebP up to 12 MB before saving. Use multiple posts for multiple photos. Confirm the photo and text in the preview. Choose प्रकाशित, save and confirm. मसुदा is private. Use प्रकाशन to edit, withdraw or delete posts. Internal notices and private calendar entries are separate.

Visitors see the latest three notices, three activities and six gallery photos by post date. Each section links to the full list. Refresh the homepage to check changes. Publishing is immediate even with a future date. Only publish materials approved for public display. Localhost is visible on this computer only until the server is hosted.

## Phase 6

- पोषण आहार records a daily menu, meal group, attendance, servings, grain use, cost and responsible person. Enter one menu per group per day. Avoid entering a school total and its class subtotals together. Counts are meals served, not distinct students. A missing cost suppresses the overall average. Costs do not automatically create ledger entries.
- आरोग्य नोंद records individual visits, measurements, examiner, notes, next appointment and completion. इतिहास shows linked visits across years. Mark follow-ups completed when appropriate. Date filters use the visit date. Keep health reports and downloads private.

## Phase 7

लेखापाल records income and expenditure in rupees with category, party, payment mode and reference. Use पावती for receipts and vouchers. Repeated reference numbers in the receipt field are blocked within a transaction type and academic year. Totals use paise. The opening balance includes earlier matching entries in the selected academic year. No prior-year carryover. Clear filters for the whole year. CSV exports contain filtered rows and totals. Use छापा for grouped monthly and category summaries. Records remain editable and deletable by approved teachers. This is a school register without an immutable audit trail.

## Installation only for older School-Header projects
If you already use the public portal, skip this section.
Verify the saved school name, codes and contact email are suitable for public display. In the existing Supabase project's SQL Editor run **upgrade.sql** once. Ignore fresh-install. The script keeps school records, IDs, users and memberships, disables the old automatic headmaster provisioning trigger, permits approved teachers to edit the school profile, and exposes a read-only public feed. That feed includes school profile fields and only publication posts explicitly marked प्रकाशित. No privileged key is used. Stop older servers and remove the old admin secret from their configuration. Do not distribute your previous .env.local.

The existing headmaster login works as an ordinary teacher. No account creation, promotion or registration UI remains. Keep public Supabase signup disabled. To grant access the project administrator creates a confirmed email/password user in Authentication, checks their UUID and executes this in SQL Editor with that UUID:

    insert into public.school_teachers(id,role) values ('REPLACE_WITH_USER_UUID','teacher') on conflict(id) do nothing;

Removing the membership revokes future data access. Removing an ID alias alone does not revoke email access. No change is required to existing memberships.

## Publish
The teacher dashboard keeps the 22 services and private notices. Open प्रकाशन → नवीन नोंद. Choose a section, title, date and optional text and image (JPEG/PNG/WebP up to 12 MB before compression). Use मसुदा while preparing, then प्रकाशित to make it public. Confirm the prompt and check the visitor page in a separate tab after refreshing. Set back to मसुदा or delete to remove it. Use only school-approved content and photos. The supplied school group photograph and logo appear publicly. History, staff profiles, committee names and messages must be supplied by the school. No private staff details or old notices are copied automatically. School profile changes are public immediately. The school logo and main photo are in web/. Replace these locally if needed. New certificates store the verified school details at save time.

## Local sample mode
npm run dev uses an independent SQLite database on port 4321 by default. Use the terminal code. Test with fictional data only. Local entries do not sync. npm test runs SQLite integration tests, simulated DOM checks and a mocked Supabase test. No live project changes are made by these tests.

## Hosting
Running on localhost does not make the site public on the internet. Use a Node 24 host with HTTPS, one instance and npm run cloud. Set PUBLIC_ORIGIN to the exact https origin without a trailing slash, configure TEACHER_IDS as a private environment variable and use the host's PORT. Preserve the Host header. Add the HTTPS root to Auth redirect URLs. Use the Node server, not static file hosting. Never upload .env.local or private/. Confirm public access, denied anonymous writes, staff login, publication and logout before launch. Sessions are held in memory. Sign in again after refreshing. The UI signs out after approximately 15 idle minutes. All approved teachers have the same access to private school data. The app loads the full register and images into teacher sessions. Review access, backup and privacy requirements before storing sensitive data.

## Only for a new database
Use fresh-install/setup.sql then fresh-install/school-details.sql then upgrade.sql and final-upgrade.sql. Update site and publishable key in server.js for a different project. Create the first teacher via the administrator procedure above.
