# Cerne - Gateway Nacional (Web Documentation & Portal)

O **Gateway Nacional Web** é o portal institucional e documentação viva do ecossistema CerneBR. Construído com tecnologias modernas para garantir uma Developer Experience (DX) excepcional e performance máxima na entrega da documentação de nossas APIs.

## Identidade e Design System

A interface foi projetada para refletir um padrão corporativo e "Dev-First" premium:

- **Tema Base**: Obsidian (`#050505`) para conforto visual prolongado e foco.
- **Destaques**: Neon Green para ações primárias, estados de sucesso e selos de validação.
- **Tipografia**:
  - **Space Grotesk**: Para títulos, subtítulos e legibilidade impecável nas páginas de apresentação.
  - **JetBrains Mono**: Exclusiva para blocos de código, JSON payloads e detalhamento técnico das requisições.

## Setup e Execução

O projeto é desenvolvido com **Next.js** (App Router) e estilizado com **Tailwind CSS**.

### Pré-requisitos

- Node.js (v18+)
- npm, yarn ou pnpm

### Rodando Localmente

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

O portal de documentação e playground estarão acessíveis em [http://localhost:3000](http://localhost:3000).

## Pipeline de Qualidade e Testes

A codebase é rigorosamente mantida por uma esteira de integração contínua (CI) local, acionada manualmente ou interceptada via hooks de pré-commit (`Husky` + `lint-staged`). Os comandos disponíveis para os desenvolvedores são:

- **Formatação Automática**:

  ```bash
  npm run format
  ```

  Alinha e padroniza o código utilizando **Prettier**, assegurando a integridade estética e style guide corporativo do repositório em cada arquivo.

- **Linting Estrito**:

  ```bash
  npm run lint
  ```

  Verifica problemas de tipagem com TypeScript, regras sintáticas do **ESLint** e adesão às best-practices oficiais do Next.js.

- **Testes Unitários e E2E**:
  ```bash
  npm run test
  ```
  Executa rapidamente a suíte de testes unitários através do **Vitest**. Cenários de E2E (End-to-End) e testes interativos de regressão visual são orquestrados através do **Playwright** (`npx playwright test`).

---

> [!IMPORTANT]
> Visite a versão oficial e interativa do portal em produção: [https://cernebr.dev.br](https://cernebr.dev.br)
