# PayHourCalc.com — Guide de mise en ligne

Ce dossier contient ton site complet : la calculatrice d'heures de travail, le blog (10 articles), et toutes les pages légales nécessaires pour Google AdSense.

---

## 📁 Structure des fichiers

```
payhourcalc/
├── index.html          ← Page d'accueil (la calculatrice)
├── blog.html            ← Liste des articles
├── blog-post.html        ← Modèle d'article (charge le contenu automatiquement)
├── about.html
├── contact.html
├── privacy.html
├── terms.html
├── robots.txt
├── sitemap.xml
├── css/
│   └── style.css
├── js/
│   ├── main.js           ← Thème, menu mobile, FAQ, bouton retour en haut
│   ├── calculator.js      ← Le moteur de calcul (heures, heures sup, paie)
│   ├── blog.js            ← Charge et affiche les articles
│   └── adsense.js         ← Emplacements publicitaires
└── data/
    └── posts.json          ← Les 10 articles de blog (texte)
```

**Important** : garde cette structure de dossiers exacte. Si `css/style.css` se retrouve à la racine au lieu d'être dans le dossier `css/`, le design ne s'affichera plus — c'est l'erreur la plus fréquente.

---

## 🟦 ÉTAPE 1 : Créer ton compte GitHub (si pas déjà fait)

1. Va sur [github.com/signup](https://github.com/signup)
2. Entre ton email, un mot de passe, un nom d'utilisateur
3. Confirme le code reçu par email

---

## 🟦 ÉTAPE 2 : Créer le repository

1. Va sur [github.com/new](https://github.com/new)
2. Repository name : `payhourcalc` (ou ce que tu préfères)
3. Laisse en **Public**
4. Ne coche rien d'autre (pas de README, pas de licence)
5. Clique sur **Create repository**

---

## 🟦 ÉTAPE 3 : Envoyer les fichiers

1. Sur la page de ton repository, clique sur le lien **"uploading an existing file"**
2. Ouvre le dossier `payhourcalc` dézippé sur ton ordinateur
3. Sélectionne **tout le contenu** du dossier (Ctrl+A / Cmd+A) — pas le dossier lui-même, ce qui est dedans
4. Glisse-dépose tout dans la zone GitHub
5. En bas, écris un message ("Premier envoi") et clique sur **Commit changes**

⚠️ **Vérifie bien que les dossiers `css`, `js`, `data` apparaissent comme des dossiers** dans la liste des fichiers GitHub, pas comme des fichiers individuels à la racine.

---

## 🟦 ÉTAPE 4 : Activer GitHub Pages

1. Va dans **Settings** (en haut du repository)
2. Menu de gauche → **Pages**
3. Source : **Deploy from a branch**
4. Branch : choisis **main**, dossier **/ (root)**
5. Clique **Save**
6. Attends 1-2 minutes, rafraîchis la page
7. Ton lien apparaît : `https://TON-PSEUDO.github.io/payhourcalc/`

---

## 🟦 ÉTAPE 5 : Connecter ton nom de domaine (PayHourCalc.com)

Une fois que tu as acheté PayHourCalc.com sur Namecheap :

### Sur GitHub :
1. Va dans **Settings → Pages**
2. Dans le champ **Custom domain**, tape `payhourcalc.com`
3. Clique **Save**
4. Coche **Enforce HTTPS** une fois disponible (peut prendre quelques heures)

### Sur Namecheap :
1. Connecte-toi à Namecheap → **Domain List** → clique sur ton domaine → **Manage**
2. Va dans l'onglet **Advanced DNS**
3. Ajoute ces 4 enregistrements de type **A**, tous avec Host = `@` :
   - `185.199.108.153`
   - `185.199.109.153`
   - `185.199.110.153`
   - `185.199.111.153`
4. Ajoute un enregistrement **CNAME** : Host = `www`, Value = `TON-PSEUDO.github.io`
5. Sauvegarde

La propagation DNS peut prendre de quelques minutes à 24h. Une fois active, ton site sera visible directement sur `payhourcalc.com`.

⚠️ **N'oublie pas** : une fois le domaine connecté, remplace `https://payhourcalc.com` par ton vrai domaine final dans tous les fichiers si tu utilises une adresse différente (recherche-remplace dans `sitemap.xml`, `robots.txt`, et les balises `<link rel="canonical">` de chaque page HTML).

---

## ✏️ Comment ajouter un nouvel article de blog

Tu n'as besoin de modifier **qu'un seul fichier** : `data/posts.json`.

1. Ouvre `data/posts.json` sur GitHub, clique sur le crayon ✏️ pour éditer
2. Copie un article existant (un bloc entre `{` et `}`) comme modèle
3. Modifie les champs :
   - `id` : un identifiant unique, sans espaces (ex: `mon-nouvel-article`)
   - `title`, `excerpt`, `category`, `date` (format `AAAA-MM-JJ`), `readTime`
   - `image` : lien vers une image (Unsplash fonctionne bien)
   - `tags` : liste de mots-clés
   - `metaDescription` : pour le SEO
   - `content` : le texte de l'article en HTML (utilise `<h2>`, `<p>`, `<ul>`, etc.)
4. Ajoute une virgule après le bloc précédent, colle ton nouvel article
5. Vérifie que le JSON reste valide (tu peux copier-coller dans [jsonlint.com](https://jsonlint.com) pour vérifier)
6. Commit changes

L'article apparaîtra automatiquement dans la liste du blog et sur la page d'accueil (si c'est l'un des 3 plus récents), triés par date.

---

## 🎨 Personnaliser les couleurs

Tout est dans `css/style.css`, tout en haut dans le bloc `:root {}` :

| Variable | Rôle |
|---|---|
| `--teal-700` | Couleur principale (boutons, liens) |
| `--teal-900` | Bleu-vert très foncé (afficheur digital, footer) |
| `--amber` | Couleur d'accent (jaune) |
| `--paper` | Fond général du site |

---

## 💰 Activer Google AdSense

1. Connecte d'abord ton nom de domaine (voir Étape 5) — soumets ton site à AdSense avec ton domaine final, pas l'adresse github.io
2. Postule sur [adsense.google.com](https://adsense.google.com)
3. Une fois approuvé, Google te donnera un code à coller dans le `<head>` de chaque page HTML, à l'endroit marqué `<!-- REPLACE WITH YOUR ADSENSE CODE -->`
4. Pour chaque emplacement publicitaire (les blocs avec bordure pointillée "AD SLOT"), remplace le contenu par le code `<ins class="adsbygoogle">` fourni par Google — voir les instructions détaillées dans `js/adsense.js`

---

## 🔍 SEO : prochaines étapes recommandées

1. **Google Search Console** ([search.google.com/search-console](https://search.google.com/search-console)) : ajoute ton site, vérifie la propriété, soumets `sitemap.xml`
2. **Demande l'indexation manuelle** de chaque page importante via "Inspection d'URL"
3. Vise à publier régulièrement de nouveaux articles pour montrer une activité continue à Google
4. Teste ta vitesse sur [pagespeed.web.dev](https://pagespeed.web.dev)

---

## ✅ Fonctionnalités incluses

- **Calculatrice journalière** : heures travaillées, heures sup, paie estimée — gère les shifts de nuit (passage minuit)
- **Calculatrice hebdomadaire** : 7 jours, sauvegarde automatique dans le navigateur, export CSV
- **Mode sombre** persistant
- **10 articles de blog** optimisés SEO (1300-1700 mots chacun), sur des sujets à fort volume de recherche
- **Pages légales complètes** : Privacy Policy, Terms, About, Contact (conformes AdSense)
- **Schema.org** : WebApplication, FAQPage, Article, Blog
- **robots.txt** et **sitemap.xml** prêts

Bonne mise en ligne ! 🚀
