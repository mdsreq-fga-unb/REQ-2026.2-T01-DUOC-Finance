# Ata da Reunião 06: Validação do Protótipo de Alta Fidelidade no Figma

* **Projeto:** DUOC Finance
* **Equipe:** Cascata Ágil
* **Data da Sessão:** 02 de outubro de 2026
* **Natureza:** Presencial, com a cliente parceira — sessão de Design do Usuário do Incremento 1 (validação do protótipo de alta fidelidade no Figma). Sessão não gravada.
* **Participantes:**
    * Eric Araújo (Product Owner, responsável pela prototipação no Figma e condução da sessão)
    * Maria Beatryz Vieira de Sousa (Auxiliar-Administradora da DUOC Arquitetura e Engenharia — cliente parceira)
* **Objetivo da Sessão:** Apresentar à cliente o protótipo de alta fidelidade do DUOC Finance no Figma e validar telas, campos e fluxos de navegação antes da construção do frontend navegável.

---

## 1. Pauta

1. Apresentação do protótipo de alta fidelidade do DUOC Finance no Figma.
2. Navegação guiada pelas telas de Colaboradores, Visão Geral, Análise de Custos e Perfis e Permissões, entre outras do arquivo.
3. Avaliação, pela cliente, dos campos, da nomenclatura e dos fluxos apresentados.
4. Encaminhamento da construção do frontend navegável.

---

## 2. Resumo Executivo

Eric Araújo apresentou presencialmente à cliente Maria Beatryz o protótipo de alta fidelidade do DUOC Finance no Figma, elaborado após a configuração dos acessos da equipe à ferramenta ([Reunião 05](reuniao-05.md), ação *Configurar acesso Figma*). Foram percorridas as telas de Colaboradores, Visão Geral, Análise de Custos e Perfis e Permissões, entre outras do arquivo. A cliente avaliou o protótipo e **não solicitou alterações** nas telas, nos campos ou nos fluxos apresentados.

---

## 3. Telas Avaliadas e Rastreabilidade

| Tela do protótipo | Característica relacionada | Requisitos relacionados | Resultado da avaliação |
| :--- | :---: | :--- | :---: |
| **Colaboradores** | [CAR-01](../../visao-produto/solucao-proposta.md#car-01) | RF01, RF02, RF03, RF25, RF26 | Aprovada sem alterações |
| **Visão Geral** | [CAR-06](../../visao-produto/solucao-proposta.md#car-06) | RF11 | Aprovada sem alterações |
| **Análise de Custos** | [CAR-05](../../visao-produto/solucao-proposta.md#car-05) e [CAR-06](../../visao-produto/solucao-proposta.md#car-06) | RF10, RF11 | Aprovada sem alterações |
| **Perfis e Permissões** | [CAR-07](../../visao-produto/solucao-proposta.md#car-07) | RF14 | Aprovada sem alterações |

Os requisitos citados estão especificados no [Capítulo 8 — Especificação de Requisitos](../../requisitos/index.md).

A aprovação registrada nesta ata se refere ao protótipo de alta fidelidade no Figma. Ela não comprova a validação do frontend navegável, a execução de testes do software ou a homologação do incremento (UAT). A validação do frontend e a ciência formal da cliente sobre esta ata permanecem como ações pendentes; a UAT deve ser registrada separadamente.

<a id="correspondencia-com-o-incremento-1-e-divergencias-prototipo-frontend"></a>
### 3.1. Correspondência com os Incrementos e Divergências Protótipo × Frontend

Para atender à rastreabilidade entre representação e código ([Issue #196](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/196)), a tabela abaixo distingue o que pertence ao **Incremento 1** do que foi implementado nos **Incrementos 2 e 3**, registrando as diferenças entre o Figma (02/10) e o frontend React:

| Fluxo / Tela | Incremento no RAD | Diferenças entre Protótipo Figma e Frontend Implementado | Decisão Vigente e Encaminhamento |
| :--- | :---: | :--- | :--- |
| **Colaboradores** (`RF01`–`RF03`) | **Incr. 1** | Campos e validações mantidos; na entrega do Incr. 1/PC3 operava em `localStorage` (sem `/api/colaboradores` no PostgreSQL). | Decisão vigente: manter interface aprovada e concluir persistência remota no backlog técnico (`#208`). |
| **Perfis e Permissões** (`RF14`) | **Incr. 1 / Incr. 2** | No frontend, os 4 papéis canônicos foram consolidados (`ADMIN_SISTEMA`, `ADMIN_FINANCEIRO`, `GESTOR_OBRAS`, `TECNICO_CAMPO`) e a tela de **Gestão de Acessos** foi integrada à central **Configurações e Perfil** (`/configuracoes`). | Aprovado na implementação RBAC (`PR #185`); validação de UX com a cliente na sessão UAT. |
| **Visão Geral e Análise de Custos** (`RF10`, `RF11`) | **Incr. 3** | O dashboard inicial teve cartões estáticos no Incr. 1 e passou a consumir indicadores reais e rateio por contrato no Incr. 3 (`PR #220`). | Validado tecnicamente em `PR #220`; submeter visão consolidada à aprovação da cliente no UAT. |
| **RVT, Reembolsos, Fechamento e Auditoria** | **Incr. 2 / Incr. 3** | Inclusão de criação via modal nas listagens (`Meus Apontamentos` e `Meus Reembolsos`), notificações financeiras (`PR #221`) e **Trilha de Auditoria (`CAR-08`)** (`PR #223`). | Fluxos incorporados sem alteração de regra de negócio; apresentar na homologação final (UAT). |

---

## 4. Decisões Tomadas

| # | Decisão | Descrição e Impacto |
| :---: | :--- | :--- |
| **D1** | **Aprovação do protótipo sem alterações** | A cliente aprovou as telas, os campos e os fluxos apresentados sem solicitar ajustes. O protótipo no Figma passa a ser a referência visual para a construção do frontend navegável. |

---

## 5. Gravação e Links

* **Registro:** Sessão presencial, não gravada. Esta ata foi elaborada em 28/10/2026 com base no relato do condutor da sessão (Eric Araújo); por isso, não há minutagem.
* **Protótipo avaliado:** [DUOC Finance — protótipo de alta fidelidade no Figma](https://www.figma.com/design/jJ5lOX1FJ52vpFGk8cimoM/DUOC-FINANCE?node-id=1-3&t=CHCrS3jVWsoutYCM-1)
* **Artefatos Relacionados:**
    * [Capítulo 4 — Execução do Design do Usuário no Incremento 1](../../metodologia/estrategias-esw.md#execucao-do-design-do-usuario-no-incremento-1)
    * [Capítulo 6 — Cronograma e Planejamento de Entregas](../../metodologia/cronograma.md)
    * [Capítulo 7 — Processo de Validação Sociotécnica e Homologação com a Cliente](../../metodologia/interacao-cliente.md#73-processo-de-validacao-sociotecnica-e-homologacao-com-a-cliente)

---

## 6. Ações Futuras (Action Items)

| Ação Determinada | Responsável | Objetivo / Descrição | Prazo | Status |
| :--- | :--- | :--- | :---: | :---: |
| **Validar o frontend navegável com a cliente** | Eric Araújo | Apresentar as diferenças registradas nesta ata, documentar quais serão mantidas ou ajustadas e registrar o resultado da avaliação. | A definir | Pendente |
| **Obter ciência da cliente sobre esta ata** | Eric Araújo | Enviar esta ata à cliente para confirmação por escrito, já que a sessão não foi gravada. | A definir | Pendente |

---

## Histórico de Versão

| Versão | Data | Descrição | Autor(es) | Revisor(es) |
| :---: | :---: | :--- | :--- | :--- |
| `1.0` | 28/10/2026 | Registro da sessão presencial de 02/10/2026 de validação do protótipo de alta fidelidade no Figma, elaborado a partir do relato do condutor da sessão. | Paulo Nery | — |
| `1.1` | 30/11/2026 | Registro da comparação posterior entre o protótipo no Figma e o frontend local; validação com a cliente permanece pendente. | Matheus Saraiva | Matheus Ribeiro |
