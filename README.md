# Wyoming Trust Attorney - Portal Documentation Site

A clean, branded documentation site for the WTA Client Portal project.

## Quick Deploy to Vercel

1. Push this folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Vercel will auto-detect Next.js and deploy

That's it! Your docs site will be live at a `.vercel.app` URL.

## Optional: Custom Domain

To use a custom domain like `docs.wyomingtrustattorney.com`:

1. In Vercel dashboard, go to your project Settings → Domains
2. Add `docs.wyomingtrustattorney.com`
3. Add the DNS records Vercel provides to your domain registrar

## Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000
```

## Project Structure

```
├── app/
│   ├── globals.css      # Brand styles
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Main page with content
├── components/
│   ├── Sidebar.tsx      # Navigation sidebar
│   └── MarkdownRenderer.tsx
├── content/
│   ├── overview.ts      # Overview content
│   ├── prd.ts           # PRD content
│   ├── architecture.ts  # Architecture content
│   ├── database.ts      # Database schema
│   ├── screens.ts       # Screen specs
│   ├── questionnaires.ts
│   ├── emails.ts
│   └── prompt.ts
└── package.json
```

## Brand Colors

| Name | Hex |
|------|-----|
| Primary Blue | #1E40AF |
| Sage Green | #BFCC94 |
| Lavender | #E3DBE6 |
| Coral | #ED6A5A |
| Near Black | #161118 |
| Mauve Gray | #887880 |
| Off White | #FFFCFC |

## Fonts

- **Headings:** DM Serif Display
- **Body:** Open Sans
