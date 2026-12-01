# Reunião 09 — Roteiro e Ata de Homologação Final (UAT · Incrementos 3 e 4)

> **Status do Documento:** **Rascunho / Roteiro Preparatório (Pendente de Realização com a Cliente)**
>
> Este documento consolida o roteiro de validação sociotécnica para a sessão de homologação do **Incremento 3** e encerramento do **Cutover**, devendo ser preenchido e assinado após a apresentação real à cliente **Maria Beatryz (DUOC Engenharia)**.

---

## 1. Informações da Sessão (A Preencher na Realização)

- **Data prevista:** 30/11/2026 – 01/12/2026
- **Condução:** Eric Araújo (PO) e Equipe Cascata Ágil
- **Cliente avaliadora:** Maria Beatryz (DUOC Arquitetura e Engenharia)
- **Ambiente de demonstração:** Frontend React + API NestJS + Banco PostgreSQL (Supabase)
- **Perfis utilizados na demonstração:** `ADMIN_SISTEMA`, `ADMIN_FINANCEIRO`, `GESTOR_OBRAS`, `TECNICO_CAMPO`

---

## 2. Roteiro de Validação por Fluxo (Incremento 3 & Cutover)

### Bloco A — Primeiro Acesso, Recuperação e Perfis RBAC (`RF14`, `RF17`, `RF15`, `RF16`)
- [ ] **Recuperação de credenciais (`RF17`):** solicitar link por e-mail/CPF na tela de login, colar o link/código gerado (validade 30 min, uso único) e redefinir a senha.
- [ ] **Segregação de perfis (`RF14`):** validar a Visão Geral personalizada do `TECNICO_CAMPO`, o menu reduzido por perfil e o bloqueio `403` fora de alçada.
- [ ] **Trilha de Auditoria e Exportação (`RF15`, `RF16`):** filtrar eventos na tela `/auditoria` por período/usuário/módulo, inspecionar detalhe imutável e exportar **CSV** / **JSON**.

### Bloco B — Contratos, Rateio e Indicadores (`RF09`–`RF11`, `RF33`, `RF37`, `RF38`)
- [ ] **Gestão de Contratos (`RF33`, `RF37`, `RF38`):** cadastrar/editar contrato de obra, vincular alocações e registrar aditivo.
- [ ] **Rateio de Custos (`RF09`, `RF10`):** distribuir custos entre contratos validando soma de 100%.
- [ ] **Dashboard Gerencial (`RF11`):** conferir indicadores consolidados de colaboradores ativos, pendências, obras e custos por contrato.

### Bloco C — Diárias, Adiantamentos, Fechamento e Estorno (`RF05`, `RF06`, `RF21`, `RF27`–`RF29`)
- [ ] **Valores por Cargo e Presenças (`RF27`):** ajustar valor de diária por cargo e confirmar presença na 2ª quinzena de Novembro/2026.
- [ ] **Adiantamentos e Notificações (`RF28`, `RF29`):** solicitar/deliberar adiantamento, conferir notificações e vincular abatimento ao fechamento.
- [ ] **Motor de Fechamento e Estorno (`RF05`, `RF06`, `RF21`):** gerar prévia quinzenal com memória de cálculo, homologar o lote e demonstrar estorno auditável com justificativa formal.

---

## 3. Registro de Decisões e Apontamentos da Cliente

| ID | Fluxo Avaliado | Parecer da Cliente | Ajustes Solicitados / Observações |
| :--- | :--- | :---: | :--- |
| `UAT-01` | Recuperação de Acesso e RBAC (`RF14`, `RF17`) | *A realizar* | — |
| `UAT-02` | Trilha de Auditoria e Exportação (`RF15`, `RF16`) | *A realizar* | — |
| `UAT-03` | Contratos, Rateio e Dashboard (`RF09`–`RF11`, `RF33`, `RF37`, `RF38`) | *A realizar* | — |
| `UAT-04` | Diárias, Adiantamentos, Fechamento e Estorno (`RF05`, `RF06`, `RF21`, `RF27`–`RF29`) | *A realizar* | — |

---

## 4. Encaminhamento
- Após a realização da sessão presencial/remota com **Maria Beatryz**, substituir os campos *"A realizar"* pelo resultado efetivo (*Aprovado* / *Aprovado com ressalvas*) e atualizar o status do Incremento 3 em [Definition of Done (DoD)](../../mvp/dod.md#incremento-3) e a [Issue #213](https://github.com/mdsreq-fga-unb/REQ-2026.2-T01-DUOC-Finance/issues/213).

---

## Histórico de Versão

| Versão | Data | Descrição | Autor(es) | Revisor(es) |
| :---: | :---: | :--- | :--- | :--- |
| `0.1` | 30/11/2026 | Criação do roteiro preparatório e ata em rascunho para condução da sessão UAT do Incremento 3 e Cutover (Issue #213). | Matheus Ribeiro Szervinsk | — |
