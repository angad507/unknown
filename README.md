# THE NOTHING SOCIETY

A frontend-only coming soon experience for an invitation-only society.

## Local development

```sh
npm install
npm run dev
```

The fictional starting count defaults to `1,284`. Set `VITE_WAITLIST_BASELINE` in `.env.local` to change it. Count and duplicate-email state live in `sessionStorage` for the current browser session only. No email address is sent to a server or third party.

## Deployment

Import the repository into Vercel as a Vite project. The production build is `npm run build`, with output in `dist`. No environment variables or storage integrations are required unless you want to change the demonstration baseline.

The waitlist is a local demonstration. It does not collect or deliver email addresses and its counter is not a real global registration count.
