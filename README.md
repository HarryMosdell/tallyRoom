# Tallyroom

Tallyroom is a client portal for a small accountancy firm. The firm's clients sign in, see the documents the firm needs from them, and which ones are still outstanding.

Built with Next.js, Supabase and TypeScript.

Current version: 1.4

## Setup

You'll need Node 24.11.1 or later, a GitHub account and a free Supabase account.

1. Install dependencies:

   ```
   npm install
   ```

2. Create a new project at [supabase.com](https://supabase.com).

3. In your Supabase project, open **SQL Editor**, create a new query, paste in the contents of `setup.sql` and run it.

4. Copy .env.example to .env.local and configure the five environment variables below. The Supabase values are available under Project       Settings > API Keys. Obtain your Resend API key from Resend and generate your own CRON_SECRET.

--NEXT_PUBLIC_SUPABASE_URL: Your Supabase project URL.

--NEXT_PUBLIC_SUPABASE_ANON_KEY: Your Supabase publishable key.

--SUPABASE_SERVICE_ROLE_KEY: Your Supabase secret service-role key.

--RESEND_API_KEY: Your Resend API key for sending emails.

--CRON_SECRET: A randomly generated secret used to authenticate requests to the overdue-reminders API.
   
5. Create the test clients and their documents:

   ```
   npm run seed
   ```

6. Start the app and open [http://localhost:3000](http://localhost:3000):

   ```
   npm run dev
   ```

7. Run the tests:

   ```
   npm test
   ```

## Test logins

| Client | Email | Password |
|---|---|---|
| Harbour Bakery Ltd | alex@tallyroom.test | trial-pass-1 |
| Northgate Plumbing | sam@tallyroom.test | trial-pass-2 |

## Project structure

```
app/
  login/          sign in and sign out
  dashboard/      the client's document list
  api/export/     month-end document export
lib/
  supabase/       Supabase clients (server and admin)
  email/          outgoing email
scripts/
  seed.ts         test data
tests/            automated tests
setup.sql         database tables and access rules
```

## Contact

Priya Shah, Operations Manager at the firm.

## Automatic Email Reminders

The application includes an API endpoint at `/api/reminders` that identifies outstanding documents more than seven days overdue.

The endpoint:
- Retrieves eligible overdue documents from Supabase.
- Groups documents by client.
- Sends reminder emails using Resend.
- Updates `reminder_sent_at` after successful email delivery to prevent repeat reminders.

A Vercel Cron Job is configured to call the endpoint daily at 09:00 UTC.

The endpoint supports GET requests for scheduled execution and POST requests for manual testing.

**Production requirements:**
- A valid Resend API key.
- A verified sending domain for delivering emails to real clients.
- A configured `CRON_SECRET` matching the scheduled request authentication.


## SMS Reminder Feasibility

### Provider
Twilio was considered as a potential SMS provider because it provides an API that can be integrated into an existing Next.js application.

### Requirements
- Twilio account.
- Account SID.
- Auth Token.
- Twilio phone number capable of sending SMS.
- Environment variables to securely store credentials.

### Client Data
Client phone numbers would need to be stored in client records its own column, within Supabase.

### Consent and Opt-Out
Clients should ideally explicitly agree to receive SMS reminders for privacy purposes. The system would also need to support opt-outs so clients can stop receiving messages if they wish.

### Costs
Twilio charges for sending SMS messages. Costs would vary on message volume and destination.

### Implementation Approach
The existing overdue-document process could be extended to identify clients with overdue documents and trigger SMS reminders through the Twilio API.

### Limitations
SMS functionality has not been implemented. A Twilio account, credentials, sending number, client phone numbers and consent/opt-out handling would need to be configured before production use.