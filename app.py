from __future__ import annotations

import os
from datetime import datetime
from flask import Flask, request, jsonify, send_from_directory

# App configuration
app = Flask(
    __name__,
    static_folder=None  # disable Flask built-in /static route; we serve from project root
)


@app.route('/')
def root():
    """Serve the main landing page `index.html`."""
    return send_from_directory('.', 'index.html')


@app.route('/api/health')
def health():
    return jsonify(status='ok', time=datetime.utcnow().isoformat() + 'Z')


@app.route('/api/contact', methods=['POST'])
def contact():
    """Receive contact form submissions from the frontend.

    Expected JSON body: {
        "nom": str,
        "email": str,
        "telephone": str,
        "formation": str | None,
        "message": str | None
    }
    """
    data = request.get_json(silent=True) or {}

    required = ['nom', 'email', 'telephone']
    missing = [k for k in required if not data.get(k)]
    if missing:
        return jsonify(ok=False, error=f"Champs manquants: {', '.join(missing)}"), 400

    # Persist a simple trail locally (no PII beyond what's submitted)
    try:
        # Ensure data directory exists (safer than writing to project root)
        os.makedirs('data', exist_ok=True)

        line = [
            datetime.utcnow().isoformat() + 'Z',
            data.get('nom', '').replace('\n', ' ').strip(),
            data.get('email', '').replace('\n', ' ').strip(),
            data.get('telephone', '').replace('\n', ' ').strip(),
            (data.get('formation') or '').replace('\n', ' ').strip(),
            (data.get('message') or '').replace('\n', ' ').strip(),
        ]
        row = '\t'.join(line) + '\n'
        with open(os.path.join('data', 'submissions.log'), 'a', encoding='utf-8') as f:
            f.write(row)
    except Exception as e:
        # Non-blocking for the user; still return success but include note
        return jsonify(ok=True, warning=f"Enregistré sans écriture locale: {e!s}"), 200

    return jsonify(ok=True), 200


# Optional: serve other files directly (e.g., /catalogue.pdf)
@app.route('/<path:path>')
def static_proxy(path):
    # Serve files from project root (images, JS, CSS, PDFs)
    legacy_path = os.path.join('.', path)
    if os.path.exists(legacy_path):
        return send_from_directory('.', path)

    return jsonify(error='Not found'), 404


if __name__ == '__main__':
    # Production-friendly defaults controlled by env vars
    port = int(os.environ.get('PORT', 5000))
    debug = str(os.environ.get('DEBUG', '0')).lower() in ('1', 'true', 'yes')
    app.run(host='0.0.0.0', port=port, debug=debug)
