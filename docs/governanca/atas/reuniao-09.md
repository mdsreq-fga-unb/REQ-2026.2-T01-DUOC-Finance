# Ata da Reunião 09 — Homologação Final (UAT · Incrementos 1, 2 e 3)

* **Projeto:** DUOC Finance (Gestão Financeira, Operacional e RH de Obras)
* **Equipe:** Cascata Ágil
* **Data da Sessão:** 01 de dezembro de 2026, às 21h00 (BRT)
* **Natureza:** Sessão síncrona remota (com gravação e transcrição automática), com a cliente parceira, de **Homologação Final (UAT)** dos Incrementos 1, 2 e 3 e encerramento da entrega para a fase **Pós-MVP**
* **Participantes:**
    * Eric Araújo (Product Owner — condução da demonstração pela equipe Cascata Ágil)
    * Maria Beatryz Vieira de Sousa (Auxiliar-Administradora da DUOC Arquitetura e Engenharia — cliente parceira)
* **Ambiente de demonstração:** Frontend React + API NestJS + Banco PostgreSQL (Supabase)
* **Perfis utilizados na demonstração:** `ADMIN_SISTEMA`, `ADMIN_FINANCEIRO`, `GESTOR_OBRAS`, `TECNICO_CAMPO`
* **Objetivo:** Realizar a homologação final dos Incrementos 1, 2 e 3 do DUOC Finance, validar os quatro perfis de acesso e as funcionalidades operacionais e financeiras, registrar eventuais pendências para o Pós-MVP e autorizar o encerramento da entrega.

---

## 1. Pauta

1. Apresentação do escopo do projeto DUOC Finance e estrutura dos quatro perfis de acesso.
2. Demonstração do perfil **Administrador do Sistema** (`ADMIN_SISTEMA`): gestão ampla, auditoria de logs, histórico de contas e controle de permissões/desativação.
3. Demonstração do perfil **Administrador Financeiro** (`ADMIN_FINANCEIRO`) e **Cadastro de Colaboradores**: validação automática de CPF, regimes CLT/PJ, cargos, salários, data de admissão, status, dados bancários e chave Pix.
4. Demonstração da **Gestão de Reembolsos e Fechamento Financeiro**: solicitação por categoria com upload de comprovantes, deliberação com justificativa, aprovação de diárias e exportação de relatório técnico de fechamento.
5. Demonstração dos perfis **Gestor de Obras** (`GESTOR_OBRAS`) e **Técnico de Campo** (`TECNICO_CAMPO`).
6. Avaliação final da cliente, registro de pendências postergadas para o Pós-MVP e homologação final dos Incrementos 1, 2 e 3.

---

## 2. Resumo Executivo e Discussões

* **Apresentação e Escopo do Projeto DUOC Finance (`00:00:00` – `00:00:34`):** Eric Araújo, representando a equipe Cascata Ágil, reuniu-se com a cliente Maria Beatryz Vieira de Sousa para a homologação final dos Incrementos 1, 2 e 3 do DUOC Finance. Foi apresentado o escopo estruturado em quatro perfis de acesso distintos (`ADMIN_SISTEMA`, `ADMIN_FINANCEIRO`, `GESTOR_OBRAS` e `TECNICO_CAMPO`), organizando os níveis de permissão do sistema.
* **Perfil de Acesso do Administrador do Sistema (`00:00:34` – `00:01:25`):** Demonstração da autonomia do `ADMIN_SISTEMA` para adicionar e retirar colaboradores, verificar contratos de obras vigentes, homologar apontamentos, solicitar e aprovar reembolsos de viagens técnicas e de áreas de obra, e realizar o fechamento financeiro. Eric Araújo detalhou também o módulo de governança para auditoria de logs, consulta ao histórico de alterações de contas e gerenciamento de permissões ou desativação dos demais perfis.
* **Perfil de Acesso do Administrador Financeiro e Cadastro de Colaboradores (`00:02:14` – `00:03:04`):** Demonstração da gestão de colaboradores pelo `ADMIN_FINANCEIRO`, incluindo validação automática de CPF que rejeita registros inválidos (`RN01`), suporte aos regimes de contratação `CLT` e `PJ`, cargos cadastrados, valores de salário, data de admissão, status do colaborador, dados bancários (agência e conta) e registro de chave Pix.
* **Gestão de Reembolsos e Fechamento Financeiro (`00:04:59` – `00:06:19`):** Demonstração da solicitação de reembolsos divididos por categorias, vinculados a obras ativas e com upload de comprovantes, cabendo ao perfil financeiro aprovar ou recusar os pedidos mediante justificativa. Eric Araújo apresentou ainda a aprovação de diárias e o fechamento financeiro, que exporta um relatório técnico com valores de diárias, comissões e reembolsos de cada colaborador para auditoria, além do acesso aos logs do sistema.
* **Perfis de Acesso de Gestor de Obras e Técnico de Campo (`00:07:48` – `00:08:59`):** Demonstração do perfil intermediário `GESTOR_OBRAS` (visualização de obras ativas gerenciadas, contratos, rateio de contratos, homologação de apontamentos de RVT, solicitação de reembolsos e configurações da própria conta) e do perfil `TECNICO_CAMPO` (menor nível de acesso, restrito à inserção de apontamentos de prestação de serviço e solicitação de reembolsos).
* **Homologação Final e Pendências Pós-MVP (`00:08:59` – `00:09:55`):** Maria Beatryz avaliou que o sistema atende em parte às necessidades da empresa e apontou como pendências futuras: (i) a área de departamento de documentos e arquivos de contratação; e (ii) o vínculo com o sistema de cadastro de ponto dos empregados (`CAR-09` / *Shifton*), cuja priorização foi postergada para o Pós-MVP. Diante da avaliação, registrou-se a **homologação final dos Incrementos 1, 2 e 3**, autorizando a transição para o Pós-MVP e a finalização da entrega.

---

## 3. Roteiro de Validação e Decisões Tomadas

### 3.1 Avaliação dos Fluxos (Roteiro UAT)

| ID | Fluxo Avaliado | Parecer da Cliente | Ajustes Solicitados / Observações |
| :--- | :--- | :---: | :--- |
| `UAT-01` | Acesso, Governança e RBAC (`ADMIN_SISTEMA`, `ADMIN_FINANCEIRO`, `GESTOR_OBRAS`, `TECNICO_CAMPO`) | **Aprovado** | Autonomia administrativa, gestão de perfis/desativação e segregação dos 4 níveis de acesso validadas (`00:00:34`–`00:08:59`). |
| `UAT-02` | Trilha de Auditoria e Exportação (`RF15`, `RF16`, `CAR-08`) | **Aprovado** | Auditoria de logs, histórico de alterações de contas e relatório técnico de auditoria validados (`00:01:25`, `00:06:19`). |
| `UAT-03` | Colaboradores, Contratos e Rateio (`RF01`–`RF03`, `RF09`–`RF11`, `RF33`, `RF37`, `RF38`) | **Aprovado com ressalvas (Pós-MVP)** | Validação de CPF, regimes `CLT`/`PJ`, dados bancários/Pix, contratos ativos e rateio validados; gestão documental de contratação postergada para o Pós-MVP (`00:08:59`). |
| `UAT-04` | RVT, Reembolsos, Diárias e Fechamento (`RF04`–`RF08`, `RF27`, `RF32`) | **Aprovado com ressalvas (Pós-MVP)** | Apontamentos, homologação, reembolsos com comprovantes, diárias e exportação de fechamento aprovados; integração com sistema de ponto postergada para o Pós-MVP (`00:08:59`). |

### 3.2 Decisões Tomadas

| ID | Decisão | Descrição e Impacto nos Artefatos |
| :---: | :--- | :--- |
| **D1** | **Homologação final dos Incrementos 1, 2 e 3** | Acordada a homologação final dos Incrementos 1, 2 e 3 do DUOC Finance com a cliente Maria Beatryz, autorizando o encerramento da entrega do MVP e a transição para a fase **Pós-MVP** (`00:09:55`). Atualiza [Entrega 4 (PC4)](../../entregas/entrega-4.md), [Cronograma](../../metodologia/cronograma.md) e [DoD](../../mvp/dod.md). |
| **D2** | **Postergação de funcionalidades para o Pós-MVP** | Mantidos fora do MVP e priorizados para o backlog **Pós-MVP**: (i) módulo/departamento de documentos e arquivos de contratação; e (ii) integração com o sistema de registro de ponto dos empregados ([CAR-09](../../visao-produto/solucao-proposta.md#car-09)) (`00:08:59`). |

---

## 4. Gravação e Links

* **Registro:** Sessão gravada com transcrição e anotações automáticas (Gemini), revisadas para esta ata em `02/12/2026`.
* **Errata da transcrição automática:** O registro automático gerou grafias aproximadas para nomes e termos do projeto (`Cascatáilo` → **Cascata Ágil**; `OC Finance` / `OC Arquitetura e Engenharia` → **DUOC Finance** / **DUOC Arquitetura e Engenharia**; `maria beatriz` → **Maria Beatryz**; `pós-MPP` → **Pós-MVP**; `diários` → **diárias**), corrigidas nesta ata oficial.
* **Artefatos Relacionados:**
    * [Cronograma e Detalhamento de Ciclos](../../metodologia/cronograma.md)
    * [Entrega 4 — Validação e Entrega Final (PC4)](../../entregas/entrega-4.md)
    * [Ata da Reunião 08 — Homologação dos Incrementos 1 e 2](reuniao-08.md)
    * [Definition of Done (DoD)](../../mvp/dod.md) e [Issue #213](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/213)

---

## 5. Ações Futuras (Action Items)

| Ação Determinada | Responsável | Prazo | Status |
| :--- | :--- | :---: | :---: |
| **Iniciar fase Pós-MVP** após a conclusão da homologação dos Incrementos 1, 2 e 3 (incluindo priorização de documentos de contratação e integração com ponto) | Equipe Cascata Ágil | Pós-Entrega MVP | Planejado |
| **Consolidar evidências finais e Termo de Aceite** na Entrega 4 (PC4) | Equipe Cascata Ágil | 01/12/2026 – 03/12/2026 | Em andamento |

---

## Histórico de Versão

| Versão | Data | Descrição | Autor(es) | Revisor(es) |
| :---: | :---: | :--- | :--- | :--- |
| `0.1` | 30/11/2026 | Criação do roteiro preparatório e ata em rascunho para condução da sessão UAT do Incremento 3 e Cutover (Issue #213). | Matheus Ribeiro Szervinsk | — |
| `1.0` | 02/12/2026 | Consolidação oficial da Ata da Reunião 09 após realização da sessão de homologação final dos Incrementos 1, 2 e 3 em 01/12/2026 com a cliente Maria Beatryz, com minutagem, decisões D1–D2, parecer UAT e encaminhamento ao Pós-MVP. | Eric Araújo | — |
