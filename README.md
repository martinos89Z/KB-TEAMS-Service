# KB TEAM Service — Site et API (Flask)

Site vitrine avec formulaire de contact et redirection WhatsApp, servi par Flask. Prêt pour un déploiement sur Render.

## Structure

- `app.py` — serveur Flask (static, API `/api/health`, `/api/contact`).
- `index.html` — page unique (Tailwind via CDN, Font Awesome).
- `static/` — assets front (images, PDF, JS). Exemple:
  - `static/script.js`
  - `static/logo.png`, `static/plomberie.webp`, ...
  - `static/catalogue.pdf`
- `data/` — journaux (créé si absent):
  - `data/submissions.log`
- `requirements.txt` — dépendances (inclut `gunicorn`).
- `Procfile` — commande de démarrage Render/Railway: `web: gunicorn app:app`.

## Prérequis

- Python 3.9+
- PowerShell (Windows)
- Git (pour pousser sur GitHub)

## Lancer en local

```powershell
# Dans le dossier du projet
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:DEBUG=1
.\.venv\Scripts\python.exe app.py
# Ouvrez http://localhost:5000
```

> Note: `Procfile` et `gunicorn` sont utilisés en production (Render). En local, lancez simplement `python app.py` comme ci-dessus.

## Endpoints principaux

- `GET /` → `index.html`
- `GET /api/health` → `{ status: "ok", time: ISO8601 }`
- `POST /api/contact` — JSON attendu:
  
  ```json
  {
    "nom": "",
    "email": "",
    "telephone": "",
    "formation": "",
    "message": ""
  }
  ```
  
  Écrit un log dans `data/submissions.log` (tab-separated). Retourne `ok:true` même si l'écriture locale échoue (avec `warning`).

## Versionner et pousser sur GitHub

1. Installer Git pour Windows: [git-scm.com/download/win](https://git-scm.com/download/win) (ajouter Git au PATH lors de l'installation).
1. Dans PowerShell, depuis le dossier du projet:

```powershell
git init
git add .
git commit -m "Prepare Flask app for Render: static assets, Procfile, gunicorn, README"
```

1. Créer un dépôt vide sur GitHub (sans README). Copiez l'URL HTTPS, puis:

```powershell
git branch -M main
git remote add origin https://github.com/<votre-utilisateur>/<votre-repo>.git
git push -u origin main
```

## Déploiement sur Render

1. Pousser le code sur GitHub.
2. Render.com → New → Web Service → connecter le repo.
3. Build command: `pip install -r requirements.txt`
4. Start command: `gunicorn app:app`
5. Variables d’environnement:
   - `DEBUG=0` (Render fournit `PORT` automatiquement)
6. Déployer, puis activer HTTPS et lier votre domaine.

### Remarques Render

- Flask sert les assets via `/static/...`. Assurez-vous que vos images/PDF/JS sont bien dans `static/` et que `index.html` y fait référence.
- Les journaux `data/` ne sont pas persistants entre builds (utiliser un stockage externe si nécessaire).

## Bonnes pratiques et sécurité

- Ne pas committer `data/submissions.log` (voir `.gitignore`).
- En prod, `DEBUG` doit être `0`.
- Envisager: rate limiting et CAPTCHA sur `/api/contact`.
- Option: externaliser des constantes (ex. numéro WhatsApp) via variables d’environnement et les injecter côté front.

## Déploiement alternatif

- PythonAnywhere / Railway / Fly.io: utiliser `gunicorn app:app` comme commande. Configurer variables d’environnement et domaine.

## Maintenance

- Mettre à jour les dépendances avec prudence: `pip install -U -r requirements.txt` puis tests locaux.
- Centraliser le JS dans `static/script.js` (éviter le JS inline au maximum).
