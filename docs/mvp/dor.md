# Definition of Ready (DoR) — Acordos e Resultados por Incremento

O **DoR** é o acordo de prontidão para iniciar a construção da lógica de negócio e da persistência definitiva de cada item do backlog. No ciclo **RAD UI-First** da equipe **Cascata Ágil**, a prototipação do frontend e a validação visual com a cliente **Maria Beatryz** acontecem antes da passagem pelo portão DoR.

> Para consultar os critérios de saída e conclusão, acesse [Definition of Done (DoD)](dod.md).

---

## 1. Checklist Operacional de Entrada (Critérios Oficiais)

| Verificação | Pergunta de Controle | Evidência Esperada |
| :--- | :--- | :--- |
| **Problema e escopo claros** | Está claro quem precisa da funcionalidade, qual problema operacional resolve e o que está fora do escopo? | História e descrição da Issue revisadas; termos alinhados. |
| **Sem ambiguidades impeditivas** | Regras e entradas têm interpretação única? Dúvidas que mudariam a solução foram resolvidas com a cliente? | Regras de negócio identificadas e decisões registradas. |
| **Tamanho adequado ao incremento** | O item entrega valor observável e cabe em um incremento RAD? | Escopo e prioridade associados ao incremento. |
| **História canônica e INVEST** | A história segue *"Como [papel], quero [ação], para [benefício]"* e atende aos critérios **INVEST**? | História registrada no [Catálogo](../requisitos/index.md) em formato 1:1. |
| **Critérios de aceitação objetivos** | Cada critério descreve um resultado observável passível de aprovação/reprovação? | Critérios verificáveis documentados no card do requisito. |
| **Regras de negócio explícitas** | Cálculos, permissões, estados e exceções estão explicitados? | Regras `RN01`–`RN31` vinculadas ao requisito. |
| **Qualidade, dados e dependências** | O contrato de dados preliminar (DTOs / Prisma) e os RNFs aplicáveis estão claros? | Contrato de dados e RNFs vinculados no catálogo. |
| **Base visual preparada** | Há referência no Figma e fluxo navegável no Frontend antes do backend? | Link para Figma e preview/telas no Frontend associados à Issue. |
| **Validação sociotécnica concluída** | Maria Beatryz percorreu e validou campos, linguagem e sequência visual antes da persistência? | Aprovação ou ressalvas registradas em ata/sessão. |

### Perguntas Rápidas para Refinamento
- Qual papel de usuário executa a ação e qual benefício operacional obtém?
- Que dados entram, que resultado deve ser apresentado e quais regras condicionam o fluxo?
- Como demonstrar objetivamente que cada critério de aceitação foi satisfeito?
- O item é pequeno o bastante para ser construído, verificado e demonstrado dentro do incremento?

---

<a id="incremento-1"></a>
## 2. Resultados do DoR — Incremento 1 (Exceção registrada)

A equipe não aplicou integralmente o DoR antes da persistência dos 10 requisitos do **Incremento 1** ([`RF01`](../requisitos/index.md#rf01)–[`RF04`](../requisitos/index.md#rf04), [`RF13`](../requisitos/index.md#rf13), [`RF17`](../requisitos/index.md#rf17)–[`RF19`](../requisitos/index.md#rf19), [`RF22`](../requisitos/index.md#rf22), [`RF23`](../requisitos/index.md#rf23)): decidiu coletivamente aceitar a avaliação presencial do protótipo no Figma como exceção temporária à validação prévia no frontend navegável.

| Verificação DoR | Estado | Evidência Rastreável |
| :--- | :---: | :--- |
| **Escopo, INVEST e Critérios Objetivos** | **Atendido (10/10 RFs)** | Histórias `US01`–`US04`, `US13`, `US17`–`US19`, `US22`, `US23` e regras `RN01`–`RN23` validadas na [Ata da Reunião 05 (24/09/2026)](../governanca/atas/reuniao-05.md) e consolidadas no [Catálogo Integrado](../requisitos/index.md) e em [Priorização do MVP](../requisitos/priorizacao.md#linha-de-corte-do-mvp). |
| **Contratos de Dados e RNFs Vinculados** | **Atendido** | Schemas Prisma (`schema.prisma`), migrations (`auth_usuarios_sessoes`, `rvt_apontamento_campo`) e DTOs validados nos PRs [#170](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/170) e [#172](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/172). |
| **Base visual (Figma e frontend navegável)** | **Atendido com exceção temporal** | A [Ata 06 (02/10/2026)](../governanca/atas/reuniao-06.md) registra a aprovação do protótipo Figma. O frontend foi desenvolvido nos PRs [#167](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/167) e [#170](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/170); portanto, a validação navegável não antecedeu a persistência. |
| **Validação sociotécnica no frontend** | **Realizada depois do início da construção** | A [Issue #182](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/182) e a [Ata 08](../governanca/atas/reuniao-08.md) registram a sessão de 22/11/2026. O registro descreve os fluxos `RF01`–`RF04`, `RF13`, `RF19`, `RF07`, `RF08` e `RF32`; não é evidência de aprovação dos demais RFs não descritos na sessão e não constitui aprovação retroativa do DoR. |

### Registro da exceção ao DoR

- **Decisão:** exceção decidida coletivamente pela Equipe Cascata Ágil. A equipe informou essa decisão; seu registro é retrospectivo nesta atualização de 27/11/2026.
- **Itens afetados:** [`RF01`](../requisitos/index.md#rf01), [`RF02`](../requisitos/index.md#rf02), [`RF03`](../requisitos/index.md#rf03), [`RF04`](../requisitos/index.md#rf04), [`RF13`](../requisitos/index.md#rf13), [`RF17`](../requisitos/index.md#rf17), [`RF18`](../requisitos/index.md#rf18), [`RF19`](../requisitos/index.md#rf19), [`RF22`](../requisitos/index.md#rf22) e [`RF23`](../requisitos/index.md#rf23).
- **Risco aceito:** iniciar lógica e persistência sem a cliente percorrer o frontend navegável poderia revelar divergências de campos, linguagem ou sequência do fluxo somente depois da implementação, exigindo retrabalho.
- **Prazo e realização:** a equipe previa realizar a validação restante até 27/11/2026. A sessão ocorreu em 22/11/2026 e está registrada na [Issue #182](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/182); Maria Beatryz participou pelo telefone de Eric Araújo, conforme esclarecimento da equipe.
- **Alcance da evidência:** a sessão descreve a demonstração dos RFs indicados na tabela acima e não documenta os fluxos `RF17`, `RF18`, `RF22` ou `RF23`.
??? info "Evidências Visuais do DoR — Telas Base do Incremento 1 (Clique para expandir)"
    <div class="req-evidence-media-grid">
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/login.png" alt="Tela de Login" loading="lazy">
        <span class="req-evidence-media-caption">Login Corporativo (RF13)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/novo-colaborador.png" alt="Tela Novo Colaborador" loading="lazy">
        <span class="req-evidence-media-caption">Novo Colaborador (RF01)</span>
      </div>
      <div class="req-evidence-media-card">
        <img src="../../assets/images/evidencias/novo-apontamento.png" alt="Tela Novo Apontamento RVT" loading="lazy">
        <span class="req-evidence-media-caption">Novo Apontamento RVT (RF04/RF22)</span>
      </div>
    </div>

---

<a id="incremento-2"></a>
## 3. Resultados do DoR — Incrementos 2 e 3 (Reconciliação de Prontidão)

Pela regra oficial do portão ([Seção 1](#1-checklist-operacional-de-entrada-criterios-oficiais) e [DoR/DoD](dor-dod.md#definition-of-ready-dor)), um item só pode ser classificado como **Pronto (DoR)** quando **todos** os critérios aplicáveis — incluindo base visual navegável no frontend e validação sociotécnica prévia com **Maria Beatryz** — possuem registro verificável antes do início da lógica e da persistência.

Na auditoria documental realizada em **29/11/2026**, constatou-se que **não existem registros individuais de aprovação pré-construção do DoR completo** (com data e responsável) para os **6 RFs do Incremento 2** nem para os **12 RFs anteriormente classificados como "Prontos para Dev"**:

* os links aos cards do [Catálogo](../requisitos/index.md) e às Issues de especificação ([#59](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/59), [#62](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/62) e [PR #144](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/144)) comprovam apenas o refinamento documental da equipe, **não** a aprovação prévia do portão DoR;
* entre esses 18 RFs, **somente `RF10` e `RF11`** possuem registro de aprovação visual prévia na [Ata 06 (`02/10/2026`)](../governanca/atas/reuniao-06.md#3-telas-avaliadas-e-rastreabilidade) — restrito ao protótipo no **Figma**, ainda sem validação no frontend navegável;
* a sessão da [Issue #182 (`22/11/2026`)](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/182) ocorreu **após** o início da construção de `RF07`, `RF08`, `RF32` e `RF35` e **não constitui aprovação retroativa de DoR** (além de não cobrir `RF28`, `RF29`, `RF35` nem os 12 RFs de fechamento, custos, contratos e centros de custo);
* os selos *"DoR Aprovado"* ainda exibidos nos cards do catálogo refletem apenas o refinamento documental da equipe e ficam subordinados à reconciliação abaixo até atualização dos cards.

| Fluxo / RFs (Cards) | Evidência Documental / Execução (Data e Responsável) | Aprovação Prévia de Base Visual / Cliente | Classificação Reconciliada no DoR |
| :--- | :--- | :--- | :--- |
| **Reembolsos (`CAR-04`):** [`RF07`](../requisitos/index.md#rf07), [`RF08`](../requisitos/index.md#rf08) | Especificados na [Issue #59](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/59). Construção integrada no [PR #189](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/189) (`21/11/2026`, `@Gustavo2703`, com prints de protótipo anexados na própria entrega). | **Ausente antes da construção:** não constam na [Ata 06 (`02/10/2026`)](../governanca/atas/reuniao-06.md). Demonstração na [Issue #182 (`22/11/2026`)](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/182) foi posterior e **não gera aprovação retroativa de DoR**. | **Em Desenvolvimento — exceção retrospectiva (ausência de DoR prévio)** |
| **Deliberação e Retificação de RVT (`CAR-02`):** [`RF32`](../requisitos/index.md#rf32), [`RF35`](../requisitos/index.md#rf35) | Especificados na [Issue #59](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/59); regra de janela de 5 dias úteis (`RN02`) discutida na [Ata 05 (`24/09/2026`, `00:05:06`)](../governanca/atas/reuniao-05.md). Construção iniciada em `20/11/2026` (`fe20ddb`). | **Ausente antes da construção:** não constam na [Ata 06 (`02/10/2026`)](../governanca/atas/reuniao-06.md). Sessão posterior [Issue #182 (`22/11/2026`)](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/182) demonstrou apenas `RF32` (não `RF35`) e **não gera aprovação retroativa de DoR**. | **Em Desenvolvimento — exceção retrospectiva (ausência de DoR prévio)** |
| **Adiantamentos Operacionais (`CAR-04`):** [`RF28`](../requisitos/index.md#rf28), [`RF29`](../requisitos/index.md#rf29) | Especificados na [Issue #59](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/59). Construção iniciada em `28/11/2026` e integrada no [PR #221](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/221) (`29/11/2026`, `@Gustavo2703`, Issue `#210`). | **Ausente antes da construção:** não constam na [Ata 06 (`02/10/2026`)](../governanca/atas/reuniao-06.md) nem na [Issue #182 (`22/11/2026`)](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/182); sem aprovação visual prévia com a cliente. | **Em Desenvolvimento — exceção retrospectiva (ausência de DoR prévio)** |
| **Rastreabilidade e Indicadores de Custos (`CAR-05`/`CAR-06`):** [`RF10`](../requisitos/index.md#rf10), [`RF11`](../requisitos/index.md#rf11) | Especificados na [Issue #62](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/62) / [PR #144](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/144); `RF11` incluído no MVP por Maria Beatryz na [Ata 05, D1 (`24/09/2026`)](../governanca/atas/reuniao-05.md#decisao-d1-rf11). Construção integrada no [PR #220](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/220) (`27–29/11/2026`). | **Parcial (apenas Figma):** telas *Visão Geral* (`RF11`) e *Análise de Custos* (`RF10`, `RF11`) aprovadas no Figma em `02/10/2026` por **Maria Beatryz** (condução: **Eric Araújo** — [Ata 06](../governanca/atas/reuniao-06.md#3-telas-avaliadas-e-rastreabilidade)). **Ausente** validação prévia no frontend navegável antes da construção. | **Em Desenvolvimento — exceção retrospectiva (DoR parcial: Figma aprovado, sem frontend prévio)** |
| **Apropriação de Custos e Contratos de Obra (`CAR-05`):** [`RF09`](../requisitos/index.md#rf09), [`RF33`](../requisitos/index.md#rf33), [`RF37`](../requisitos/index.md#rf37), [`RF38`](../requisitos/index.md#rf38) | Especificados na [Issue #62](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/62) / [PR #144](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/144) (`RF37`–`RF38` decompostos em `10/11/2026`). Construção integrada no [PR #220](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/220) (`27–29/11/2026`). | **Ausente antes da construção:** não constam na [Ata 06 (`02/10/2026`)](../governanca/atas/reuniao-06.md) nem na [Issue #182 (`22/11/2026`)](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/182); sem aprovação visual prévia com a cliente. | **Em Desenvolvimento — exceção retrospectiva (ausência de DoR prévio)** |
| **Fechamento Financeiro e Diárias (`CAR-03`):** [`RF05`](../requisitos/index.md#rf05), [`RF06`](../requisitos/index.md#rf06), [`RF27`](../requisitos/index.md#rf27) | Especificados na [Issue #59](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/59); trava retroativa após fechamento discutida na [Ata 05 (`24/09/2026`, `00:05:06`)](../governanca/atas/reuniao-05.md). Ainda não integrados à `develop`. | **Ausente:** não constam na [Ata 06 (`02/10/2026`)](../governanca/atas/reuniao-06.md) nem na [Issue #182 (`22/11/2026`)](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/182); faltam protótipo navegável e validação com a cliente. | **Em Refinamento (DoR Pendente — não apto como "Pronto (DoR)")** |
| **Centros de Custo e Tetos (`CAR-06`):** [`RF34`](../requisitos/index.md#rf34), [`RF39`](../requisitos/index.md#rf39), [`RF40`](../requisitos/index.md#rf40) | Especificados na [Issue #62](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/62) / [PR #144](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/144) (`RF39`–`RF40` decompostos em `10/11/2026`). Ainda não integrados à `develop`. | **Ausente:** não constam na [Ata 06 (`02/10/2026`)](../governanca/atas/reuniao-06.md) nem na [Issue #182 (`22/11/2026`)](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/182); faltam protótipo navegável e validação com a cliente. | **Em Refinamento (DoR Pendente — não apto como "Pronto (DoR)")** |
| **Aguardando Ciclo (3 RFs) e Pós-MVP (9 RFs)** | `RF14`, `RF25`, `RF26` e backlog evolutivo pós-MVP (`Release 2`). | `RF14`, `RF25` e `RF26` possuem apenas referência de Figma na [Ata 06](../governanca/atas/reuniao-06.md), sem validação de frontend. | **DoR Não Iniciado** |

### Registro da exceção ao DoR — Itens iniciados nos Incrementos 2 e 3

- **Responsável pela decisão:** Equipe Cascata Ágil (decisão coletiva de prosseguir com a construção diante da janela comprimida dos Ciclos 2 e 3; registro retrospectivo em `29/11/2026`).
- **Itens cobertos pela exceção (12 RFs já iniciados/integrados sem DoR completo prévio):** `RF07`, `RF08` ([PR #189](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/189)), `RF32`, `RF35` (`fe20ddb`), `RF28`, `RF29` ([PR #221](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/221)) e `RF09`, `RF10`, `RF11`, `RF33`, `RF37`, `RF38` ([PR #220](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/pull/220), sendo apenas `RF10` e `RF11` com Figma previamente aprovado na Ata 06).
- **Itens mantidos em `Em Refinamento (DoR Pendente)` (6 RFs ainda não integrados à `develop`):** `RF05`, `RF06`, `RF27`, `RF34`, `RF39` e `RF40` — não devem ser declarados como `Pronto (DoR)` nem avançar para merge de persistência sem validação prévia de interface com a cliente ou registro explícito de exceção.
- **Risco aceito:** iniciar lógica de negócio e persistência sem a cliente percorrer previamente as telas navegáveis (e, exceto `RF10`/`RF11`, sem protótipo Figma avaliado na Ata 06) aumenta a chance de divergências de campos, nomenclatura ou regras de fluxo descobertas apenas na UAT, gerando retrabalho sob margem de horas reduzida.
- **Prazo e responsável pela validação substitutiva:** até **`30/11/2026`** (sessão de Homologação Final / UAT prevista no cronograma), sob condução de **Eric Araújo (PO)** com a cliente **Maria Beatryz**, registrando aceite ou ajustes por fluxo em ata/issue para todos os itens ainda não demonstrados (`RF35`, `RF28`, `RF29`, `RF09`–`RF11`, `RF33`, `RF37`, `RF38` e itens pendentes do Ciclo 3).
- **Limite da sessão `#182`:** a sessão de `22/11/2026` ([Issue #182](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/182)) é posterior à construção e registra apenas demonstração de `RF07`, `RF08` e `RF32`, **não valendo como aprovação retroativa do DoR**.

---

## Histórico de Versão

| Versão | Data | Descrição | Autor(es) | Revisor(es) |
| :---: | :---: | :--- | :--- | :--- |
| `1.0` | 17/11/2026 | Desmembramento do DoR em documento próprio com resultados por incremento e evidências visuais em bloco expansível. | Matheus Ribeiro Szervinsk | Equipe Cascata Ágil |
| `1.1` | 27/11/2026 | Registro da exceção coletiva ao DoR do Incremento 1, seus itens, riscos e prazo, e inclusão das referências individuais aos cards e à validação registrada na Issue #182. | Giovana Ferreira Santos | — |
| `1.2` | 29/11/2026 | Reconciliação individual de prontidão dos 6 RFs do Incremento 2 e dos 12 RFs anteriormente rotulados como prontos, registrando explicitamente a ausência de aprovação pré-construção do DoR, a exceção retrospectiva dos itens já integrados (`#189`, `#220`, `#221`, `fe20ddb`), a reclassificação dos pendentes para Em Refinamento e a não retroatividade da Issue #182. | Giovana Ferreira Santos | — |
| `1.3` | 30/11/2026 | Restauração da reconciliação do Incremento 1 (exceção temporal e não retroatividade do DoR), vinculação direta à Ata 08 (`reuniao-08.md`) e referência complementar à Ata 05 nos critérios de escopo/INVEST. | Eric Araújo | — |
