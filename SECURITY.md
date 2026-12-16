# Política de Segurança

## Reportar vulnerabilidade
Abra um *Security Advisory* privado no GitHub (aba **Security → Report a vulnerability**).
Não abra issues públicas para falhas de segurança.

## Medidas implementadas
| Camada | Medida |
|---|---|
| Código | Parser próprio — **sem `eval`/`new Function`** (regra de lint bloqueia); limites de tamanho e profundidade (anti-DoS) |
| Navegador | CSP restritiva (meta + header), `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` |
| Dependências | Poucas devDependencies, `npm ci` com lockfile, `npm audit`, Dependabot |
| CI | CodeQL (SAST), gitleaks (segredos), Trivy (imagem), permissões mínimas por job |
| Container | Multi-stage, imagem final nginx *unprivileged* (não-root), healthcheck |
| Entrega | Imagem com atestado de proveniência (SLSA) no GHCR |

## Hardening recomendado no GitHub (Settings)
- Proteger a branch `main`: exigir PR + checks `CI` e `CodeQL` + revisão
- Ativar *Secret scanning* + *Push protection* e *Dependabot alerts*
- Para maior rigor, fixar as Actions por **SHA de commit** em vez de tag
