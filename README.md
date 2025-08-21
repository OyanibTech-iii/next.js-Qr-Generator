# AI QR Generator

Generate beautiful QR codes with AI suggestions. Inspired by @qr_generator.

## Features
- QR generation with custom size, margin, colors, and error correction level
- Download as PNG
- AI-assisted suggestion for what to encode

## Quickstart

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local`:

```bash
OPENAI_API_KEY=your_openai_key
```

3. Run the dev server:

```bash
npm run dev
```

Then open `http://localhost:3000`.

## Configuration
- Tailwind is preconfigured in `tailwind.config.js` and `styles/globals.css`.
- AI endpoint at `app/api/suggest/route.ts` uses OpenAI `gpt-4o-mini`.

## Notes
- Ensure your `OPENAI_API_KEY` has access to the selected model or change the model name.
- No tracking or storage; QR is generated client-side.
