# Updating Your Personal Website

All personal profile details, bio, skills, projects, work experience, education, certifications, and contact links live in **one file**:

- [`src/data/portfolio.ts`](./src/data/portfolio.ts)

## How to Request Updates via Your AI Assistant

Because all content is centralized in `src/data/portfolio.ts`, you can ask your AI assistant in plain English to make updates, such as:

- *"Add a new project called X under GenAI with this GitHub URL and image `/assets/x.jpg`."*
- *"Update my current role at Handshake or add a new internship to `experiences`."*
- *"Change my headline, availability badge, or resume link."*
- *"Update `profile.siteUrl` to my new `.cv` domain once connected."*

## Local Development & Verification

```bash
npm run dev      # Start local preview server
npm run lint     # Run ESLint checks
npm run build    # Verify production build
```
