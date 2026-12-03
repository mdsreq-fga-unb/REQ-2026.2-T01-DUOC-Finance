# Definition of Done (DoD) — Acordos e Resultados por Incremento

O **DoD** é o portão de saída que confirma que um incremento está funcional, integrado, verificado por testes automatizados, revisado por pares e documentado. Para evitar ambiguidades entre commits técnicos e entregas de valor, a equipe distingue o **DoD Técnico por Pull Request** da **Homologação Sociotécnica por Incremento RAD Consolidado**.

<div class="ciclo-detail-card">
  <div class="ciclo-card-head">
    <div class="ciclo-card-head-left">
      <span class="ciclo-rad-badge">Acordo de Saída</span>
      <span class="ciclo-card-title">1. Critérios Oficiais do DoD — Checklist Operacional de Conclusão</span>
    </div>
    <span class="status-pill concluido">7 Dimensões + Inspeção por Pares</span>
  </div>
  <div class="incr-reqs-body">
    <ul style="margin: 0; padding-left: 1.2rem; line-height: 1.65;">
      <li><strong>Incremento funcional (E2E):</strong> fluxo operável ponta a ponta no ambiente de demonstração (Docker/Staging), integrando interface React, API NestJS e persistência PostgreSQL/Prisma. <em>(Evidência: containers ativos ou ambiente Staging + links dos PRs.)</em></li>
      <li><strong>Critérios de aceitação (100%):</strong> 100% dos critérios aplicáveis ao requisito verificados sem pendências ocultas. <em>(Evidência: saída de testes automatizados / checklist ligado à Issue ou PR.)</em></li>
      <li><strong>Código e inspeção por pares:</strong> código tipado e formatado conforme padrões do repositório; checks de CI (<code>lint</code>, <code>tsc --noEmit</code>, <code>build</code>) aprovados e revisão obrigatória por revisor diferente do autor. <em>(Evidência: checklist preenchido no PR, aprovação de revisor e CI verde.)</em></li>
      <li><strong>Testes automatizados:</strong> suítes de testes unitários e de integração pertinentes executadas e aprovadas. <em>(Evidência: relatório/print da suíte Vitest anexado ao PR e CI.)</em></li>
      <li><strong>Requisitos não funcionais:</strong> RNFs aplicáveis ao incremento e ao ambiente vigente verificados por testes ou medições; RNFs exclusivos de produção (ex.: SLA 99,5% e backup produtivo) avaliados no <em>Cutover</em>. <em>(Evidência: testes de segurança/RBAC/payload e medições de latência.)</em></li>
      <li><strong>Documentação — Docs as Code:</strong> documentação, DoR/DoD e catálogo atualizados sem avisos em <code>mkdocs build --strict</code>. <em>(Evidência: commits documentais e saída limpa do build MkDocs.)</em></li>
      <li><strong>Homologação sociotécnica (UAT):</strong> ao fechamento de cada incremento RAD consolidado, o fluxo é demonstrado à cliente <strong>Maria Beatryz</strong> com dados sintéticos, registrando aceite ou ajustes. <em>(Evidência: ata de validação / sessão UAT.)</em></li>
    </ul>
    <a id="procedimento-de-inspecao-por-pares-pull-request"></a>
    <div class="incr-req-block is-done" style="margin-top: 4px;">
      <div class="incr-req-head"><span class="incr-req-title">Procedimento Obrigatório de Inspeção por Pares (Pull Request)</span></div>
      <div class="incr-req-desc" style="margin-bottom: 0;">
        <ol style="margin: 0; padding-left: 1.2rem;">
          <li><strong>Preparação:</strong> o autor abre o PR usando <code>.github/PULL_REQUEST_TEMPLATE.md</code>, vincula a Issue e lista os critérios atendidos.</li>
          <li><strong>Inspeção:</strong> um revisor distinto do autor verifica regras de negócio, tratamento de erros, segurança/RNFs, testes e documentação.</li>
          <li><strong>Aprovação e CI:</strong> todos os apontamentos são resolvidos e o workflow <code>.github/workflows/ci.yml</code> deve estar verde antes do <em>merge</em> em <code>develop</code> ou <code>main</code>.</li>
        </ol>
      </div>
    </div>
  </div>
</div>

---

<a id="incremento-1"></a>
<a id="registro-da-aplicacao-do-dod-incremento-1-atualizado-em-16112026"></a>
<a id="evidencias-incr-1"></a>
<a id="evidencias-visuais-comprobatorias-dod-incremento-1"></a>
<a id="homologacao-incrementos-1-e-2"></a>

<div class="ciclo-detail-card status-concluido">
  <div class="ciclo-card-head">
    <div class="ciclo-card-head-left">
      <span class="ciclo-rad-badge">Ciclo 1 • Incremento 1</span>
      <span class="ciclo-card-title">Incremento 1 — Base, Autenticação e Apontamentos RVT (10 RFs)</span>
    </div>
    <span class="status-pill concluido">Evidências técnicas · UAT parcial 22/11</span>
  </div>
  <div class="ciclo-metrics-strip">
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Período</span>
      <span class="ciclo-metric-value">10/11 – 16/11/2026</span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Check Técnico</span>
      <span class="ciclo-metric-value">16/11/2026 (Revisão regularizada 21/11)</span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Homologação (UAT)</span>
      <span class="ciclo-metric-value">22/11/2026 (<a href="../../governanca/atas/reuniao-08/">Ata 08</a> / Issue #182)</span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">PRs Integrados</span>
      <span class="ciclo-metric-value"><a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/167">#167</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/168">#168</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/170">#170</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172">#172</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/174">#174</a></span>
    </div>
  </div>

  <div class="incr-reqs-body">
    <div class="incr-req-block is-partial">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf01">RF01</a>, <a href="../../requisitos/#rf02">RF02</a>, <a href="../../requisitos/#rf03">RF03</a> — Cadastro, Edição e Desativação de Colaboradores (CAR-01)</span>
        <span class="gate-badge is-partial">Parcial · Integração implementada</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 16/11/2026 (UAT 22/11)</span>
        <span><strong>PRs:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/167">#167</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/168">#168</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172">#172</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi feito:</strong> Ambiente Docker e telas de cadastro, edição e movimentação de colaboradores, validação de CPF/e-mail e testes de bloqueio de acesso. Demonstração em 22/11/2026 sem pedidos de alteração. Na demonstração inicial, o CRUD operava com persistência local. Posteriormente, o <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/234">PR #234</a> integrou o módulo ao PostgreSQL, incluindo validações cadastrais, versionamento bancário e revogação de acesso. A verificação integral em Staging e o aceite final permanecem pendentes.
      </div>
      <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-colaboradores-lista.png" alt="Listagem de colaboradores ativos" loading="lazy">
          <span class="req-evidence-media-caption">Listagem de colaboradores ativos</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-colaboradores-novo.png" alt="Cadastro de novo colaborador" loading="lazy">
          <span class="req-evidence-media-caption">Cadastro de novo colaborador</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-colaboradores-ver.png" alt="Visualização e edição de matrícula" loading="lazy">
          <span class="req-evidence-media-caption">Visualização e edição de matrícula</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-colaboradores-afastar-desligar.png" alt="Modal de afastamento / desligamento" loading="lazy">
          <span class="req-evidence-media-caption">Modal de afastamento / desligamento</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-teste-back-colaboradores.png" alt="Testes backend de acesso/colaboradores" loading="lazy">
          <span class="req-evidence-media-caption">Testes backend de acesso/colaboradores</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-teste-front-colaboradores.png" alt="Testes frontend de validação (CPF/e-mail)" loading="lazy">
          <span class="req-evidence-media-caption">Testes frontend de validação (CPF/e-mail)</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-partial">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf04">RF04</a>, <a href="../../requisitos/#rf19">RF19</a>, <a href="../../requisitos/#rf22">RF22</a> — Apontamento de Campo RVT, Anexos e Consulta (CAR-02)</span>
        <span class="gate-badge is-partial">Parcial · Integração implementada</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 16/11/2026 (UAT 22/11)</span>
        <span><strong>PRs:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/170">#170</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172">#172</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi feito:</strong> Registro de apontamento vinculado a contrato/colaborador com status inicial <code>PENDENTE</code>, recepção multipart de anexos validados por <em>magic bytes</em> + SHA-256 (<code>RNF07</code>) e listagem cronológica restrita ao colaborador autenticado.
      </div>
      <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-novo-apontamento.png" alt="Novo apontamento RVT com anexos" loading="lazy">
          <span class="req-evidence-media-caption">Novo apontamento RVT com anexos</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-meus-apontamentos.png" alt="Consulta Meus Apontamentos" loading="lazy">
          <span class="req-evidence-media-caption">Consulta Meus Apontamentos</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-apontamento-historico.png" alt="Histórico e linha do tempo RVT" loading="lazy">
          <span class="req-evidence-media-caption">Histórico e linha do tempo RVT</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-teste-back-apontamento-rvt.png" alt="Testes backend RVT e anexos" loading="lazy">
          <span class="req-evidence-media-caption">Testes backend RVT e anexos</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-teste-front-apontamento-rvt.png" alt="Testes frontend RVT" loading="lazy">
          <span class="req-evidence-media-caption">Testes frontend RVT</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-done">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf13">RF13</a>, <a href="../../requisitos/#rf17">RF17</a>, <a href="../../requisitos/#rf18">RF18</a>, <a href="../../requisitos/#rf23">RF23</a> — Autenticação JWT, Sessão e Bloqueio (CAR-07)</span>
        <span class="gate-badge is-done">Entregue · 125 Testes</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 16/11/2026</span>
        <span><strong>PRs:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/168">#168</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172">#172</a></span>
        <span><strong>Suítes:</strong> 107 backend + 18 frontend</span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi feito:</strong> Login corporativo com emissão de JWT (900s — <code>RNF13</code>), logout com revogação de sessão, bloqueio após 5 falhas consecutivas e execução integral das suítes Vitest de backend (15 suítes / 107 testes) e frontend (3 suítes / 18 testes).
      </div>
      <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-login-blank.png" alt="Tela de login corporativo" loading="lazy">
          <span class="req-evidence-media-caption">Tela de login corporativo</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-login-credenciais-erradas.png" alt="Bloqueio/rejeição de credenciais inválidas" loading="lazy">
          <span class="req-evidence-media-caption">Bloqueio/rejeição de credenciais inválidas</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-login-recuperar-enviar-email.png" alt="Solicitação de link de recuperação (30 min)" loading="lazy">
          <span class="req-evidence-media-caption">Solicitação de link de recuperação (30 min)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-login-recuperar-codigo-senha.png" alt="Redefinição de senha com código/link" loading="lazy">
          <span class="req-evidence-media-caption">Redefinição de senha com código/link</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-teste-back-login.png" alt="Testes backend de autenticação e JWT" loading="lazy">
          <span class="req-evidence-media-caption">Testes backend de autenticação e JWT</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-teste-front-login.png" alt="Testes frontend de autenticação" loading="lazy">
          <span class="req-evidence-media-caption">Testes frontend de autenticação</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-partial">
      <div class="incr-req-head">
        <span class="incr-req-title">CI/CD, Docs as Code e Verificação de RNFs (<code>RNF02</code>, <code>RNF03</code>, <code>RNF04</code>, <code>RNF07</code>, <code>RNF13</code>, <code>RNF14</code>, <code>RNF20</code>)</span>
        <span class="gate-badge is-partial">Atendido c/ Ressalvas</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 16/11/2026 (CI) · 21/11/2026 (Revisão) · 24/11/2026 (Auditoria RNFs)</span>
        <span><strong>PRs:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/168">#168</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172">#172</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/174">#174</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi feito:</strong> Pipelines GitHub Actions verdes (<code>lint</code>, <code>tsc</code>, <code>build</code>, <code>mkdocs --strict</code>) e validação de <code>RNF07</code>, <code>RNF13</code>, <code>RNF14</code> e <code>RNF20</code>. Pendências registradas: revisão formal do PR #172 regularizada nos PRs #179/#185/#189; <code>RNF02</code> (falta p95 da consulta cadastral), <code>RNF03</code> (falta AES-256/TLS além do bcrypt ≥ 10) e <code>RNF04</code> (falta teste de tarefa em primeiro uso).
      </div>
      <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias/actions.png" alt="GitHub Actions CI/CD" loading="lazy">
          <span class="req-evidence-media-caption">Pipelines GitHub Actions (CI e Deploy)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias/estrutura-pr.png" alt="Estrutura e checklist do PR" loading="lazy">
          <span class="req-evidence-media-caption">Checklist e rastreabilidade no PR</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias/teste-api.png" alt="Latência API e mkdocs build --strict" loading="lazy">
          <span class="req-evidence-media-caption">Latência 20ms / 11ms (HTTP 401 RBAC) e mkdocs --strict</span>
        </div>
      </div>
    </div>

    <details>
      <summary><strong>Rastreabilidade granular dos testes históricos por requisito (Incremento 1)</strong></summary>
      <ul>
        <li><a href="../../requisitos/#rf01">RF01</a> (<code>validators.test.ts</code>): valida CPF e e-mail <em>(parcial: unicidade e disparo de link de ativação)</em>.</li>
        <li><a href="../../requisitos/#rf02">RF02</a>: sem teste específico na suíte histórica <em>(pendente: histórico imutável e propagação &lt; 500 ms)</em>.</li>
        <li><a href="../../requisitos/#rf03">RF03</a> (<code>auth.service.spec.ts</code>, <code>jwt-auth.guard.spec.ts</code>): rejeição de login/acesso de usuário desativado.</li>
        <li><a href="../../requisitos/#rf04">RF04</a> (<code>criar-rvt.dto.spec.ts</code>, <code>rvt.service.spec.ts</code>): validação de contrato, horas, data e gravação <code>PENDENTE</code>.</li>
        <li><a href="../../requisitos/#rf13">RF13</a> (<code>auth.service.spec.ts</code>, <code>auth.controller.spec.ts</code>): emissão de JWT/perfil e HTTP 401 genérico.</li>
        <li><a href="../../requisitos/#rf17">RF17</a>: sem teste específico de primeiro acesso/recuperação na suíte histórica. A release <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/232">#232</a> acrescentou o fluxo de recuperação e redefinição, mas o envio efetivo de e-mail corporativo não está implementado no serviço consultado; conferir o registro de fechamento do PC4.</li>
        <li><a href="../../requisitos/#rf18">RF18</a> (<code>auth.service.spec.ts</code>, <code>acesso.controller.spec.ts</code>): logout revoga sessão e rejeita JWT revogado.</li>
        <li><a href="../../requisitos/#rf19">RF19</a> (<code>rvt.controller.spec.ts</code>, <code>rvt.service.spec.ts</code>): listagem restrita ao colaborador autenticado.</li>
        <li><a href="../../requisitos/#rf22">RF22</a> (<code>arquivo-evidencia.util.spec.ts</code>): recepção multipart, magic bytes e vínculo do anexo.</li>
        <li><a href="../../requisitos/#rf23">RF23</a> (<code>auth.service.spec.ts</code>): bloqueio após 5 falhas consecutivas.</li>
      </ul>
    </details>
  </div>

  <div class="ciclo-trace-strip">
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Fluxo de retorno:</span> <a href="../../metodologia/detalhamento-ciclos/#ciclo-1">← Voltar ao Ciclo 1 (Cronograma)</a></span>
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Entrada:</span> <a href="../dor/#incremento-1">Ver DoR do Incr. 1</a></span>
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Homologação:</span> <a href="../../governanca/atas/reuniao-08/">Ata 08 (22/11/2026)</a></span>
  </div>
</div>

---

<a id="incremento-2"></a>
<a id="evidencias-incr-2"></a>

<div class="ciclo-detail-card status-concluido">
  <div class="ciclo-card-head">
    <div class="ciclo-card-head-left">
      <span class="ciclo-rad-badge">Ciclo 2 • Incremento 2</span>
      <span class="ciclo-card-title">Incremento 2 — RBAC, Reembolsos, Comprovantes e Deliberações (5 RFs)</span>
    </div>
    <span class="status-pill concluido">Evidências técnicas · UAT parcial 22/11</span>
  </div>
  <div class="ciclo-metrics-strip">
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Período</span>
      <span class="ciclo-metric-value">16/11 – 22/11/2026</span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Homologação (UAT)</span>
      <span class="ciclo-metric-value">22/11/2026 (<a href="../../governanca/atas/reuniao-08/">Ata 08</a>)</span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">PRs Integrados</span>
      <span class="ciclo-metric-value"><a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/179">#179</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/185">#185</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/189">#189</a></span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Requisitos Atendidos</span>
      <span class="ciclo-metric-value">RF07, RF08, RF14, RF32, RF35</span>
    </div>
  </div>

  <div class="incr-reqs-body">
    <div class="incr-req-block is-done">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf14">RF14</a> — Gerenciar Perfis de Acesso e RBAC (CAR-07)</span>
        <span class="gate-badge is-done">Concluído · UAT 22/11</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 22/11/2026 (Ata 08)</span>
        <span><strong>Issue / PRs:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/181">#181</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/185">#185</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/223">#223</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi feito:</strong> Implementação dos 4 perfis RBAC (<code>ADMIN_SISTEMA</code>, <code>ADMIN_FINANCEIRO</code>, <code>GESTOR_OBRAS</code>, <code>TECNICO_CAMPO</code>), tela de Gestão de Acessos com histórico de alterações, menu lateral dinâmico por perfil e bloqueio HTTP <code>403</code> para usuários sem alçada.
      </div>
            <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-gestao-acessos.png" alt="Gestão de acessos com 4 perfis RBAC" loading="lazy">
          <span class="req-evidence-media-caption">Gestão de acessos com 4 perfis RBAC</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-configuracoes-perfil.png" alt="Configurações e perfil do usuário" loading="lazy">
          <span class="req-evidence-media-caption">Configurações e perfil do usuário</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-rbac-admin-sis.png" alt="Menu e visão: ADMIN_SISTEMA" loading="lazy">
          <span class="req-evidence-media-caption">Menu e visão: ADMIN_SISTEMA</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-rbac-admin-financeiro.png" alt="Menu e visão: ADMIN_FINANCEIRO" loading="lazy">
          <span class="req-evidence-media-caption">Menu e visão: ADMIN_FINANCEIRO</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-rbac-gestor-obra.png" alt="Menu e visão: GESTOR_OBRAS" loading="lazy">
          <span class="req-evidence-media-caption">Menu e visão: GESTOR_OBRAS</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-rbac-tecnico-campo.png" alt="Menu e visão: TECNICO_CAMPO" loading="lazy">
          <span class="req-evidence-media-caption">Menu e visão: TECNICO_CAMPO</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-done">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf07">RF07</a>, <a href="../../requisitos/#rf08">RF08</a> &amp; <a href="../../requisitos/#rf35">RF35</a> — Solicitação/Deliberação de Reembolsos e Comprovantes (CAR-04)</span>
        <span class="gate-badge is-done">Concluído · UAT 22/11</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 21/11/2026 (Merge) · 22/11/2026 (UAT Ata 08)</span>
        <span><strong>PRs:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/189">#189</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/221">#221</a></span>
        <span><strong>Testes:</strong> 39 frontend + 205 backend aprovados</span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi feito:</strong> Formulário integrado de solicitação de reembolso com obrigatoriedade de comprovante fiscal (<code>RF35</code>), persistência em PostgreSQL, aprovação/reprovação com parecer financeiro consultável pelo solicitante e bloqueio RBAC para técnico na deliberação.
      </div>
            <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-solicitar-reembolso.png" alt="Solicitação de reembolso com comprovante" loading="lazy">
          <span class="req-evidence-media-caption">Solicitação de reembolso com comprovante</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-meus-reembolsos.png" alt="Meus reembolsos e status" loading="lazy">
          <span class="req-evidence-media-caption">Meus reembolsos e status</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-reembolso-detalhes.png" alt="Modal de detalhes do reembolso" loading="lazy">
          <span class="req-evidence-media-caption">Modal de detalhes do reembolso</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-reembolso-administrar.png" alt="Painel administrativo de reembolsos" loading="lazy">
          <span class="req-evidence-media-caption">Painel administrativo de reembolsos</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-reembolso-deliberar.png" alt="Modal de deliberação financeira" loading="lazy">
          <span class="req-evidence-media-caption">Modal de deliberação financeira</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-partial">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf32">RF32</a> — Deliberação de Apontamentos RVT (CAR-02)</span>
        <span class="gate-badge is-partial">Parcial · Integração implementada</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 20/11/2026 (<code>fe20ddb</code>) · 22/11/2026 (UAT Ata 08)</span>
        <span><strong>PRs:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/187">#187</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/229">#229</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi feito:</strong> Aprovação e rejeição de apontamentos RVT pelo gestor de obras com justificativa formal e registro auditável, servindo de entrada direta para o motor de fechamento do Incremento 3 (demonstrado na sessão de 22/11/2026).
      </div>
      <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-homologar-apontamentos-pendente.png" alt="Fila de apontamentos pendentes" loading="lazy">
          <span class="req-evidence-media-caption">Fila de apontamentos pendentes</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-confirmar-homologacao-apontamento.png" alt="Modal de confirmação de homologação" loading="lazy">
          <span class="req-evidence-media-caption">Modal de confirmação de homologação</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-rejeitar-homologacao-apontamento.png" alt="Modal de rejeição e devolução" loading="lazy">
          <span class="req-evidence-media-caption">Modal de rejeição e devolução</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-apontamento-homologado.png" alt="Apontamento homologado" loading="lazy">
          <span class="req-evidence-media-caption">Apontamento homologado</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-done">
      <div class="incr-req-head">
        <span class="incr-req-title">Testes Automatizados — Incremento 2 (39 Frontend + 205 Backend)</span>
        <span class="gate-badge is-done">Suítes Aprovadas</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 21/11/2026</span>
        <span><strong>PR:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/189">#189</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi verificado:</strong> Execução das suítes automatizadas de regressão e novas regras do Incremento 2 com <strong>39 testes no frontend</strong> e <strong>205 testes no backend</strong> aprovados integralmente.
      </div>
            <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-teste-back-rbac.png" alt="Testes backend RBAC (RolesGuard & JwtAuthGuard)" loading="lazy">
          <span class="req-evidence-media-caption">Testes backend RBAC (RolesGuard & JwtAuthGuard)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-teste-front-rbac.png" alt="Testes frontend RBAC e permissões" loading="lazy">
          <span class="req-evidence-media-caption">Testes frontend RBAC e permissões</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-teste-back-reembolso.png" alt="Testes backend de reembolsos (38 testes)" loading="lazy">
          <span class="req-evidence-media-caption">Testes backend de reembolsos (38 testes)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-teste-front-reembolso.png" alt="Testes frontend de reembolsos" loading="lazy">
          <span class="req-evidence-media-caption">Testes frontend de reembolsos</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-teste-back-deliberacao-retificacao-rvt.png" alt="Testes backend de deliberação/retificação RVT (23 testes)" loading="lazy">
          <span class="req-evidence-media-caption">Testes backend de deliberação/retificação RVT (23 testes)</span>
        </div>
      </div>
    </div>
  </div>

  <div class="ciclo-trace-strip">
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Fluxo de retorno:</span> <a href="../../metodologia/detalhamento-ciclos/#ciclo-2">← Voltar ao Ciclo 2 (Cronograma)</a></span>
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Entrada:</span> <a href="../dor/#incremento-2">Ver DoR do Incr. 2</a></span>
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Homologação:</span> <a href="../../governanca/atas/reuniao-08/">Ata 08 (22/11/2026)</a></span>
  </div>
</div>

---

<a id="incremento-2-e-3"></a>
<a id="incremento-3"></a>
<a id="evidencias-incr-3"></a>

<div class="ciclo-detail-card status-andamento">
  <div class="ciclo-card-head">
    <div class="ciclo-card-head-left">
      <span class="ciclo-rad-badge">Ciclo 3 • Incremento 3</span>
      <span class="ciclo-card-title">Incremento 3 — Motor Financeiro, Adiantamentos, Rateio e Auditoria (14 RFs)</span>
    </div>
    <span class="status-pill andamento">Evidências técnicas · UAT pendente</span>
  </div>
  <div class="ciclo-metrics-strip">
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Período</span>
      <span class="ciclo-metric-value">22/11 – 30/11/2026</span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Check Técnico</span>
      <span class="ciclo-metric-value">29–30/11/2026</span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">PRs Integrados</span>
      <span class="ciclo-metric-value"><a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/220">#220</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/221">#221</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/223">#223</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/227">#227</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/229">#229</a></span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">UAT Final</span>
      <span class="ciclo-metric-value">Pendente — indisponibilidade de agenda da cliente no PC4</span>
    </div>
  </div>

  <div class="incr-reqs-body">
    <div class="incr-req-block is-tech-done">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf05">RF05</a>, <a href="../../requisitos/#rf06">RF06</a>, <a href="../../requisitos/#rf21">RF21</a> &amp; <a href="../../requisitos/#rf27">RF27</a> — Motor de Fechamento, Prévia, Homologação e Estorno (CAR-03)</span>
        <span class="gate-badge is-tech-done">Evidências técnicas · UAT pendente</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 29–30/11/2026</span>
        <span><strong>PRs:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/227">#227</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/229">#229</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi feito:</strong> Parametrização de valores de diárias por contrato/cargo (<code>RF27</code>), cálculo da prévia quinzenal com memória de cálculo e prevenção de duplicidade (<code>RF05</code>), validação da regra <code>RN26</code> (alocação vigente), homologação formal do fechamento (<code>RF06</code>) e estorno auditável sem exclusão do histórico original (<code>RF21</code>).
      </div>
            <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-aprovacao-diarias-valores-cargo.png" alt="Valores de diária por cargo (RF27)" loading="lazy">
          <span class="req-evidence-media-caption">Valores de diária por cargo (RF27)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-aprovacao-diarias-presenca-quinzena.png" alt="Confirmação de presença na quinzena" loading="lazy">
          <span class="req-evidence-media-caption">Confirmação de presença na quinzena</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-adicionar-comissao-fechamento.png" alt="Lançamento de comissão quinzenal" loading="lazy">
          <span class="req-evidence-media-caption">Lançamento de comissão quinzenal</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-gerar-previa-fechamento.png" alt="Geração da prévia do fechamento (RF05)" loading="lazy">
          <span class="req-evidence-media-caption">Geração da prévia do fechamento (RF05)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-analisar-fechamento.png" alt="Memória de cálculo e análise do lote" loading="lazy">
          <span class="req-evidence-media-caption">Memória de cálculo e análise do lote</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-homologar-fechamento.png" alt="Confirmação da homologação (RF06)" loading="lazy">
          <span class="req-evidence-media-caption">Confirmação da homologação (RF06)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-fechamento-homologado.png" alt="Fechamento homologado (RF06/RF21)" loading="lazy">
          <span class="req-evidence-media-caption">Fechamento homologado (RF06/RF21)</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-tech-done">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf28">RF28</a> &amp; <a href="../../requisitos/#rf29">RF29</a> — Adiantamentos Operacionais, Abatimento e Notificações (CAR-04)</span>
        <span class="gate-badge is-tech-done">Evidências técnicas · UAT pendente</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 29–30/11/2026</span>
        <span><strong>PRs:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/221">#221</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/229">#229</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi feito:</strong> Solicitação e deliberação de adiantamentos operacionais persistidas em PostgreSQL, notificações de reembolso (não lida / lida), vínculo automático para abatimento no fechamento financeiro e auditoria do vínculo em banco.
      </div>
            <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-reembolso-administrar.png" alt="Painel financeiro de reembolsos e adiantamentos" loading="lazy">
          <span class="req-evidence-media-caption">Painel financeiro de reembolsos e adiantamentos</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-fechamento-financeiro-lista.png" alt="Vínculo e abatimento no fechamento financeiro" loading="lazy">
          <span class="req-evidence-media-caption">Vínculo e abatimento no fechamento financeiro</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-tech-done">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf09">RF09</a>–<a href="../../requisitos/#rf11">RF11</a>, <a href="../../requisitos/#rf33">RF33</a>, <a href="../../requisitos/#rf37">RF37</a> &amp; <a href="../../requisitos/#rf38">RF38</a> — Contratos, Rateio de Custos e Dashboard Gerencial (CAR-05)</span>
        <span class="gate-badge is-tech-done">Evidências técnicas · UAT pendente</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 27–29/11/2026</span>
        <span><strong>PR:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/220">#220</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi feito:</strong> Gestão completa de contratos e aditivos (<code>RF33</code>, <code>RF37</code>, <code>RF38</code>), rateio proporcional de custos entre contratos com validação de soma 100% (<code>RF09</code>, <code>RF10</code>) e dashboard executivo com dados reais (<code>RF11</code>).
      </div>
            <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-contrato-obras-lista.png" alt="Gestão de contratos de obra" loading="lazy">
          <span class="req-evidence-media-caption">Gestão de contratos de obra</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-editar-contrato.png" alt="Edição de contrato e aditivo" loading="lazy">
          <span class="req-evidence-media-caption">Edição de contrato e aditivo</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-rateio-obra.png" alt="Rateio proporcional de custos entre contratos" loading="lazy">
          <span class="req-evidence-media-caption">Rateio proporcional de custos entre contratos</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-fechamento-financeiro-lista.png" alt="Indicadores consolidados de fechamento" loading="lazy">
          <span class="req-evidence-media-caption">Indicadores consolidados de fechamento</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-tech-done">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf15">RF15</a> &amp; <a href="../../requisitos/#rf16">RF16</a> — Trilha de Auditoria Imutável e Exportação CSV/JSON (CAR-08)</span>
        <span class="gate-badge is-tech-done">Evidências técnicas · UAT pendente</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 29–30/11/2026</span>
        <span><strong>Issue / PR:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/212">#212</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/223">#223</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi feito:</strong> Tabela <em>append-only</em> <code>trilha_auditoria</code> com registro de operações sensíveis, tela <code>/auditoria</code> com filtros por período/usuário/módulo (<code>RF15</code>), exportação CSV/JSON (<code>RF16</code>), bloqueio RBAC HTTP <code>403</code> e reorganização do sidebar por temas.
      </div>
            <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-trilha-auditoria-lista.png" alt="Trilha de auditoria com filtros e exportação CSV/JSON" loading="lazy">
          <span class="req-evidence-media-caption">Trilha de auditoria com filtros e exportação CSV/JSON</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-rbac-tecnico-campo.png" alt="Restrição RBAC: perfil sem acesso à auditoria" loading="lazy">
          <span class="req-evidence-media-caption">Restrição RBAC: perfil sem acesso à auditoria</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-done">
      <div class="incr-req-head">
        <span class="incr-req-title">Testes Automatizados, Build e Lint — Incremento 3 (PRs #220 e #223)</span>
        <span class="gate-badge is-done">Suítes &amp; CI Aprovados</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 29–30/11/2026</span>
        <span><strong>PRs:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/220">#220</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/223">#223</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi verificado:</strong> Execução integral das suítes automatizadas de regressão (<strong>467 testes backend</strong> em 43 arquivos + <strong>82 testes frontend</strong> em 9 arquivos), <code>lint</code>, <code>build</code> e benchmark real de latência contra a API NestJS + Supabase (<code>n = 20</code> requisições por endpoint em 30/11/2026):
        <ul style="margin: 6px 0 0; padding-left: 1.2rem;">
          <li><code>GET /api/health</code>: <code>min = 43,4 ms</code> · <code>p50 = 45,4 ms</code> · <code>p95 = 49,2 ms</code> · <code>max = 49,3 ms</code> (<code>HTTP 200</code>)</li>
          <li><code>GET /api/contratos</code>: <code>min = 175,8 ms</code> · <code>p50 = 180,3 ms</code> · <code>p95 = 186,7 ms</code> · <code>max = 187,8 ms</code> (<code>HTTP 200</code>)</li>
          <li><code>GET /api/contratos/indicadores</code>: <code>min = 178,6 ms</code> · <code>p50 = 185,0 ms</code> · <code>p95 = 202,9 ms</code> · <code>max = 434,5 ms</code> (<code>HTTP 200</code>)</li>
          <li><code>GET /api/reembolsos</code>: <code>min = 182,3 ms</code> · <code>p50 = 187,7 ms</code> · <code>p95 = 197,4 ms</code> · <code>max = 197,5 ms</code> (<code>HTTP 200</code>)</li>
          <li><code>GET /api/diarias/cargos</code>: <code>min = 133,6 ms</code> · <code>p50 = 139,2 ms</code> · <code>p95 = 143,0 ms</code> · <code>max = 145,2 ms</code> (<code>HTTP 200</code>)</li>
          <li><code>GET /api/auditoria</code>: <code>min = 136,3 ms</code> · <code>p50 = 142,4 ms</code> · <code>p95 = 150,0 ms</code> · <code>max = 151,6 ms</code> (<code>HTTP 200</code>)</li>
          <li><code>GET /api/fechamentos/quinzena?ano=2026&amp;mes=11&amp;quinzena=2</code>: <code>min = 284,3 ms</code> · <code>p50 = 293,4 ms</code> · <code>p95 = 430,6 ms</code> · <code>max = 468,0 ms</code> (<code>HTTP 200</code>, abaixo de <code>5,0 s</code> na rota medida, sem comprovação integral do <code>RNF05</code>)</li>
        </ul>
      </div>
            <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-teste-back-diarias-motor.png" alt="Testes backend Diárias e Fechamento (120 testes)" loading="lazy">
          <span class="req-evidence-media-caption">Testes backend Diárias e Fechamento (120 testes)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-teste-front-diarias-motor.png" alt="Testes frontend Fechamento (20 testes)" loading="lazy">
          <span class="req-evidence-media-caption">Testes frontend Fechamento (20 testes)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-teste-back-adiantamento.png" alt="Testes backend Adiantamentos e Notificações (51 testes)" loading="lazy">
          <span class="req-evidence-media-caption">Testes backend Adiantamentos e Notificações (51 testes)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-teste-front-adiantamento.png" alt="Testes frontend Adiantamentos (12 testes)" loading="lazy">
          <span class="req-evidence-media-caption">Testes frontend Adiantamentos (12 testes)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-teste-back-contrato.png" alt="Testes backend Contratos e Rateio (23 testes)" loading="lazy">
          <span class="req-evidence-media-caption">Testes backend Contratos e Rateio (23 testes)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-teste-front-contrato.png" alt="Testes frontend Contratos (4 testes)" loading="lazy">
          <span class="req-evidence-media-caption">Testes frontend Contratos (4 testes)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-teste-back-trilha.png" alt="Testes backend Trilha de Auditoria (9 testes)" loading="lazy">
          <span class="req-evidence-media-caption">Testes backend Trilha de Auditoria (9 testes)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/testes-lint-back-front-final.png" alt="Lint e Build finais aprovados (Backend + Frontend)" loading="lazy">
          <span class="req-evidence-media-caption">Lint e Build finais aprovados (Backend + Frontend)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/benchmark-script.png" alt="Script de benchmark de latência das rotas HTTP" loading="lazy">
          <span class="req-evidence-media-caption">Script de benchmark de latência (<code>scripts/benchmark_rotas.py</code>)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/terminal-teste-benchmark.png" alt="Resultado do benchmark de latência das rotas críticas" loading="lazy">
          <span class="req-evidence-media-caption">Benchmark de latência em execução (<code>HTTP 200</code> · evidência complementar de desempenho)</span>
        </div>
      </div>
    </div>
  </div>

  <div class="ciclo-trace-strip">
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Fluxo de retorno:</span> <a href="../../metodologia/detalhamento-ciclos/#ciclo-3">← Voltar ao Ciclo 3 (Cronograma)</a></span>
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Entrada:</span> <a href="../dor/#incremento-3">Ver DoR do Incr. 3</a></span>
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Catálogo:</span> <a href="../../requisitos/">Ver todos os RFs no Catálogo</a></span>
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Roteiro UAT:</span> <a href="../../governanca/atas/reuniao-09/">Reunião 09 (Rascunho UAT)</a></span>
  </div>
</div>

---

<a id="pendencias-pos-mvp"></a>

<div class="ciclo-detail-card status-planejado">
  <div class="ciclo-card-head">
    <div class="ciclo-card-head-left">
      <span class="ciclo-rad-badge">Ciclo 4 • Cutover &amp; Pós-MVP</span>
      <span class="ciclo-card-title">Pendências de Escopo, RNFs Operacionais e Release 2</span>
    </div>
    <span class="status-pill planejado">Em Fechamento / Pós-MVP</span>
  </div>
  <div class="incr-reqs-body">
    <div class="incr-req-block is-partial">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf24">RF24</a> — Renovação Periódica de Senhas (Pós-MVP)</span>
        <span class="gate-badge is-partial">Implementação Parcial</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>PR:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172">#172</a></span>
      </div>
      <div class="incr-req-desc">
        Registra expiração em 90 dias, troca obrigatória e revogação de sessões; os testes apresentados ainda não comprovam a restrição de reutilização das últimas 5 senhas.
      </div>
    </div>

    <div class="incr-req-block is-pending">
      <div class="incr-req-head">
        <span class="incr-req-title">Centros de Custo e Tetos (<code>RF34</code>, <code>RF39</code>, <code>RF40</code>) · Release 2 · RNFs Operacionais</span>
        <span class="gate-badge is-pending">Ciclo 4 / Produção</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Janela:</strong> 30/11 – 03/12/2026</span>
        <span><strong>Pós-MVP:</strong> RF12, RF20, RF30, RF31, RF36, CAR-09, CAR-10</span>
      </div>
      <div class="incr-req-desc">
        <code>RF34</code>, <code>RF39</code> e <code>RF40</code> previstos para fechamento no Ciclo 4; <code>RNF16</code> (retenção), <code>RNF17</code> (backup/restauração) e <code>RNF18</code> (disponibilidade 99,5%) dependem de infraestrutura produtiva; <code>RNF19</code> requer auditoria WCAG por tela.
      </div>
    </div>
  </div>
  <div class="ciclo-trace-strip">
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Fluxo de retorno:</span> <a href="../../metodologia/detalhamento-ciclos/#ciclo-4">← Voltar ao Ciclo 4 (Cronograma)</a></span>
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Catálogo:</span> <a href="../../requisitos/">Ver Catálogo Completo</a></span>
  </div>
</div>

<a id="evidencias-automaticas-prs"></a>
<!-- AUTO-EVIDENCIAS-PR:START -->

<!-- PR-235:START -->
??? info "PR #235 — Docs/entrega 4 (Gustavo2703 • 2026-12-01)"

    - **Pull Request:** [#235](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/235) • **Issues:** #193 • **Requisitos:** `CAR-01`, `CAR-10`, `RF01`, `RF40`, `RNF01`, `RNF20`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 6 aceito(s), 2 pendente(s)

    *Nenhuma imagem anexada na descrição ou comentários do autor deste PR.*

<!-- PR-235:END -->

<!-- PR-234:START -->
??? info "PR #234 — feat: integra banco de dados ao RVT e controle de colaboradores (EricAraujoBsB • 2026-12-01)"

    - **Pull Request:** [#234](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/234) • **Issues:** #208 • **Requisitos:** `CAR-01`, `CAR-02`, `RF01`, `RF02`, `RF03`, `RF04`, `RF32`, `RF35`, `RNF07`
    - **CI / Verificações:** 2/3 check(s) aprovado(s) • **Critérios marcados:** 6 aceito(s), 3 pendente(s)

    *Nenhuma imagem anexada na descrição ou comentários do autor deste PR.*

<!-- PR-234:END -->

<!-- AUTO-EVIDENCIAS-PR:END -->

---

## Consolidação da release e limites de verificação (PC4)

A [release de contenção #232](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/232), integrada à `main` em 30/11/2026, registra **43 suítes de backend (467/467 testes) e 9 suítes de frontend (82/82 testes)** aprovadas, lint e build de ambas as aplicações aprovados e `mkdocs build --strict` sem falhas. Esses totais são o resultado da release; não devem ser somados aos resultados históricos dos PRs nem interpretados como cobertura integral dos critérios de aceitação.

| Eixo | Resultado e alcance da evidência | Pendência / referência |
| :--- | :--- | :--- |
| Colaboradores e RVT | [PR #234](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/234): CRUD integrado ao PostgreSQL, vínculo no JWT e remoção do fallback silencioso no ambiente remoto. 476 testes backend e 85 frontend aprovados conforme o PR. | Fluxos validados na homologação final de 01/12/2026 ([Ata 09](../governanca/atas/reuniao-09.md)); critérios específicos de RNFs permanecem com suas limitações documentadas. |
| RF17 | Fluxos de geração e validação do token de recuperação e redefinição de senha incorporados na release #232. | O [serviço consultado](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/develop/backend/src/auth/auth.service.ts) disponibiliza token/link de demonstração fora de produção, mas não contém disparo efetivo de e-mail corporativo. Comprovar entrega do e-mail e fluxo completo em ambiente publicado. |
| Fechamento e adiantamentos | Prévia, cálculos, liberação, vínculos e abatimentos demonstrados com dados sintéticos no [PR #229](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/229). | Homologação e estorno com abatimentos ponta a ponta, comprovante fiscal real, Storage no ambiente de teste e ratificação da regra de abatimento ainda não comprovados pelo PR. |
| Auditoria | Consulta e exportação CSV/JSON no [PR #223](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/223). | RF15: comprovação do filtro por faixa de valor; RF16: PDF não implementado no [serviço consultado](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/blob/develop/backend/src/auditoria/auditoria.service.ts). Retenção e backup dependem de evidência específica. |
| Escopo planejado e execução | RF15, RF16 e RF21 tiveram implementação antecipada em relação ao corte de 31 RFs. | O desenvolvimento antecipado não altera automaticamente a linha de corte nem implica aprovação da cliente. RF25 e RF26 receberam evidências relacionadas ao cadastro e versionamento bancário no PR #234, sem comprovação integral de seus critérios. RF34, RF39 e RF40 permanecem sem comprovação de conclusão. |
| Infraestrutura | [PR #224](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/224): adaptação à Vercel, Supabase Storage e evidências de healthcheck/login publicado. | Validar upload e fluxos integrados em Staging, além dos RNFs operacionais aplicáveis; não inferir SLA, backup restaurável ou conformidade integral apenas do deploy. |
| Testes complementares | [PR #233](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/233): benchmark de sete endpoints com 20 requisições por rota e roteiro de UAT. | O benchmark é evidência complementar. RNF01 refere-se à operação offline; RNF05 exige medição do cálculo de fechamento sob carga nominal. UAT final concluído em 01/12/2026 ([Ata 09](../governanca/atas/reuniao-09.md)). |

!!! success "Homologação Final Concluída (01/12/2026 — Ata 09)"
    A sessão conjunta dos Incrementos 1 e 2 de 22/11/2026 ([Ata 08](../governanca/atas/reuniao-08.md)) foi complementada pela sessão de **homologação final (UAT) dos Incrementos 1, 2 e 3** realizada em **01/12/2026 às 21h00** com a cliente Maria Beatryz ([Ata 09](../governanca/atas/reuniao-09.md)). Os incrementos foram homologados pela cliente, autorizando o encerramento da entrega do MVP e a transição para a fase Pós-MVP (com postergação do módulo de documentos de contratação e integração com ponto para o Pós-MVP). A situação está consolidada na [Entrega 4](../entregas/entrega-4.md).

---

## Histórico de Versão

| Versão | Data | Descrição | Autor(es) | Revisor(es) |
| :---: | :---: | :--- | :--- | :--- |
| `1.5` | 30/11/2026 | Registro da release #232, dos limites de evidência por requisito e da homologação final pendente; preservação do histórico de testes. | Gustavo Bonifácio | — |
| `1.6` | 30/11/2026 | Reconciliação das evidências de integração e benchmark dos PRs #233 e #234. | Gustavo Bonifácio | — |
| `1.7` | 02/12/2026 | Atualização do registro final do DoD para homologação final concluída em 01/12/2026 (Incrementos 1, 2 e 3), referenciando a Ata da Reunião 09. | Eric Araújo | — |
| `1.4` | 30/11/2026 | Reestruturação completa no padrão de cards por Incremento (idêntico ao Planejamento de Semana do Cronograma), integrando cada requisito com sua data, PR, descrição e fotos comprobatórias diretamente dentro do respectivo card. | Matheus Ribeiro Szervinsk | Equipe Cascata Ágil |
| `1.2` | 30/11/2026 | Reorganização do DoD por Incremento (Incremento 2 e Incremento 3), consolidando as evidências visuais dos PRs `#185`, `#189`, `#220`, `#221`, `#223`, `#227` e `#229`. | Matheus Ribeiro Szervinsk | Equipe Cascata Ágil |
| `1.1` | 29/11/2026 | Separação do estado parcial de RF14 e RF24 das verificações ainda pendentes para conclusão do DoD. | Matheus Saraiva | Matheus Ribeiro |
| `1.0` | 17/11/2026 | Desmembramento do DoD em documento próprio com evidências visuais em blocos expansíveis. | Matheus Ribeiro Szervinsk | Equipe Cascata Ágil |
