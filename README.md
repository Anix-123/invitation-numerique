# Invitation numérique

[![Déploiement du site](https://img.shields.io/github/actions/workflow/status/Anix-123/invitation-numerique/pages.yml?branch=main&label=site)](https://anix-123.github.io/invitation-numerique/)
[![Licence : MIT](https://img.shields.io/badge/licence-MIT-green)](LICENSE)
[![Technologies : Next.js, React, TypeScript](https://img.shields.io/badge/tech-Next.js%20%7C%20React%20%7C%20TypeScript-blue)](#)
[![Dernier commit](https://img.shields.io/github/last-commit/Anix-123/invitation-numerique?label=mise%20%C3%A0%20jour)](https://github.com/Anix-123/invitation-numerique/commits/main)

Plateforme web d'invitations numériques interactives (prototype visuel).

## Technologies

- Next.js (App Router) et React
- TypeScript
- Tailwind CSS
- ESLint

## Structure du dépôt

```
.
├── src/
│   ├── app/                   pages, mise en page et styles globaux (Next.js)
│   └── components/invitation/InvitationFlow.tsx   parcours d'invitation
├── .github/workflows/pages.yml   déploiement
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

## Développement

Prérequis : Node.js 20.9 ou plus récent.

```bash
npm install
npm run dev    # serveur de développement sur http://localhost:3000
npm run build  # version de production
```

Les scripts exacts sont dans `package.json` (`dev`, `build`, `start`, `lint`).

## Déploiement

Le site est publié automatiquement par le workflow `.github/workflows/pages.yml`.

## Licence

MIT — voir [LICENSE](LICENSE).
