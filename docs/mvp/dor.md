# Definition of Ready (DoR) — Acordos e Resultados por Incremento

O **DoR** é o acordo de prontidão para iniciar a construção da lógica de negócio e da persistência definitiva de cada item do backlog. No ciclo **RAD UI-First** da equipe **Cascata Ágil**, a prototipação do frontend e a validação visual com a cliente **Maria Beatryz** antecedem a passagem pelo portão DoR. Abaixo estão os critérios oficiais de entrada e os cards consolidados por **Incremento** (no mesmo padrão do [Cronograma](../metodologia/cronograma.md)).

<a id="1-checklist-operacional-de-entrada-criterios-oficiais"></a>
<div class="ciclo-detail-card">
  <div class="ciclo-card-head">
    <div class="ciclo-card-head-left">
      <span class="ciclo-rad-badge">Acordo de Entrada</span>
      <span class="ciclo-card-title">1. Critérios Oficiais do DoR — Checklist Operacional</span>
    </div>
    <span class="status-pill concluido">9 Critérios + Refinamento</span>
  </div>
  <div class="incr-reqs-body">
    <ul style="margin: 0; padding-left: 1.2rem; line-height: 1.65;">
      <li><strong>Problema e escopo claros:</strong> está claro quem precisa da funcionalidade, qual problema operacional resolve e o que está fora do escopo? <em>(Evidência: história e descrição da Issue revisadas.)</em></li>
      <li><strong>Sem ambiguidades impeditivas:</strong> regras e entradas têm interpretação única e dúvidas que mudariam a solução foram resolvidas com a cliente? <em>(Evidência: decisões registradas em ata/issue.)</em></li>
      <li><strong>Tamanho adequado ao incremento:</strong> o item entrega valor observável e cabe dentro de um incremento RAD? <em>(Evidência: escopo e prioridade associados ao ciclo.)</em></li>
      <li><strong>História canônica e INVEST:</strong> segue <em>"Como [papel], quero [ação], para [benefício]"</em> e atende aos critérios <strong>INVEST</strong>? <em>(Evidência: registro 1:1 no <a href="../../requisitos/">Catálogo de Requisitos</a>.)</em></li>
      <li><strong>Critérios de aceitação objetivos:</strong> cada critério descreve um resultado observável passível de aprovação ou reprovação? <em>(Evidência: checklist verificável no card do requisito.)</em></li>
      <li><strong>Regras de negócio explícitas:</strong> cálculos, permissões, estados e exceções estão explicitados? <em>(Evidência: regras <code>RN01</code>–<code>RN31</code> vinculadas ao requisito.)</em></li>
      <li><strong>Qualidade, dados e dependências:</strong> contrato de dados preliminar (DTOs / Prisma) e RNFs aplicáveis estão claros? <em>(Evidência: schema e RNFs vinculados no catálogo.)</em></li>
      <li><strong>Base visual preparada:</strong> há referência no Figma e fluxo navegável no Frontend antes do backend? <em>(Evidência: link do Figma e telas/preview associados à Issue.)</em></li>
      <li><strong>Validação sociotécnica concluída:</strong> Maria Beatryz percorreu e validou campos, linguagem e sequência visual antes da persistência? <em>(Evidência: aprovação ou ressalvas registradas em ata.)</em></li>
    </ul>
    <div class="incr-req-block is-partial" style="margin-top: 4px;">
      <div class="incr-req-head"><span class="incr-req-title">Perguntas Rápidas de Refinamento</span></div>
      <div class="incr-req-desc" style="margin-bottom: 0;">
        <ul style="margin: 0; padding-left: 1.2rem;">
          <li>Qual papel de usuário executa a ação e qual benefício operacional obtém?</li>
          <li>Que dados entram, qual resultado deve ser apresentado e quais regras condicionam o fluxo?</li>
          <li>Como demonstrar objetivamente que cada critério de aceitação foi satisfeito?</li>
          <li>O item é pequeno o bastante para ser construído, verificado e demonstrado dentro do incremento?</li>
        </ul>
      </div>
    </div>
  </div>
</div>

---

<a id="incremento-1"></a>

<div class="ciclo-detail-card status-parcial">
  <div class="ciclo-card-head">
    <div class="ciclo-card-head-left">
      <span class="ciclo-rad-badge">Ciclo 1 • Incremento 1</span>
      <span class="ciclo-card-title">DoR — Incremento 1: Base, Autenticação e Apontamentos (10 RFs)</span>
    </div>
    <span class="status-pill parcial">Atendido com Exceção Temporal</span>
  </div>
  <div class="ciclo-metrics-strip">
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Escopo</span>
      <span class="ciclo-metric-value">RF01–RF04, RF13, RF17–RF19, RF22, RF23</span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Refinamento / Figma</span>
      <span class="ciclo-metric-value">02/10/2026 (<a href="../../governanca/atas/reuniao-06/">Ata 06</a>)</span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Validação Frontend</span>
      <span class="ciclo-metric-value">22/11/2026 (Issue #182 / <a href="../../governanca/atas/reuniao-08/">Ata 08</a>)</span>
    </div>
  </div>

  <div class="incr-reqs-body">
    <div class="incr-req-block is-done">
      <div class="incr-req-head">
        <span class="incr-req-title">Escopo, INVEST, Regras de Negócio e Contratos de Dados (10/10 RFs)</span>
        <span class="gate-badge is-done">Atendido</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Quando foi:</strong> 02/10/2026 – 16/11/2026</span>
        <span><strong>PRs:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/170">#170</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172">#172</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi feito:</strong> Histórias <code>US01</code>–<code>US04</code>, <code>US13</code>, <code>US17</code>–<code>US19</code>, <code>US22</code>, <code>US23</code>, regras <code>RN01</code>–<code>RN23</code>, schemas Prisma (<code>auth_usuarios_sessoes</code>, <code>rvt_apontamento_campo</code>) e DTOs consolidados no catálogo e validados nos PRs.
      </div>
    </div>

    <div class="incr-req-block is-partial">
      <div class="incr-req-head">
        <span class="incr-req-title">Base Visual (Figma Prévio) &amp; Validação Sociotécnica no Frontend</span>
        <span class="gate-badge is-partial">Exceção Registrada (27/11)</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Figma:</strong> 02/10/2026 (Ata 06)</span>
        <span><strong>Frontend PRs:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/167">#167</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/170">#170</a></span>
        <span><strong>Sessão Cliente:</strong> 22/11/2026 (Issue #182)</span>
      </div>
      <div class="incr-req-desc">
        <strong>O que foi feito:</strong> A equipe aceitou coletivamente o protótipo Figma (<a href="../../governanca/atas/reuniao-06/">Ata 06</a>) como exceção temporária à validação prévia no frontend navegável. Em 22/11/2026 (Issue #182), Maria Beatryz percorreu <code>RF01</code>–<code>RF04</code>, <code>RF13</code> e <code>RF19</code> (não cobrindo <code>RF17</code>, <code>RF18</code>, <code>RF22</code>, <code>RF23</code>).
      </div>
      <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-login-blank.png" alt="Tela de Login" loading="lazy">
          <span class="req-evidence-media-caption">Login Corporativo (RF13)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-colaboradores-novo.png" alt="Tela Novo Colaborador" loading="lazy">
          <span class="req-evidence-media-caption">Novo Colaborador (RF01)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-novo-apontamento.png" alt="Tela Novo Apontamento RVT" loading="lazy">
          <span class="req-evidence-media-caption">Novo Apontamento RVT (RF04/RF22)</span>
        </div>
      </div>
    </div>
  </div>

  <div class="ciclo-trace-strip">
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Fluxo de retorno:</span> <a href="../../metodologia/detalhamento-ciclos/#ciclo-1">← Voltar ao Ciclo 1 (Cronograma)</a></span>
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Saída:</span> <a href="../dod/#incremento-1">Ir para DoD Incr. 1 (Evidências) →</a></span>
  </div>
</div>

---

<a id="incremento-2-e-3"></a>
<a id="incremento-2"></a>

<div class="ciclo-detail-card status-concluido">
  <div class="ciclo-card-head">
    <div class="ciclo-card-head-left">
      <span class="ciclo-rad-badge">Ciclo 2 • Incremento 2</span>
      <span class="ciclo-card-title">DoR — Incremento 2: RBAC, Reembolsos e Deliberações (5 RFs)</span>
    </div>
    <span class="status-pill concluido">Integrado · UAT em 22/11 (Exceção Retrospectiva)</span>
  </div>
  <div class="ciclo-metrics-strip">
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Escopo</span>
      <span class="ciclo-metric-value">RF07, RF08, RF14, RF32, RF35</span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Especificação</span>
      <span class="ciclo-metric-value">Issue #59 · Ata 05 (RN02) · Ata 06 (RF14)</span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Sessão UAT</span>
      <span class="ciclo-metric-value">22/11/2026 (Issue #182 / <a href="../../governanca/atas/reuniao-08/">Ata 08</a>)</span>
    </div>
  </div>

  <div class="incr-reqs-body">
    <div class="incr-req-block is-done">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf07">RF07</a>, <a href="../../requisitos/#rf08">RF08</a> &amp; <a href="../../requisitos/#rf35">RF35</a> — Reembolsos e Comprovantes (CAR-04)</span>
        <span class="gate-badge is-done">Integrado · UAT 22/11</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Especif.:</strong> Issue #59</span>
        <span><strong>Entrega:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/189">#189</a> (21/11)</span>
        <span><strong>UAT:</strong> 22/11/2026</span>
      </div>
      <div class="incr-req-desc">
        <strong>Situação no DoR:</strong> Especificados na Issue #59 e construídos sob exceção retrospectiva (sem validação navegável anterior à persistência). Demonstrados à cliente em 22/11/2026 (<code>RF07</code> e <code>RF08</code> na Issue #182 — não gera DoR retroativo).
      </div>
      <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-solicitar-reembolso.png" alt="Tela de solicitação de reembolso" loading="lazy">
          <span class="req-evidence-media-caption">Tela base de Reembolso (RF07/RF35)</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-done">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf32">RF32</a> &amp; <a href="../../requisitos/#rf14">RF14</a> — Deliberação RVT e Perfis RBAC</span>
        <span class="gate-badge is-done">Integrado · UAT 22/11</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Especif.:</strong> Issue #59 · Ata 06 (Figma RF14)</span>
        <span><strong>Entrega:</strong> 20/11 (<code>fe20ddb</code>) · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/179">#179</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/185">#185</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>Situação no DoR:</strong> <code>RF14</code> possuía referência de Figma na Ata 06; <code>RF32</code> seguiu regra discutida na Ata 05 (<code>RN02</code>). Ambos avançaram sem validação navegável prévia e foram demonstrados na sessão de 22/11/2026 (<a href="../../governanca/atas/reuniao-08/">Ata 08</a>).
      </div>
      <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-gestao-acessos.png" alt="Gestão de Acessos RBAC" loading="lazy">
          <span class="req-evidence-media-caption">Gestão de Acessos (RF14)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr2-homologar-apontamentos-pendente.png" alt="Homologação RVT" loading="lazy">
          <span class="req-evidence-media-caption">Homologação RVT (RF32)</span>
        </div>
      </div>
    </div>
  </div>

  <div class="ciclo-trace-strip">
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Fluxo de retorno:</span> <a href="../../metodologia/detalhamento-ciclos/#ciclo-2">← Voltar ao Ciclo 2 (Cronograma)</a></span>
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Saída + Fotos:</span> <a href="../dod/#incremento-2">Ir para DoD Incr. 2 (Evidências) →</a></span>
  </div>
</div>

---

<a id="incremento-3"></a>

<div class="ciclo-detail-card status-andamento">
  <div class="ciclo-card-head">
    <div class="ciclo-card-head-left">
      <span class="ciclo-rad-badge">Ciclo 3 • Incremento 3 &amp; Ciclo 4</span>
      <span class="ciclo-card-title">DoR — Incremento 3: Motor Financeiro, Contratos, Auditoria e Pendências</span>
    </div>
    <span class="status-pill andamento">14 RFs Integrados (Exceção) · 3 RFs em Refinamento</span>
  </div>
  <div class="ciclo-metrics-strip">
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Reconciliação</span>
      <span class="ciclo-metric-value">29–30/11/2026</span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Especificação</span>
      <span class="ciclo-metric-value">Issues #59, #62 e PR #144</span>
    </div>
    <div class="ciclo-metric-box">
      <span class="ciclo-metric-label">Validação Substitutiva (UAT)</span>
      <span class="ciclo-metric-value">Até 30/11–01/12/2026 (Eric Araújo + Maria Beatryz)</span>
    </div>
  </div>

  <div class="incr-reqs-body">
    <div class="incr-req-block is-tech-done">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf10">RF10</a> &amp; <a href="../../requisitos/#rf11">RF11</a> — Rastreabilidade e Indicadores de Custos (CAR-05/06)</span>
        <span class="gate-badge is-tech-done">Figma Aprovado · Integrado</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Figma:</strong> 02/10/2026 (<a href="../../governanca/atas/reuniao-06/">Ata 06</a>)</span>
        <span><strong>Entrega:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/220">#220</a> (27–29/11)</span>
      </div>
      <div class="incr-req-desc">
        <strong>Situação no DoR:</strong> Únicos RFs do Ciclo 3 com telas aprovadas no Figma em 02/10/2026 (<em>Visão Geral</em> e <em>Análise de Custos</em> — Ata 06), porém integrados sem validação navegável prévia no frontend.
      </div>
      <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-rateio-obra.png" alt="Rateio de custos por contrato" loading="lazy">
          <span class="req-evidence-media-caption">Rateio de custos por obra (RF09/RF10)</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-tech-done">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf09">RF09</a>, <a href="../../requisitos/#rf33">RF33</a>, <a href="../../requisitos/#rf37">RF37</a>, <a href="../../requisitos/#rf38">RF38</a>, <a href="../../requisitos/#rf28">RF28</a> &amp; <a href="../../requisitos/#rf29">RF29</a> — Contratos, Rateio e Adiantamentos</span>
        <span class="gate-badge is-tech-done">Exceção Retrospectiva · Integrado</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Especif.:</strong> Issues #59, #62 / PR #144</span>
        <span><strong>Entrega:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/220">#220</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/221">#221</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/229">#229</a></span>
      </div>
      <div class="incr-req-desc">
        <strong>Situação no DoR:</strong> Especificados documentalmente e integrados ao sistema sob decisão coletiva da equipe diante da janela comprimida do Ciclo 3 (22/11–26/11); aguardam validação substitutiva na UAT do Cutover.
      </div>
      <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-contrato-obras-lista.png" alt="Gestão de Contratos" loading="lazy">
          <span class="req-evidence-media-caption">Gestão de Contratos (RF33/RF37/RF38)</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-tech-done">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf05">RF05</a>, <a href="../../requisitos/#rf06">RF06</a>, <a href="../../requisitos/#rf21">RF21</a>, <a href="../../requisitos/#rf27">RF27</a>, <a href="../../requisitos/#rf15">RF15</a>, <a href="../../requisitos/#rf16">RF16</a> &amp; <a href="../../requisitos/#rf17">RF17</a> — Fechamento, Auditoria e Recuperação de Acesso</span>
        <span class="gate-badge is-tech-done">Exceção Retrospectiva · Integrado</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Especif.:</strong> Issue #59 / PR #144 / Issue #212</span>
        <span><strong>Entrega:</strong> <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/223">#223</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/227">#227</a> · <a href="https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/229">#229</a> · Cutover (RF17)</span>
      </div>
      <div class="incr-req-desc">
        <strong>Situação no DoR:</strong> Motor de fechamento/estorno (<code>CAR-03</code>), trilha de auditoria/exportação (<code>CAR-08</code>, antecipada da Release 2) e fluxo completo de primeiro acesso/recuperação de senha (<code>RF17</code>) integrados e prontos para validação UAT final no Cutover.
      </div>
      <div class="req-evidence-media-grid">
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-gerar-previa-fechamento.png" alt="Prévia do Fechamento" loading="lazy">
          <span class="req-evidence-media-caption">Fechamento Financeiro (RF05/RF06)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr3-trilha-auditoria-lista.png" alt="Trilha de Auditoria" loading="lazy">
          <span class="req-evidence-media-caption">Trilha de Auditoria (RF15/RF16)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/evidencias-final/incr1-login-recuperar-enviar-email.png" alt="Recuperação de senha RF17" loading="lazy">
          <span class="req-evidence-media-caption">Recuperação de Acesso (RF17)</span>
        </div>
        <div class="req-evidence-media-card">
          <img src="../../assets/images/terminal-teste-benchmark.png" alt="Benchmark de latência e regressão" loading="lazy">
          <span class="req-evidence-media-caption">Benchmark de latência e regressão — evidência complementar de verificação</span>
        </div>
      </div>
    </div>

    <div class="incr-req-block is-pending">
      <div class="incr-req-head">
        <span class="incr-req-title"><a href="../../requisitos/#rf34">RF34</a>, <a href="../../requisitos/#rf39">RF39</a> &amp; <a href="../../requisitos/#rf40">RF40</a> — Centros de Custo e Tetos (CAR-06)</span>
        <span class="gate-badge is-pending">Em Refinamento (DoR Pendente)</span>
      </div>
      <div class="incr-req-meta">
        <span><strong>Especif.:</strong> Issue #62 / PR #144 (decomposição 10/11)</span>
        <span><strong>Previsão:</strong> Ciclo 4 / Cutover (26/11 – 03/12)</span>
      </div>
      <div class="incr-req-desc">
        <strong>Situação no DoR:</strong> Ainda não integrados à <code>develop</code>; mantidos em <em>Em Refinamento</em> até validação visual ou decisão de escopo no Ciclo 4.
      </div>
    </div>
  </div>

  <div class="ciclo-trace-strip">
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Fluxo de retorno:</span> <a href="../../metodologia/detalhamento-ciclos/#ciclo-3">← Voltar ao Ciclo 3 (Cronograma)</a></span>
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Saída + Fotos:</span> <a href="../dod/#incremento-3">Ir para DoD Incr. 3 (Evidências) →</a></span>
    <span class="ciclo-trace-item"><span class="ciclo-trace-label">Ciclo 4:</span> <a href="../../metodologia/detalhamento-ciclos/#ciclo-4">Ver Cutover no Cronograma</a></span>
  </div>
</div>

---

## Fechamento do DoR e exceções do PC4

A integração posterior de funcionalidades não comprova retroativamente a prontidão que deveria ter sido registrada antes do desenvolvimento. Permanecem os registros de exceção temporal dos incrementos anteriores. Para RF34, RF39 e RF40, o estado documentado neste DoR é de refinamento pendente, sem evidência suficiente para afirmar prontidão integral ou conclusão técnica. RF25 e RF26 receberam evidências relacionadas à integração cadastral no PR #234, ainda sem comprovação integral dos respectivos critérios.

A reunião final não ocorreu até a consolidação da entrega acadêmica. Não se registra aceite retroativo nem alteração do escopo de 31 RFs por esse motivo. Consultar a [consolidação do DoD no PC4](dod.md#consolidacao-da-release-e-limites-de-verificacao-pc4) para os resultados técnicos e as pendências de saída.

---

## Histórico de Versão

| Versão | Data | Descrição | Autor(es) | Revisor(es) |
| :---: | :---: | :--- | :--- | :--- |
| `1.5` | 30/11/2026 | Registro de fechamento do DoR, preservação das exceções temporais e distinção entre prontidão e aceite final. | Gustavo Bonifácio | — |
| `1.6` | 30/11/2026 | Atualização das referências às evidências posteriores, sem atribuição retroativa de prontidão. | Gustavo Bonifácio | — |
| `1.4` | 30/11/2026 | Reestruturação completa no padrão de cards por Incremento (idêntico ao Planejamento de Semana do Cronograma), integrando critérios, datas, PRs, evidências visuais e retorno direto ao Cronograma e DoD. | Matheus Ribeiro Szervinsk | Equipe Cascata Ágil |
| `1.2` | 29/11/2026 | Reconciliação individual de prontidão dos RFs dos Incrementos 2 e 3, registrando ausência de DoR prévio, exceção retrospectiva e não retroatividade da Issue #182. | Giovana Ferreira Santos | — |
| `1.1` | 27/11/2026 | Registro da exceção coletiva ao DoR do Incremento 1, seus itens, riscos e prazo. | Giovana Ferreira Santos | — |
| `1.0` | 17/11/2026 | Desmembramento do DoR em documento próprio com resultados por incremento. | Matheus Ribeiro Szervinsk | Equipe Cascata Ágil |
