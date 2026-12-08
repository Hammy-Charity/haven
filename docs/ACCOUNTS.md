# Applications, sign-in, dashboards and admin

## How it works

1. **An organization applies** at `/apply`. The application is saved as **pending** (`applications` table), you get an email alert, and they get a confirmation.
2. **You review** at `/admin`: read the application, add private notes, and arrange the onboarding call.
3. **Onboarding interview.** During or after the call, fill in the form on the application page: the name on the website, a summary, the template they chose, their web address, their own domain if they have one, the mobile money providers and payout account, and your interview notes.
4. **Approve.** Saving that form approves the application, creates the organization (status *Setting up*), creates their account and emails them a one-time sign-in link. Or decline, with an optional polite email.
5. **Publish.** When their site is ready, click **Publish site** under *Member organizations*. It then appears on the public Organizations page.
6. **Members sign in** at `/sign-in` with their email. There is no password and no public sign-up: a link only arrives for addresses you invited.

Their **dashboard** has: an overview, donations (by month, project and payment method, plus every gift), visitors (per day, where they came from and which countries), posting updates with a photo, site settings (story, contacts, template, own domain) and downloads (a supporter CSV and a printable grant report).

## Admin control and the Givehall team

- **Overview** (`/admin`): totals across all members, every organization's money raised, gifts, visitors and last update in one table, and recent activity.
- **Each organization** (`/admin/organizations/<slug>`): the same donation and visitor numbers the members see, plus supporter emails and a CSV export. You can also see and hide their updates, manage who can sign in for them, see their payout account and interview notes, edit any of their details, switch on their own domain and publish or pause their site.
- **Team & activity** (`/admin/team`): add teammates with a role, change roles or remove people, see who is researching or can approve what, and read the activity log.
- **Activity log:** approvals, declines, notes, assignments, edits, hidden updates, sign-in changes, team changes and supporter-list downloads are recorded with who did them. The database doesn't allow editing or deleting log entries.
- Database setup, including making yourself the owner: see [DATABASE.md](DATABASE.md).

## Who is who

- **Organization:** a member charity. Signs in to its own dashboard (`/dashboard`) and only ever sees its own data. Accounts live in `org_members`.
- **Owner (you):** everything. Gives the final yes or no, chooses which staff may approve which organizations, and manages the team.
- **Staff:** sees every organization's data and activity, edits organizations, prepares onboarding and assigns volunteers. Approves an application only when the owner has delegated that one to them; otherwise recommends.
- **Volunteer:** sees only the applications they're assigned to. Researches them, adds notes, ticks the checks and recommends. Never sees donations, supporters or visitors.

Everyone uses the same sign-in page and lands in the right place: the team in `/admin` (volunteers on Applications), organizations in `/dashboard`. An account is either in `admins` or in `org_members`, so nobody ends up in both by accident.

## Research, recommend, decide

1. A new application arrives **In review**. You or staff open it and, under **Who's on this**, assign one or more volunteers to research it. They get an email.
2. Optionally, you **delegate** the final decision on that application to a staff member. Only you can do this.
3. The volunteer (or staff) checks references and registration, has a call, adds notes and **recommends** approve or decline with a reason. Staff also fill in the onboarding details.
4. It moves to **Ready for your approval** for you and for any staff you delegated it to, and each of them gets an email.
5. One of them **gives final approval** (creates the organization, website and sign-in, and emails the invite), **declines**, or **sends it back** with a question.
6. The database enforces the same rules (`0003_roles_and_assignments.sql`): volunteers can only read applications they're assigned to, and only you or a delegated staff member can set approved or declined.

## Demo mode

With no Supabase keys the whole thing runs on sample data in `data/mock.ts`. The sign-in page then shows **Try the demo** buttons, and nothing is saved or emailed. Real donation numbers need the payment provider (Flutterwave) connected. Its webhook writes to the `donations` table.

## Setting it up for real (you do this; it needs your accounts)

**Supabase:** follow [DATABASE.md](DATABASE.md).

**Resend (email)**
1. Create an account at resend.com and verify the domain you will send from. That means adding the DNS records it gives you in Cloudflare.
2. Create an API key and set `RESEND_API_KEY`, `EMAIL_FROM` and `ADMIN_EMAIL` in `.env.local`.

**Still to build:** visit counting on member sites (a small tracking call that fills `page_views`), and the Flutterwave webhook for donations.
