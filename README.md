# Calculadora Web

Calculadora simples (HTML/CSS/JS puro) com pipeline CI/CD, verificações de segurança e deploy.

## Rodar localmente
```bash
npm install
npm start            # http://localhost:3000
npm test             # testes (node:test)
npm run lint
npm run build        # gera ./dist
```

## Docker
```bash
docker build -t calculadora-web .
docker run --rm -p 8080:8080 --read-only --tmpfs /tmp --tmpfs /var/cache/nginx \
  --cap-drop ALL --security-opt no-new-privileges calculadora-web
# http://localhost:8080
```

## Estrutura
```
src/                 app (index.html, calc.js, app.js, style.css)
tests/               testes unitários + casos de ataque
scripts/             build e servidor de dev
Dockerfile           multi-stage, runtime não-root
nginx.conf           headers de segurança
.github/workflows/   ci.yml · codeql.yml · deploy.yml
```

## Pipeline
1. **CI** (PR/push): lint → testes (Node 20/22) → build → `npm audit` → gitleaks → build Docker + Trivy
2. **CodeQL**: análise estática em PR e semanalmente
3. **Deploy** (após CI verde na `main`): GitHub Pages **e** imagem no `ghcr.io` com proveniência

## Ativar o deploy
1. Suba o repositório para o GitHub
2. *Settings → Pages → Source: **GitHub Actions***
3. Faça push na `main` — o site fica em `https://<usuario>.github.io/<repo>/`
4. Imagem: `docker pull ghcr.io/<usuario>/<repo>:latest`

Veja [SECURITY.md](SECURITY.md).
