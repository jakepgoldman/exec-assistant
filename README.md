# Exec Assistant

A personal todo assistant that works via SMS. Text your Twilio number to manage your todo list with AI-powered summarization.

## Features

- **Add todos**: Just text any message and it gets summarized and saved
- **List todos**: Text "list" to see all your active todos
- **Complete todos**: Text "done 1" to complete todo #1
- **Help**: Text "help" for available commands

## Setup

### 1. Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) account
- A [Twilio](https://twilio.com) account with an SMS-capable phone number
- An [Anthropic API key](https://console.anthropic.com/)

### 2. Database Setup

1. Create a new Supabase project
2. Go to the SQL Editor in your Supabase dashboard
3. Run the SQL in `supabase/schema.sql` to create the todos table

### 3. Environment Variables

Copy the example environment file and fill in your credentials:

```bash
cp .env.example .env
```

Required variables:
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_ANON_KEY` - Your Supabase anon/public key
- `ANTHROPIC_API_KEY` - Your Anthropic API key
- `TWILIO_ACCOUNT_SID` - Your Twilio Account SID
- `TWILIO_AUTH_TOKEN` - Your Twilio Auth Token

### 4. Install Dependencies

```bash
npm install
```

### 5. Run the Server

Development mode (with hot reload):
```bash
npm run dev
```

Production mode:
```bash
npm run build
npm start
```

### 6. Configure Twilio Webhook

1. Deploy your server to a public URL (e.g., using ngrok for local development, or deploy to a cloud provider)
2. In the Twilio Console, go to your phone number's configuration
3. Set the "A Message Comes In" webhook URL to: `https://your-domain.com/sms/webhook`
4. Make sure the HTTP method is set to POST

## Usage

Text your Twilio number:

| Message | Action |
|---------|--------|
| `Buy groceries tomorrow` | Adds "Buy groceries" to your todos |
| `list` | Shows all your active todos |
| `done 1` | Marks todo #1 as complete |
| `help` | Shows available commands |

## Architecture

```
src/
├── index.ts           # Express server entry point
├── config.ts          # Environment configuration
├── types.ts           # TypeScript type definitions
├── routes/
│   └── sms.ts         # Twilio webhook handler
└── services/
    ├── claude.ts      # Claude AI for message summarization
    └── supabase.ts    # Database operations
```

## Local Development with ngrok

For local development, use ngrok to expose your local server:

```bash
# Start your server
npm run dev

# In another terminal, start ngrok
ngrok http 3000
```

Then use the ngrok URL as your Twilio webhook.
