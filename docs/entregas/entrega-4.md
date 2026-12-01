
# Entrega 4 — Ponto de Controle 4 (Final)

!!! success "Ponto de Controle 4 — Consolidação do MVP, Verificação, Validação e Transição"
    * **Disciplina:** Requisitos de Software — Semestre 2026.2 (UnB - FGA)
    * **Equipe:** Cascata Ágil
    * **Projeto:** DUOC Finance (Gestão Financeira, Operacional e RH de Obras)
    * **Cliente Parceira:** Maria Beatryz Vieira de Sousa — DUOC Arquitetura e Engenharia
    * **Data Prevista de Fechamento do Marco:** 01 de dezembro de 2026
    * **Status da Entrega:** <span class="status-pill andamento">Entrega acadêmica consolidada — Homologação final pendente</span>
    * **Fase do Ciclo RAD:** *Fase 4: Transição (Cutover)*

<div class="ciclo-debt-note" style="margin: 1rem 0;">
  <strong>Ressalva — Homologação Final com a Cliente:</strong> a sessão final de homologação do MVP não pôde ser realizada até a consolidação desta entrega devido à indisponibilidade de horários na agenda profissional da representante da empresa parceira. As atividades de verificação técnica e as evidências produzidas pela equipe encontram-se documentadas nos respectivos artefatos. Entretanto, o teste de aceitação final (UAT) e a formalização do Termo de Aceite permanecem pendentes, não sendo substituídos pelos resultados dos testes internos ou pelas validações realizadas nas unidades anteriores.
</div>

---

## 1. O Que Foi Solicitado (Requisitos da Entrega 4)

O quarto e último marco avaliativo da disciplina de Requisitos de Software compreende a consolidação do Produto Mínimo Viável (MVP), a aplicação das atividades de Verificação e Validação (V&V) e o encerramento do ciclo de desenvolvimento, correspondente à fase de Transição (Cutover) da abordagem RAD.

As atividades previstas para este marco compreendem:

* **Consolidação do MVP:** integração dos incrementos funcionais e revisão da aderência da solução ao escopo priorizado.
* **Verificação dos Requisitos:** análise da consistência, completude, rastreabilidade e testabilidade dos requisitos especificados.
* **Verificação do Software:** execução de testes automatizados, revisão de código e conferência dos critérios de aceitação.
* **Validação do Produto:** avaliação da adequação da solução às necessidades operacionais da empresa parceira, por meio de testes de aceitação do usuário (UAT).
* **Consolidação Documental:** atualização do catálogo de requisitos, matrizes de rastreabilidade, DoR, DoD, cronograma e evidências de implementação.
* **Transição e Encerramento:** preparação da solução para entrega à empresa parceira, formalização do aceite e registro das limitações e pendências existentes.
* **Apresentação Final:** demonstração da solução desenvolvida e exposição dos resultados alcançados ao longo do semestre.

---

## 2. O Que Foi Desenvolvido e Entregue (Artefatos e Código)

A Unidade 4 concentrou os esforços da equipe na consolidação dos incrementos funcionais, na integração dos módulos financeiros e operacionais e na revisão dos artefatos de Engenharia de Requisitos, considerando também os apontamentos recebidos durante a avaliação da Unidade 3.

A tabela a seguir reúne os principais artefatos técnicos e documentais relacionados ao encerramento do projeto.

| Eixo | Artefato / Módulo | Síntese do Conteúdo | Link Direto |
| :--- | :--- | :--- | :---: |
| **Requisitos** | Catálogo Integrado de Requisitos | Especificação centralizada dos requisitos funcionais, não funcionais e regras de negócio, com critérios de aceitação e referências à implementação. | [Acessar Catálogo](../requisitos/index.md) |
| **Rastreabilidade** | Matrizes e Pirâmide de Abstração | Relações entre objetivos, características do produto, requisitos e evidências de implementação. | [Acessar Rastreabilidade](../requisitos/rastreabilidade.md) |
| **Escopo** | Priorização e Delimitação do MVP | Registro das decisões de priorização e das funcionalidades destinadas à evolução posterior do produto. | [Acessar Priorização](../requisitos/priorizacao.md) |
| **Qualidade** | Definition of Ready (DoR) | Critérios de prontidão dos requisitos e condições necessárias para o início do desenvolvimento. | [Acessar DoR](../mvp/dor.md) |
| **Qualidade** | Definition of Done (DoD) | Resultados técnicos por incremento, evidências de implementação, testes e registros de pendências. | [Acessar DoD](../mvp/dod.md) |
| **Verificação** | Avaliação por Pares e Feedback | Registro dos achados, decisões e alterações realizadas nas especificações dos requisitos. | [Acessar Feedbacks](../requisitos/feedback.md) |
| **Planejamento** | Cronograma e Detalhamento dos Ciclos | Acompanhamento da execução dos incrementos, replanejamentos e atividades de transição. | [Acessar Cronograma](../metodologia/cronograma.md) |
| **Arquitetura** | Modelagem do Banco de Dados | Estrutura de persistência e relacionamentos entre as entidades do sistema. | [Acessar Modelagem](../mvp/modelagem_bd.md) |
| **Implementação** | Código-fonte do DUOC Finance | Implementação dos módulos do sistema, histórico de desenvolvimento, Pull Requests e testes automatizados. | [Acessar Repositório](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance) |
| **Apresentação** | Slides da Apresentação Final (PDF) | Apresentação consolidada do produto, arquitetura, testes e encerramento do projeto. | [Abrir Slides (PDF)](../assets/pdf/DUOC_Finance_Apresentacao_Final.pdf){ target="_blank" rel="noopener" } |
| **Governança** | Atas de Reuniões | Registro das interações, decisões e validações realizadas com a empresa parceira. | [Acessar Atas](../governanca/atas/index.md) |

### 2.1. Consolidação dos Incrementos Funcionais

A etapa final de desenvolvimento deu continuidade aos incrementos apresentados na Unidade 3, com a evolução dos fluxos operacionais e a construção dos módulos financeiros necessários à consolidação do MVP.

| Incremento | Principais Capacidades Desenvolvidas | Evidências |
| :--- | :--- | :---: |
| **Incremento 1** | Gestão de colaboradores, autenticação, controle de acesso baseado em papéis (RBAC) e registro de Relatórios de Viagem Técnica (RVT). | [DoD](../mvp/dod.md) |
| **Incremento 2** | Deliberação e retificação de apontamentos, gestão de acessos e fluxos de prestação de contas e reembolsos. | [DoD](../mvp/dod.md) |
| **Incremento 3** | Motor de fechamento financeiro, adiantamentos, contratos, rateio de custos, indicadores gerenciais e trilha de auditoria. | [Evidências do Incremento 3](../mvp/dod.md#evidencias-incr-3) |

As evidências detalhadas de implementação, os requisitos associados, as capturas de tela e os respectivos Pull Requests estão centralizados no Definition of Done e no Catálogo Integrado de Requisitos, evitando a manutenção de registros paralelos nesta página.

### 2.2. Consolidação do Incremento 3

O Incremento 3 concentrou a evolução do núcleo financeiro do DUOC Finance, estabelecendo a integração entre as informações operacionais e os processos de apuração e acompanhamento de custos.

Entre as capacidades documentadas nesta etapa, destacam-se:

* Parametrização de diárias e geração da prévia de fechamento financeiro.
* Homologação do fechamento e manutenção do histórico das operações.
* Solicitação, deliberação e abatimento de adiantamentos operacionais.
* Gestão de contratos, aditivos e rateio proporcional de custos.
* Indicadores gerenciais associados às informações financeiras.
* Trilha de auditoria, filtros e exportação de registros.

A rastreabilidade dessas implementações está registrada nos Pull Requests [#220](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/220), [#221](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/221), [#223](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/223), [#227](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/227) e [#229](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/229).

---

## 3. Verificação e Validação (V&V)

As atividades de Verificação e Validação foram conduzidas ao longo do desenvolvimento do DUOC Finance, considerando tanto a qualidade das especificações quanto a conformidade técnica do software implementado e sua adequação às necessidades da empresa parceira.

### 3.1. Verificação dos Requisitos

A verificação dos requisitos compreendeu a revisão interna das especificações, a avaliação em pares e o tratamento dos feedbacks recebidos durante as unidades anteriores.

Esse processo permitiu identificar inconsistências, ambiguidades, divergências de rastreabilidade e oportunidades de melhoria nos critérios de aceitação, contribuindo para o refinamento progressivo da documentação.

Os resultados dessas atividades encontram-se registrados na página de [Avaliação por Pares e Feedback](../requisitos/feedback.md) e nos respectivos artefatos de requisitos.

### 3.2. Verificação Técnica do Software

A verificação técnica do software foi conduzida mediante a execução de testes automatizados de frontend e backend, revisão de código, validação das regras de negócio e inspeção das evidências associadas aos incrementos.

Foram utilizadas as seguintes práticas:

* Testes automatizados dos módulos e regras de negócio.
* Verificação dos mecanismos de autenticação e autorização por perfil de acesso.
* Testes dos fluxos financeiros, operacionais e de auditoria.
* Verificações automatizadas de lint e build.
* Revisão por pares mediante Pull Requests.
* Registro de evidências técnicas no Definition of Done.

As suítes executadas, seus resultados e as evidências visuais encontram-se disponíveis no [Definition of Done](../mvp/dod.md) e no histórico de execuções do [GitHub Actions](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/actions).

A aprovação dos testes constitui evidência de conformidade com os cenários efetivamente verificados, não implicando, isoladamente, a comprovação integral de todos os requisitos ou a aceitação do produto pela cliente.

### 3.2.1. Resultado consolidado da release final

A [release de contenção #232](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/232), integrada à `main` em 30/11/2026, registra 43 suítes de backend (467/467 testes), 9 suítes de frontend (82/82 testes), lint, build e compilação estrita do MkDocs aprovados. O [registro de fechamento do DoD](../mvp/dod.md#consolidacao-da-release-e-limites-de-verificacao-pc4) apresenta os resultados, as limitações e os critérios ainda sem comprovação integral.

A adaptação do ambiente à Vercel e ao Supabase foi documentada no [PR #224](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/224), com evidências de healthcheck e login publicado. O ambiente publicado não substitui a comprovação de upload, persistência ponta a ponta, RNFs operacionais ou aceite. Posteriormente, o [PR #234](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/234) integrou o cadastro de colaboradores e o RVT ao PostgreSQL, corrigiu o vínculo do colaborador no JWT e eliminou o fallback silencioso para persistência local no ambiente remoto. O PR registra 476 testes de backend e 85 de frontend aprovados, sem substituir a validação ponta a ponta em Staging.

O [PR #233](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/233) documentou o benchmark de latência de sete endpoints, com 20 requisições por rota, além do [roteiro preparatório de UAT](../governanca/atas/reuniao-09.md). Essas medições constituem evidência complementar de desempenho, sem comprovar integralmente os RNFs aplicáveis.

A linha de corte de 31 RFs no MVP foi preservada. RF15, RF16 e RF21 tiveram implementação antecipada, com as respectivas limitações de verificação, sem reclassificação automática do escopo. A [reconciliação de rastreabilidade](../requisitos/rastreabilidade.md#reconciliacao-do-escopo-e-da-execucao-no-pc4) detalha essa distinção.

### 3.3. Histórico de Validação com a Cliente

A participação da empresa parceira ocorreu em diferentes momentos do ciclo de desenvolvimento, contribuindo para a definição, priorização e avaliação da solução.

| Data | Atividade | Resultado / Alcance | Evidência |
| :---: | :--- | :--- | :---: |
| 24/09/2026 | Validação da priorização e do escopo preliminar | Alinhamento das prioridades de negócio e decisões relativas ao escopo inicial do MVP, com ressalvas registradas. | [Ata 05](../governanca/atas/reuniao-05.md) |
| 02/10/2026 | Validação do protótipo | Avaliação e aceite do protótipo navegável desenvolvido no Figma. | [Ata 06](../governanca/atas/reuniao-06.md) |
| 22/11/2026 | Homologação dos Incrementos 1 e 2 | Demonstração das funcionalidades disponíveis naquele momento, sem novos pedidos de alteração durante a sessão, respeitadas as limitações registradas. | [Ata 08](../governanca/atas/reuniao-08.md) |
| — | Homologação final do MVP | Pendente devido à indisponibilidade de agenda da representante da empresa parceira. | [Roteiro — Reunião 09](../governanca/atas/reuniao-09.md) |

As validações anteriores constituem evidências relevantes da participação da cliente e do alinhamento progressivo da solução às necessidades identificadas. Entretanto, seus resultados estão limitados aos artefatos e funcionalidades efetivamente avaliados em cada sessão.

### 3.4. Homologação Final e Termo de Aceite

!!! warning "Homologação Final Pendente"
    A reunião de homologação final não pôde ser realizada até a consolidação do Ponto de Controle 4, em razão da indisponibilidade de horários na agenda profissional da representante da empresa parceira.

A sessão final de homologação tinha como finalidade apresentar a versão consolidada do MVP, executar os cenários de aceitação do usuário e obter o parecer da cliente quanto à adequação da solução aos processos operacionais da organização.

Como consequência da impossibilidade de realização dessa reunião, permanecem pendentes:

* A execução do UAT final com a representante da empresa parceira.
* O registro de eventuais ressalvas ou solicitações de ajuste referentes à versão consolidada.
* A formalização do Termo de Aceite do produto.

Essa pendência não invalida as atividades técnicas realizadas ou as validações anteriores, mas impede que a equipe declare o aceite formal e integral da versão final do MVP.

---

## 4. Transição e Encerramento do Projeto (Cutover)

A fase de Transição da abordagem RAD representa o encerramento do ciclo de construção e a preparação da solução para sua disponibilização à organização parceira.

No contexto do DUOC Finance, essa etapa reúne a consolidação do código-fonte, a documentação técnica, as evidências de qualidade e o registro das condições necessárias à continuidade do produto.

O detalhamento das atividades de transição está disponível no [Ciclo 4 — Cutover, Aceite e Transição](../metodologia/detalhamento-ciclos.md#ciclo-4).

A efetiva adoção operacional do sistema pela empresa parceira deverá considerar os resultados da homologação final, as condições do ambiente de produção e os requisitos operacionais ainda aplicáveis.

As funcionalidades destinadas ao Pós-MVP e as demais pendências técnicas permanecem registradas nos artefatos canônicos de [Priorização](../requisitos/priorizacao.md) e [Definition of Done](../mvp/dod.md#pendencias-pos-mvp), permitindo a continuidade organizada da solução.

---

## 5. Considerações Finais e Autoavaliação

O desenvolvimento do DUOC Finance possibilitou a aplicação prática dos conceitos de Engenharia de Requisitos em um contexto organizacional real, abrangendo atividades de elicitação, análise, especificação, priorização, rastreabilidade, gerenciamento, verificação e validação.

Ao longo do semestre, a equipe Cascata Ágil evoluiu de uma compreensão inicial dos problemas operacionais da DUOC Arquitetura e Engenharia para a construção incremental de uma solução voltada à centralização das informações administrativas, operacionais e financeiras.

### 5.1. Autoavaliação Crítica

| Dimensão | Avaliação |
| :--- | :--- |
| **Pontos Fortes** | Evolução incremental do produto, utilização de práticas colaborativas de desenvolvimento, rastreabilidade entre requisitos e implementação e documentação de evidências técnicas. |
| **Desafios Encontrados** | Necessidade de conciliar desenvolvimento, integração dos módulos, correções documentais e disponibilidade dos envolvidos nas atividades de validação. |
| **Limitações** | Impossibilidade de realização da homologação final com a cliente dentro do período de consolidação da entrega e ausência de aceite formal da versão final. |
| **Lições Aprendidas** | Importância da validação contínua, da manutenção de evidências verificáveis, da consistência entre requisitos e implementação e do planejamento antecipado das atividades dependentes de stakeholders externos. |
| **Oportunidades de Melhoria** | Estabelecimento de janelas alternativas de homologação, adoção de mecanismos assíncronos de validação quando acordados com a cliente e manutenção contínua da rastreabilidade. |

A retrospectiva documental da Unidade 4 e as propostas de melhoria estão consolidadas em [Lições Aprendidas](../governanca/licoes-aprendidas.md#retrospectiva-unidade-4).

### 5.2. Considerações sobre o Impacto Sociotécnico

A solução desenvolvida busca reduzir a fragmentação das informações administrativas e financeiras, ampliar a rastreabilidade das operações e proporcionar maior controle sobre os custos associados aos contratos da organização.

Esses benefícios representam o impacto esperado a partir da adoção do DUOC Finance. Sua efetividade no ambiente organizacional deverá ser avaliada após a homologação final e a utilização do sistema nos processos reais da empresa.

O encerramento acadêmico do projeto consolida os resultados técnicos e metodológicos produzidos pela equipe, preservando a transparência quanto às limitações e às atividades que dependem de validação externa.

---

## 6. Apresentação Final (Slides)

A apresentação final desta entrega é realizada por meio dos slides consolidados abaixo (sem gravação em vídeo):

* **[Abrir / Baixar Apresentação Final (PDF)](../assets/pdf/DUOC_Finance_Apresentacao_Final.pdf){ target="_blank" rel="noopener" }**

<iframe src="../../assets/pdf/DUOC_Finance_Apresentacao_Final.pdf" width="100%" height="620" style="border: 1px solid var(--md-default-fg-color--lightest); border-radius: 8px;" title="Apresentação Final — DUOC Finance (PDF)">
  Seu navegador não suporta visualização embutida de PDF. <a href="../../assets/pdf/DUOC_Finance_Apresentacao_Final.pdf" target="_blank" rel="noopener">Clique aqui para abrir o PDF</a>.
</iframe>

---

## Histórico de Versão

| Versão | Data | Descrição | Autor(es) | Revisor(es) |
| :---: | :---: | :--- | :--- | :--- |
| `0.1` | 07/09/2026 | Criação da página com alerta de documento em desenvolvimento | Matheus Ribeiro | Eric Araújo |
| `1.0` | 30/11/2026 | Consolidação da Entrega 4, registro dos artefatos finais, atividades de V&V, ressalva sobre a homologação final e autoavaliação crítica do projeto. | Gustavo Bonifácio | — |
| `1.1` | 30/11/2026 | Atualização das evidências da release #232, dos limites técnicos, do escopo e da retrospectiva final. | Gustavo Bonifácio | — |
| `1.2` | 30/11/2026 | Remoção da seção de vídeo e reorganização das seções do PC4. | Gustavo Bonifácio | — |
| `1.3` | 30/11/2026 | Incorporação das evidências dos PRs #233 e #234 e do roteiro de UAT final. | Gustavo Bonifácio | — |
| `1.4` | 01/12/2026 | Inclusão da seção de Apresentação Final com os slides em PDF (`DUOC_Finance_Apresentacao_Final.pdf`). | Matheus Ribeiro Szervinsk | Equipe Cascata Ágil |
