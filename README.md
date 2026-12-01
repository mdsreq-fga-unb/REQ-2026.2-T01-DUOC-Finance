# 🏢 DUOC Finance — Sistema de Gestão Financeira e Departamento Pessoal

[![UnB/FGA](https://img.shields.io/badge/UnB-FGA-blue)](https://fga.unb.br/)
[![Disciplina](https://img.shields.io/badge/Requisitos--de--Software-2026.2-green)](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance)
[![Documentation](https://img.shields.io/badge/Docs-MkDocs--Material-gold)](https://mdsreq-fga-unb.github.io/REQ-2026.2-T01-DUOC-Finance/)
[![Contributing](https://img.shields.io/badge/Contributing-Guia-orange)](./CONTRIBUTING.md)

> **Projeto da Disciplina de Requisitos de Software (2026.2)**  
> **Universidade de Brasília (UnB) — Campus Faculdade do Gama (FGA)**  
> **Docente:** Prof. Dr. George Marsicano  

---

## 📌 Sobre o Projeto

O **DUOC Finance** é uma solução digital desenvolvida para a empresa **DUOC Arquitetura e Engenharia LTDA**, com o objetivo de centralizar e automatizar o fluxo sociotécnico de **Departamento Pessoal e Gestão Financeira por Contrato**. O sistema resolve a fragmentação causada por planilhas desconectadas, unificando o registro de ponto, o Relatório de Viagem Técnica (RVT), o cálculo de folha de pagamento e a apuração do custo real de mão de obra por projeto em conformidade com a LGPD.

---

## 👥 Equipe de Desenvolvimento (Cascata Ágil)

| Foto | Integrante | GitHub | Matrícula | Responsabilidade Principal |
| :---: | :--- | :---: | :---: | :--- |
| <img src="https://github.com/EricAraujoBsB.png" width="64" height="64" style="border-radius: 50%; border: 2px solid #DAA520;" alt="Eric Araújo"> | Eric Araújo | [@EricAraujoBsB](https://github.com/EricAraujoBsB) | 200064053 | Product Owner (PO) e Engenheiro de Requisitos, Interface Estratégica e Visão de Produto |
| <img src="https://github.com/szervinsk.png" width="64" height="64" style="border-radius: 50%; border: 2px solid #DAA520;" alt="Matheus Ribeiro"> | Matheus Ribeiro Szervinsk | [@szervinsk](https://github.com/szervinsk) | 231011749 | Scrum Master (SM), Co-PO e Engenheiro de Requisitos, Facilitação e Modelagem Sociotécnica |
| <img src="https://github.com/Matheus-S-Camargo.png" width="64" height="64" style="border-radius: 50%; border: 2px solid #DAA520;" alt="Matheus Saraiva Camargo"> | Matheus Saraiva Camargo | [@Matheus-S-Camargo](https://github.com/Matheus-S-Camargo) | 241011475 | Arquiteto de Software, Banco de Dados Relacional e Infraestrutura Docker |
| <img src="https://github.com/Gustavo2703.png" width="64" height="64" style="border-radius: 50%; border: 2px solid #DAA520;" alt="Gustavo"> | Gustavo | [@Gustavo2703](https://github.com/Gustavo2703) | 241025659 | Gestão de Qualidade (QA), Automação de Testes e Governança DoR/DoD |
| <img src="https://github.com/gih7915.png" width="64" height="64" style="border-radius: 50%; border: 2px solid #DAA520;" alt="Giovana Ferreira"> | Giovana Ferreira | [@gih7915](https://github.com/gih7915) | 231034707 | Interface Humano-Computador (IHC), Design UI/UX e Frontend React |
| <img src="https://github.com/Pnery2004.png" width="64" height="64" style="border-radius: 50%; border: 2px solid #DAA520;" alt="Paulo Nery"> | Paulo Nery | [@Pnery2004](https://github.com/Pnery2004) | 221008740 | Engenheiro Backend, APIs RESTful e Motor de Regras Financeiras |

---

## 🔗 Links Úteis e Documentação

- 🌐 **Site da Documentação (GitHub Pages):** [Acessar Documentação Completa](https://mdsreq-fga-unb.github.io/REQ-2026.2-T01-DUOC-Finance/)
- 📑 **Visão do Produto e Projeto:** Disponível na aba de Capítulos do nosso site MkDocs.
- 🎨 **Figma / Prototipagem:** [Link do Projeto no Figma](https://figma.com/)
- 🤝 **Cliente Parceiro:** DUOC Arquitetura e Engenharia (Representante: Maria Beatryz Vieira de Sousa | CNPJ: `53.616.784/0001-43`)
- 🌐 **Site da Empresa:** [https://www.duoc.eng.br/](https://www.duoc.eng.br/)
- 🌐 **Sistema da DuoC Finance:** [https://www.finance.duoc.eng.br/]

### Credenciais de acesso (provisório para acesso):

| Perfil | Email | Senha |
| :--- | :--- | :--- |
| Administrador do Sistema (`ADMIN_SISTEMA`) | contateste01@duoc.com.br | `contateste27` |
| Administrador Financeiro (`ADMIN_FINANCEIRO`) | financeiro.teste@duoc.com.br | `financeiro2027` |
| Gestor de Obras (`GESTOR_OBRAS`) | gestor.teste@duoc.com.br | `gestorobras27` |
| Técnico de Campo (`TECNICO_CAMPO`) | tecnico.rbac.teste@duoc.com.br | `testetecnico27` |

---

## 📁 Estrutura do Repositório

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md        # Template para reporte de bugs e divergências
│   │   ├── doc_update.md        # Template para atualização de documentação
│   │   └── feature_request.md   # Template para novos requisitos / funcionalidades
│   ├── workflows/
│   │   ├── ci.yml               # Verificações de lint, tipos, testes e build
│   │   └── deploy.yml           # Pipeline de build e deploy no GitHub Pages
│   └── PULL_REQUEST_TEMPLATE.md # Template padronizado de Pull Requests
├── backend/                     # API REST em NestJS (TypeScript) + Prisma ORM + Dockerfile de desenvolvimento
├── frontend/                    # SPA em React + Vite + Tailwind CSS (TypeScript) + Dockerfile de desenvolvimento
├── docs/                        # Código-fonte da documentação (Markdown e assets)
├── docker-compose.yml           # Orquestração local: frontend, backend e PostgreSQL
├── .env.example                 # Variáveis de ambiente de desenvolvimento (copiar para .env)
├── mkdocs.yml                   # Arquivo de configuração do MkDocs Material
├── requirements.txt             # Dependências Python para MkDocs
├── CONTRIBUTING.md              # Guia completo de contribuição, Git e Commits
├── .gitignore                   # Arquivos e pastas ignorados no versionamento
└── README.md                    # Apresentação institucional do repositório
```

---

## 🚀 Como Executar a Documentação Localmente

### Pré-requisitos
- Python 3.10 ou superior
- `pip` e `virtualenv`

### Passo a Passo

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance.git
   cd REQ-2026.2-T01-DUOC-Finance
   ```

2. **Crie e ative um ambiente virtual:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # No Windows: venv\Scripts\activate
   ```

3. **Instale as dependências:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Inicie o servidor de desenvolvimento do MkDocs:**
   ```bash
   mkdocs serve
   ```
   Acesse a documentação no navegador através do endereço: `http://127.0.0.1:8000/`.

---

## 🐳 Como Executar a Aplicação (Docker)

O ambiente de desenvolvimento sobe **frontend**, **backend** e **banco de dados** com um único comando, sem precisar instalar Node.js ou PostgreSQL na máquina.

### Pré-requisitos
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (ou Docker Engine + Docker Compose v2)
- No Windows com WSL 2: ativar a integração da distro em *Docker Desktop → Settings → Resources → WSL Integration*

### Passo a Passo

1. **Crie o arquivo de variáveis de ambiente** (opcional, os valores padrão já funcionam):
   ```bash
   cp .env.example .env
   ```

2. **Suba todos os serviços:**
   ```bash
   docker compose up --build
   ```

3. **Acesse:**

   | Serviço | Endereço |
   | :--- | :--- |
   | Frontend (React + Vite) | `http://localhost:5173` |
   | Backend (NestJS) | `http://localhost:3000/api` |
   | Health check (API + banco) | `http://localhost:3000/api/health` |
   | PostgreSQL | `localhost:5432` (usuário `duoc`, senha `duoc`, banco `duoc_finance`) |

Alterações salvas em `frontend/` e `backend/` são recarregadas automaticamente, sem rebuild.

### Comandos Úteis

| Ação | Comando |
| :--- | :--- |
| Subir em segundo plano | `docker compose up --build -d` |
| Parar os serviços | `docker compose down` (ou `Ctrl+C` se estiver em primeiro plano) |
| Ver logs de todos os serviços | `docker compose logs -f` |
| Ver logs de um serviço | `docker compose logs -f backend` (ou `frontend`, `db`) |
| Ver status dos contêineres | `docker compose ps` |
| Abrir o terminal do banco | `docker compose exec db psql -U duoc -d duoc_finance` |
| Apagar também os dados do banco | `docker compose down -v` |

> **Adicionou ou atualizou uma dependência (`package.json`)?** Rode `docker compose up --build -V` para recriar o `node_modules` dos contêineres.

### Banco de Dados com Prisma

As tabelas são definidas em [`backend/prisma/schema.prisma`](./backend/prisma/schema.prisma). As migrations pendentes são aplicadas automaticamente ao subir o backend.

| Ação | Comando |
| :--- | :--- |
| Criar uma migration após alterar o schema | `docker compose exec backend npx prisma migrate dev --name <descricao>` |
| Regenerar o Prisma Client | `docker compose exec backend npx prisma generate` |
| Ver o status das migrations | `docker compose exec backend npx prisma migrate status` |

---

## 🧪 Qualidade, Lint e Testes

A pipeline de CI executa em `push` e Pull Requests direcionados a `develop` ou `main`. Localmente, rode os comandos na pasta de cada projeto:

### Frontend

O frontend usa Oxlint com regras para TypeScript, React e acessibilidade. Mantemos essa ferramenta porque o TypeScript 7 do projeto ainda não é suportado oficialmente pelo parser do ESLint.

```bash
cd frontend
npm ci
npm run lint
npx tsc --noEmit
npm test
npm run build
```

Para aplicar correções automáticas ou formatar os arquivos:

```bash
npm run lint:fix
npm run format
```

### Backend

O backend usa ESLint com regras recomendadas para TypeScript.

```bash
cd backend
npm ci
npm run lint
npm test
npm run build
```

Para aplicar correções automáticas ou formatar os arquivos:

```bash
npm run lint:fix
npm run format
```

Para exigir a CI na branch `develop`, uma pessoa com permissão de administração deve configurar a proteção da branch no GitHub e marcar os status checks **Frontend** e **Backend** como obrigatórios.

---

## 🏛️ Governança, Commits e Contribuição

Para garantir a qualidade, rastreabilidade e padronização do código e da documentação, todo o time deve seguir as diretrizes do nosso [**Guia de Contribuição (CONTRIBUTING.md)**](./CONTRIBUTING.md).

### Resumo das Práticas:
- **Modelo de Branching:** Branches de trabalho a partir da `develop` (`feat/`, `fix/`, `docs/`, `infra/`, `refactor/`). Branches `main` e `develop` protegidas.
- **Padrão de Commits:** [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/) (`feat:`, `fix:`, `docs:`, `ci:`, `chore:`, `refactor:`).
- **Milestones:** Utilizadas para rastrear os entregáveis das Unidades da disciplina (`Unidade 1`, `Unidade 2`, etc.).
- **Classificação Nativa GitHub:** Campos nativos de *Type* e *Priority* do GitHub Issues/Projects.
- **Pull Requests:** Obrigatório preencher o template institucional e obter pelo menos 1 aprovação de revisão por pares antes do merge.
