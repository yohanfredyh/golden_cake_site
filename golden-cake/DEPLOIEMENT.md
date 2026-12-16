# Mise en ligne de GOLDEN CAKE

Le site est hébergé sur **Vercel** (relié au dépôt GitHub) et utilise une base **Supabase** en ligne
(produits, commandes, photos, comptes d'administration).

> ⚠️ Ne jamais publier les clés secrètes (fichier `.env.local`, messages publics, captures d'écran).

## 1. Base de données Supabase

1. Créer un compte sur <https://supabase.com> puis **New project** :
   - nom : `golden-cake` ;
   - région : **West EU (Paris)** ou **West EU (London)**, les plus proches du Sénégal ;
   - choisir un mot de passe de base de données solide et le conserver en lieu sûr.
2. Relier le projet local au projet en ligne, depuis le dossier `golden-cake` :
   ```bash
   npx supabase login                 # ouvre le navigateur
   npx supabase link --project-ref <identifiant-du-projet>   # demande le mot de passe de la base
   npx supabase db push --include-seed                       # schéma, espaces de stockage, produits de départ
   ```
   L'identifiant du projet figure dans l'adresse du tableau de bord : `supabase.com/dashboard/project/<identifiant>`.
3. Dans **Authentication → Sign In / Providers** : désactiver **Allow new users to sign up**
   (les comptes d'administration sont créés par le script ci-dessous, jamais par inscription publique).
4. Dans **Authentication → URL Configuration** : *Site URL* = adresse publique du site (ex. `https://golden-cake.vercel.app`).
5. Dans **Project Settings → API Keys**, noter :
   - l'URL du projet (`https://<identifiant>.supabase.co`) ;
   - la clé **publishable** (publique) ;
   - la clé **secret** (serveur uniquement).

### Compte administrateur

Avec l'URL et la clé secrète du projet en ligne dans un fichier `.env.production.local` (non commité) :

```bash
node --env-file=.env.production.local scripts/create-admin.mjs adresse@exemple.com
```

Le script affiche un mot de passe provisoire, à changer dès la première connexion (admin → **Mon compte**).

## 2. Hébergement Vercel

1. Créer un compte sur <https://vercel.com> **avec GitHub**.
2. **Add New → Project** → importer le dépôt `golden_cake_site`.
3. **Root Directory** : `golden-cake` (le site est dans ce sous-dossier du dépôt).
4. **Environment Variables** :

   | Variable | Valeur |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | clé publishable |
   | `SUPABASE_SECRET_KEY` | clé secret (**sensible**) — ou, à défaut, `SUPABASE_SERVICE_ROLE_KEY` avec la clé « service_role » (onglet *Legacy API keys*) |
   | `RATE_LIMIT_SALT` | longue chaîne aléatoire (**sensible**) |
   | `NEXT_PUBLIC_WHATSAPP_NUMBER` | `221763838297` |
   | `NEXT_PUBLIC_CONTACT_PHONE` | `+221 77 762 72 02` |
   | `NEXT_PUBLIC_OPENING_HOURS` | `Du lundi au samedi, de 10 h à 20 h` |
   | `NEXT_PUBLIC_LOGO_AVAILABLE` | `false` (tant que le logo officiel n'est pas fourni) |
   | `NEXT_PUBLIC_SITE_URL` | facultatif : nom de domaine définitif, ex. `https://www.goldencake.sn` |

5. **Deploy**. Ensuite, chaque envoi sur la branche `main` met le site à jour automatiquement.

Une variable `NEXT_PUBLIC_…` modifiée n'est prise en compte qu'après un nouveau déploiement
(Vercel → **Deployments** → **Redeploy**).

## 3. Vérifications après la mise en ligne

```bash
E2E_BASE_URL=https://<adresse-du-site> npx playwright test e2e/parcours-client.spec.ts
```

Puis, à la main : passer une commande d'essai, la retrouver dans l'administration, et la supprimer
(ou la marquer « Annulée »).

## Paiement en ligne

Non connecté : aucun paiement n'est encaissé sur le site. Voir l'administration → **Paiement**
et `src/lib/payments/config.ts` pour la marche à suivre.
