# Plataforma de visita a um museu

Trabalho prático de Programação Web Avançada (CTeSP DWDM, ESTG, 2026/27), de Duarte e Diogo.

Solução web para um museu gerir os seus conteúdos (**backoffice**) e disponibilizar um **guia digital** aos visitantes, adaptado a telemóvel: salas e peças por código QR, percursos, desafios, avaliação da visita, chat de apoio e loja com levantamento no museu.

## Documentos

- [Tarefas e divisão do trabalho](docs/TAREFAS.md)
- [Regras de negócio](docs/regras-negocio.md)
- [Problemas encontrados nos mockups](docs/mockups-problemas.md)
- [Mockups (Balsamiq)](docs/mockups/)

## Âmbito

**Inclui:** tema claro/escuro; autenticação com perfis e login por QR; gestão do museu, salas, pontos de interesse e ficheiros; percursos e dois modelos de apresentação; guia com progresso, desafios e distinção por percurso; formulário de satisfação; loja com pagamento simulado; chat e notificações; dashboard; PWA; Swagger; testes; publicação na Vercel.

**Não inclui:** vários idiomas, mapa interativo, audioguia, exposição em destaque, distâncias entre pontos, conquistas variadas, atividade recente, recuperação de password, gestão de categorias e cancelamento de encomendas.

**Só se sobrar tempo:** notificações do sistema (Web Push), email da encomenda, conteúdos visitados disponíveis offline.

## Perfis

| Área                                        | Admin     | Gestor    | Utilizador               | Visitante      |
| ------------------------------------------- | --------- | --------- | ------------------------ | -------------- |
| Contas e pedidos de acesso                  | sim       |           |                          |                |
| Dados do museu                              | sim       |           |                          | ver            |
| Salas, pontos, percursos, desafios, layouts | tudo      | tudo      | criar e editar rascunhos | ver publicados |
| Publicar / despublicar                      | sim       | sim       |                          |                |
| Produtos                                    | tudo      | tudo      |                          | ver publicados |
| Encomendas                                  | sim       | sim       |                          | as suas        |
| Satisfação e dashboard                      | sim       | sim       |                          | responder      |
| Chat                                        | responder | responder | responder                | a sua conversa |

As permissões são verificadas na API.

## Tecnologias

TypeScript em tudo. **API:** Node.js, Express (MVC), Prisma, MySQL, Zod, Swagger. **Cliente:** React, Vite, React Router, Tailwind CSS. **Testes:** Vitest, React Testing Library, Supertest.

## Como correr

Requisitos: Node.js 22.12 ou superior e MySQL 8 (o WAMP serve: arrancar o serviço antes).

```bash
npm install
cp server/.env.example server/.env   # ajustar utilizador e password do MySQL
npm run db:generate
npm run db:migrate                   # cria a base de dados e as tabelas
npm run db:users -w server           # contas admin, gestor e utilizador (password: SEED_PASSWORD)
npm run db:demo -w server            # ou: contas e um museu de demonstração completo (só com a base vazia)
npm run dev                          # API em :3000, cliente em :5173
```

A documentação da API fica em <http://localhost:3000/api/docs>.

| Comando             | Para quê                        |
| ------------------- | ------------------------------- |
| `npm test`          | testes do servidor e do cliente |
| `npm run typecheck` | verificação de tipos            |
| `npm run lint`      | ESLint                          |
| `npm run format`    | Prettier                        |
| `npm run build`     | compilação para produção        |

## Estrutura

```
server/
  prisma/          schema e migrações
  src/
    models/        acesso aos dados (Prisma)
    controllers/   pedidos e respostas
    routes/        caminhos da API
    services/      regras de negócio
    middleware/    erros, autenticação, permissões
    sockets/       tempo real
    docs/          OpenAPI
  tests/
client/
  src/
    pages/guide/        guia do visitante
    pages/backoffice/   backoffice (tudo em /admin, exceto login e registo)
    components/ contexts/ hooks/ api/
  tests/
docs/
```

## Git

`main` (só código concluído) ← `develop` ← `duarte` e `diogo`.

1. Trabalhar apenas na própria branch.
2. Antes de entregar: `git pull origin develop` e correr `npm run lint`, `npm run typecheck` e `npm test`.
3. Abrir um Pull Request para `develop`; o outro revê.
4. Integrar pelo menos uma vez por dia.
5. Mudanças ao `schema.prisma`: avisar o colega e integrar logo, uma migração de cada vez.
6. O ficheiro `.bmpr` é binário: só uma pessoa o edita de cada vez.
