# Ata da Reunião 08 — Sessão de Homologação dos Incrementos 1 e 2

* **Data:** 22/11/2026 (às 14h15, horário de Brasília; transcrição registrada por 12min43s)
* **Natureza:** Sessão síncrona via Google Meet (com gravação e transcrição automática), com a cliente parceira, de homologação conjunta dos Incrementos 1 e 2
* **Participantes:** Matheus Ribeiro Szervinsk (condução da demonstração), Eric Araújo, Paulo Nery (identificado na transcrição automática como "Paulo Lobo") e a cliente Maria Beatryz Vieira de Sousa (Auxiliar-Administradora da DUOC Arquitetura e Engenharia)
* **Objetivo:** Homologar com a cliente, em uma única sessão, as funcionalidades construídas nos Incrementos 1 (Cadastro, Autenticação e RBAC) e 2 (Lançamentos, RVT e Reembolsos), encerrar formalmente o Ciclo 2 e iniciar o Incremento 3.

---

## 1. Pauta

1. Demonstração do sistema de autenticação com os quatro perfis de acesso.
2. Demonstração da gestão de colaboradores e das visões de cada perfil (Incremento 1).
3. Demonstração da homologação de apontamentos de obra e da gestão de reembolsos (Incremento 2).
4. Acompanhamento do cronograma, da documentação e do início do Incremento 3.
5. Alinhamentos técnicos sobre a conexão com o banco de dados e o deploy em ambiente em nuvem.

---

## 2. Resumo Executivo e Discussões

* **Autenticação e perfis de acesso (`00:00:00`):** Matheus Ribeiro Szervinsk apresentou o sistema de autenticação estruturado em quatro perfis (administrador do sistema, administrador financeiro, gestor de obras e técnico de campo), cada um com navegação e funcionalidades próprias. O administrador do sistema gerencia perfis e contas de acesso.
* **Gestão de colaboradores — Incremento 1 (`00:01:20`):** Demonstração, no perfil de administrador financeiro, do cadastro e da edição de colaboradores (dados pessoais, CPF, CNPJ, regime CLT ou PJ, cargo e dados bancários como chave PIX e conta), do afastamento por férias ou desligamento com justificativa, da aprovação de RVT e da solicitação e administração de reembolsos.
* **Gestor de obras e técnico de campo — Incremento 2 (`00:03:24`):** Demonstração da homologação ou rejeição de apontamentos e da gestão de reembolsos pelo gestor de obras, e da visão do técnico de campo para gerar novos apontamentos, acompanhar o histórico (enviado para homologação, homologado pela supervisão) e solicitar reembolsos.
* **Escopo construído e próximos passos (`00:05:34`):** A equipe sintetizou o que foi construído até aqui (modelagem do banco de dados, gerenciamento de perfis e RBAC, integrações, regras, homologação de apontamentos, RVT e prestação de contas) e os itens seguintes do Incremento 3: rateio por contrato, indicadores e trilha de auditoria.
* **Acompanhamento do cronograma (`00:06:52`):** Eric Araújo registrou que não havia dúvidas ou pendências apontadas pela cliente até o momento. Foi apresentado o [Detalhamento de Ciclos e Semanas no Cronograma](../../metodologia/detalhamento-ciclos.md#visao-consolidada-dos-ciclos-rad), com o Ciclo 1 encerrado e o Ciclo 2 em ajuste de fechamento, e informado o início do Incremento 3 (motor financeiro e reembolsos) na mesma semana, com validação prevista para o final do período (`00:07:52`).
* **Concordância da equipe (`00:08:52`):** Paulo e Eric Araújo manifestaram concordância sem novos apontamentos. Um formulário complementar poderá ser aplicado à cliente para coletar eventuais pontos não percebidos na sessão.
* **Conexão com o banco de dados e deploy (`00:10:01`):** Foi identificado que o acesso ao banco estava ocorrendo por conexão local em cada ambiente. Paulo orientou a configuração do arquivo de ambiente do backend para o banco PostgreSQL (Supabase), com a substituição do caractere `@` por `%40` na senha da string de conexão para evitar falha de autenticação. O deploy em nuvem aguarda a liberação do repositório (`00:11:03`).

---

## 3. Decisões Tomadas

| ID | Decisão | Impacto nos Artefatos |
| :---: | :--- | :--- |
| **D1** | Adotar quatro perfis de acesso no sistema: administrador do sistema, administrador financeiro, gestor de obras e técnico de campo. | Consistência com a matriz RBAC do [Catálogo de Requisitos](../../requisitos/index.md) e com o [Incremento 1](../../metodologia/detalhamento-ciclos.md#semana-10). |
| **D2** | Considerar homologadas, em sessão única, as funcionalidades dos Incrementos 1 e 2 demonstradas, sem dúvidas ou pendências apontadas pela cliente até o momento. | Atualização do [Cronograma](../../metodologia/cronograma.md): Ciclo 1 e Ciclo 2 concluídos em 22/11/2026. |
| **D3** | Iniciar o Incremento 3 (motor financeiro e reembolsos) na mesma semana, com validação com a cliente prevista para o final do período. | [Semana 12 — Ciclo 3](../../metodologia/detalhamento-ciclos.md#semana-12) em andamento. |

---

## 4. Gravação e Links

* **Registro:** Sessão gravada via Google Meet, com transcrição e anotações automáticas (Gemini) revisadas para esta ata.
* **Artefatos Relacionados:**
  * [Cronograma e Detalhamento de Ciclos & Semanas](../../metodologia/cronograma.md)
  * [Ata da Reunião 06 — Validação do Protótipo no Figma](reuniao-06.md)
  * [Ata da Reunião 07 — Gravação da Entrega 3 (PC3)](reuniao-07.md)
  * [DoR](../../mvp/dor.md) e [DoD](../../mvp/dod.md)

---

## 5. Ações Futuras (Action Items)

| Ação | Responsável | Prazo | Status |
| :--- | :--- | :---: | :---: |
| Apresentar à cliente, com mais calma e conforme a documentação, as funcionalidades do sistema | Eric Araújo | A definir | Planejado |
| Aplicar formulário complementar de feedback à cliente | Matheus Ribeiro Szervinsk | A definir | Planejado |
| Adicionar o arquivo de ambiente do Supabase na pasta do backend e incluir as credenciais de acesso ao banco | Equipe Cascata Ágil | A definir | Planejado |
| Atualizar a senha de conexão substituindo `@` por `%40` | Equipe Cascata Ágil | A definir | Planejado |
| Conectar o banco ao ambiente em nuvem e realizar o deploy para acesso remoto, após a liberação do repositório | Equipe Cascata Ágil | A definir | Planejado |
| Realizar a sessão de homologação do Incremento 3 (UAT) com a cliente | Eric Araújo e Maria Beatryz | 30/11/2026 | Planejado |

---

## Histórico de Versão

| Versão | Data | Descrição | Autor(es) | Revisor(es) |
| :---: | :---: | :--- | :--- | :--- |
| `1.0` | 29/11/2026 | Registro formal da Ata da Reunião 08 (sessão de homologação conjunta dos Incrementos 1 e 2, realizada em 22/11/2026), elaborada a partir da transcrição e das anotações automáticas da sessão. | Eric Araújo | Equipe Cascata Ágil |
