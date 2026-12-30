# Invitation numérique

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
