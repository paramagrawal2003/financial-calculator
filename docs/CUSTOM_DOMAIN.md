# Custom Domain Setup (Simple)

This project is ready to be public. To use your own domain, follow one hosting path below.

## Option A: Vercel (Easiest)
1. Push this project to GitHub.
2. Go to vercel.com and import the GitHub repo.
3. Click Deploy.
4. In Vercel project: Settings -> Domains.
5. Add your domain (example: `yourdomain.com`).
6. Vercel will show DNS records to add at your domain registrar.
7. Add the records in your registrar DNS panel.
8. Wait for DNS to propagate (5 minutes to 24 hours).

## Option B: Netlify
1. Push this project to GitHub.
2. Go to netlify.com and add new site from Git.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Deploy site.
6. In Site settings -> Domain management, add custom domain.
7. Add DNS records shown by Netlify in your domain registrar.

## Option C: GitHub Pages (already configured)
1. Push code to `main` branch.
2. GitHub -> repo Settings -> Pages -> Source: GitHub Actions.
3. Add file `public/CNAME` with your domain only, for example:

```
cfatool.yourdomain.com
```

4. Commit and push.
5. In your DNS provider, add:
- For subdomain: CNAME -> `<username>.github.io`
- For root domain: A/ALIAS records to GitHub Pages IPs.

## Registrar DNS examples
- Namecheap, GoDaddy, Cloudflare, Squarespace Domains all support this.
- If asked for TTL, use default.

## Important
- You must own the domain first.
- HTTPS certificate is usually automatic on Vercel/Netlify/GitHub Pages after DNS is correct.
