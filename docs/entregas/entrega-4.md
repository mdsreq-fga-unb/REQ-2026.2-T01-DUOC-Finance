
# Entrega 4 — Ponto de Controle 4 (Final)

!!! success "Ponto de Controle 4 — Consolidação do MVP, Verificação, Validação e Transição"
    * **Disciplina:** Requisitos de Software — Semestre 2026.2 (UnB - FGA)
    * **Equipe:** Cascata Ágil
    * **Projeto:** DUOC Finance (Gestão Financeira, Operacional e RH de Obras)
    * **Cliente Parceira:** Maria Beatryz Vieira de Sousa — DUOC Arquitetura e Engenharia
    * **Data Prevista de Fechamento do Marco:** 01 de dezembro de 2026
    * **Status da Entrega:** <span class="status-pill concluido">Concluída — Homologação Final Realizada (01/12/2026)</span>
    * **Fase do Ciclo RAD:** *Fase 4: Transição (Cutover)*

<div class="ciclo-debt-note" style="margin: 1rem 0;">
  <strong>Registro — Homologação Final Concluída (01/12/2026):</strong> a sessão de homologação final (UAT) dos <strong>Incrementos 1, 2 e 3</strong> foi realizada em <strong>01/12/2026 às 21h00</strong> com a representante da empresa parceira, Maria Beatryz Vieira de Sousa, conforme registrado na <a href="../../governanca/atas/reuniao-09/">Ata da Reunião 09</a>. A cliente homologou os quatro perfis de acesso e os fluxos operacionais e financeiros entregues, autorizando o encerramento da entrega do MVP e a transição para a fase Pós-MVP (com postergação do módulo de documentos de contratação e integração de ponto para o Pós-MVP).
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

O [PR #233](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/233) documentou o benchmark de latência de sete endpoints, com 20 requisições por rota, além do roteiro de UAT consolidado na [Ata da Reunião 09](../governanca/atas/reuniao-09.md). Essas medições constituem evidência complementar de desempenho, sem comprovar integralmente os RNFs aplicáveis.

A linha de corte de 31 RFs no MVP foi preservada. RF15, RF16 e RF21 tiveram implementação antecipada, com as respectivas limitações de verificação, sem reclassificação automática do escopo. A [reconciliação de rastreabilidade](../requisitos/rastreabilidade.md#reconciliacao-do-escopo-e-da-execucao-no-pc4) detalha essa distinção.

### 3.3. Histórico de Validação com a Cliente

A participação da empresa parceira ocorreu em diferentes momentos do ciclo de desenvolvimento, contribuindo para a definição, priorização e avaliação da solução.

| Data | Atividade | Resultado / Alcance | Evidência |
| :---: | :--- | :--- | :---: |
| 24/09/2026 | Validação da priorização e do escopo preliminar | Alinhamento das prioridades de negócio e decisões relativas ao escopo inicial do MVP, com ressalvas registradas. | [Ata 05](../governanca/atas/reuniao-05.md) |
| 02/10/2026 | Validação do protótipo | Avaliação e aceite do protótipo navegável desenvolvido no Figma. | [Ata 06](../governanca/atas/reuniao-06.md) |
| 22/11/2026 | Homologação dos Incrementos 1 e 2 | Demonstração das funcionalidades disponíveis naquele momento, sem novos pedidos de alteração durante a sessão, respeitadas as limitações registradas. | [Ata 08](../governanca/atas/reuniao-08.md) |
| 01/12/2026 | Homologação final do MVP (Incrementos 1, 2 e 3) | Homologação final concluída com a cliente Maria Beatryz (4 perfis RBAC, colaboradores, reembolsos, diárias, fechamento financeiro e auditoria), autorizando o encerramento da entrega e a transição para o Pós-MVP. | [Ata 09](../governanca/atas/reuniao-09.md) |

As validações anteriores constituem evidências relevantes da participação da cliente e do alinhamento progressivo da solução às necessidades identificadas.

### 3.4. Homologação Final e Termo de Aceite

!!! success "Homologação Final Concluída (01/12/2026 — Ata 09)"
    A reunião de homologação final (UAT) foi realizada em **01/12/2026 às 21h00**, com participação de **Eric Araújo** (PO) e **Maria Beatryz Vieira de Sousa** (DUOC Arquitetura e Engenharia), conforme registrado na [Ata da Reunião 09](../governanca/atas/reuniao-09.md).

Na sessão, foram validados os quatro perfis de acesso (`ADMIN_SISTEMA`, `ADMIN_FINANCEIRO`, `GESTOR_OBRAS` e `TECNICO_CAMPO`), o cadastro de colaboradores com validação de CPF/CLT/PJ/dados bancários/Pix, a gestão de reembolsos com comprovantes, a aprovação de diárias, o fechamento financeiro com relatório técnico e a trilha de auditoria.

Como resultado da homologação final:

* Os **Incrementos 1, 2 e 3 foram formalmente homologados** pela cliente, autorizando o encerramento da entrega do MVP ([Decisão D1 — Ata 09](../governanca/atas/reuniao-09.md#32-decisoes-tomadas)).
* Foram registradas como demandas **Pós-MVP** ([Decisão D2 — Ata 09](../governanca/atas/reuniao-09.md#32-decisoes-tomadas)): (i) área de departamento de documentos e arquivos de contratação; e (ii) integração com o sistema de cadastro de ponto dos empregados (`CAR-09` / *Shifton*).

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
| **Limitações** | Postergação para o Pós-MVP do módulo de documentos/arquivos de contratação e da integração com o sistema de registro de ponto, conforme acordado na homologação final ([Ata 09](../governanca/atas/reuniao-09.md)). |
| **Lições Aprendidas** | Importância da validação contínua, da manutenção de evidências verificáveis, da consistência entre requisitos e implementação e do planejamento antecipado das atividades dependentes de stakeholders externos. |
| **Oportunidades de Melhoria** | Estabelecimento de janelas alternativas de homologação, adoção de mecanismos assíncronos de validação quando acordados com a cliente e manutenção contínua da rastreabilidade. |

A retrospectiva documental da Unidade 4 e as propostas de melhoria estão consolidadas em [Lições Aprendidas](../governanca/licoes-aprendidas.md#retrospectiva-unidade-4).

### 5.2. Considerações sobre o Impacto Sociotécnico

A solução desenvolvida busca reduzir a fragmentação das informações administrativas e financeiras, ampliar a rastreabilidade das operações e proporcionar maior controle sobre os custos associados aos contratos da organização.

Esses benefícios representam o impacto esperado a partir da adoção do DUOC Finance. Sua efetividade no ambiente organizacional deverá ser avaliada após a homologação final e a utilização do sistema nos processos reais da empresa.

O encerramento acadêmico do projeto consolida os resultados técnicos e metodológicos produzidos pela equipe, preservando a transparência quanto às limitações e às atividades que dependem de validação externa.

---

## Histórico de Versão

| Versão | Data | Descrição | Autor(es) | Revisor(es) |
| :---: | :---: | :--- | :--- | :--- |
| `0.1` | 07/09/2026 | Criação da página com alerta de documento em desenvolvimento | Matheus Ribeiro | Eric Araújo |
| `1.0` | 30/11/2026 | Consolidação da Entrega 4, registro dos artefatos finais, atividades de V&V, ressalva sobre a homologação final e autoavaliação crítica do projeto. | Gustavo Bonifácio | — |
| `1.1` | 30/11/2026 | Atualização das evidências da release #232, dos limites técnicos, do escopo e da retrospectiva final. | Gustavo Bonifácio | — |
| `1.2` | 30/11/2026 | Remoção da seção de vídeo e reorganização das seções do PC4. | Gustavo Bonifácio | — |
| `1.3` | 30/11/2026 | Incorporação das evidências dos PRs #233 e #234 e do roteiro de UAT final. | Gustavo Bonifácio | — |
| `1.4` | 02/12/2026 | Atualização do status da Entrega 4 para concluída após a homologação final dos Incrementos 1, 2 e 3 em 01/12/2026, com referência à Ata da Reunião 09. | Eric Araújo | — |
