# Tarefas

Cada um faz o backend, o frontend, os testes e o Swagger das suas áreas. Marcar com `[x]` quando estiver em `develop`.

## Juntos (dia 1)

- [x] Base do projeto, branches e schema da base de dados
- [ ] Adicionar o Diogo como colaborador no GitHub
- [ ] Cada um: `.env`, MySQL a correr e `npm run db:migrate`
- [ ] Criar contas TiDB Cloud, Upstash e Vercel
- [ ] Primeiro deploy na Vercel; confirmar que aceita commits dos dois
- [ ] Provar no URL publicado: migrações no TiDB, cookies e Socket.IO
- [ ] Escolher museu (real ou fictício) e biblioteca de interface

## Duarte: identidade, conteúdo e visita

### Dia 2: autenticação e contas

- [x] Hash de passwords, login, logout, sessão JWT em cookie com expiração
- [x] Middleware `requireRole` (Admin, Gestor, Utilizador)
- [x] Contexto de sessão e rotas protegidas no cliente
- [x] Registo (fica pendente) e aprovação/rejeição pelo Admin
- [x] Gestão de funcionários (criar, perfil, desativar; proteger o último Admin)
- [x] Meu perfil e alteração de password (terminar outras sessões)

### Dias 3-4: pontos de interesse

- [x] CRUD de pontos com código fixo, categoria e estado
- [x] Publicar/despublicar; Utilizador só mexe em rascunhos
- [x] Imagem, galeria, PDFs e links de vídeo (`formidable`, máx. 4 MB)
- [x] Listagem com paginação, pesquisa, filtros (sala, categoria, estado) e ordenação
- [x] QR do ponto: gerar, descarregar, copiar ligação
- [x] Regras de eliminação de pontos

### Dias 5-6: visita

- [x] Sessão de visitante ("Iniciar visita", 24 h)
- [x] Lista de pontos e página pública `/p/:code`
- [x] Leitor QR e introdução manual do código
- [x] "Marcar como visitado" (sem duplicar) e progresso

### Dia 7: gamificação

- [x] CRUD de desafios (2 a 4 opções, uma certa, explicação opcional)
- [x] Responder: validação na API, só a primeira resposta conta
- [x] Pontuação e distinção ao concluir o percurso
- [x] Bloquear/arquivar desafios já respondidos

### Dias 8-9: tempo real

- [x] Socket.IO (servidor e cliente)
- [x] Chat do visitante e respostas da equipa, com histórico
- [x] Componente de toast e aviso de mensagem nova

### Dia 10

- [x] Login por QR (uso único, 60 s; gerado pela sessão autenticada)
- [x] "A minha visita": resumo, pontos, desafios, pontuação

### Testes obrigatórios

- [x] Autenticação e permissões
- [x] Visitantes não veem rascunhos
- [x] Pontuação sem duplicação

## Diogo: espaço, gestão e loja

### Dia 2: base visual

- [x] Layout do backoffice (menu por perfil) e do guia (barra inferior)
- [x] Tema claro/escuro com `useContext`, preferência guardada
- [x] Componente de tabela: paginação, pesquisa, filtros, ordenação
- [x] Confirmação de eliminação, carregamento e erros

### Dias 3-4: museu, salas, percursos

- [x] Dados do museu e imagem de apresentação
- [x] CRUD de salas e regras de eliminação/despublicação
- [x] CRUD de percursos com ordenação dos pontos, duração e estado
- [x] Regras de percursos (arquivar, conclusões mantidas)

### Dias 5-6: modelos e guia

- [x] Dois modelos de apresentação (destaque; lado a lado)
- [x] Ordem e visibilidade das secções, com pré-visualização
- [x] Guia: museu, salas, percursos
- [x] Formulário de satisfação (uma por sessão) e consulta com filtros

### Dia 7: loja

- [x] CRUD de produtos com stock e estado
- [ ] Guia: lista, pesquisa, detalhe e carrinho (contexto + localStorage)

### Dias 8-9: encomendas

- [ ] Finalizar com nome e email; pagamento simulado
- [ ] Preço e stock validados na API, numa transação
- [ ] Backoffice: filtros por data e estado; confirmada → pronta → entregue
- [ ] As minhas encomendas
- [ ] Notificações: encomenda nova e encomenda pronta (usa o tempo real do Duarte)

### Dia 10

- [ ] Dashboard: totais, média de satisfação, gráfico e filtro por datas
- [ ] PWA: manifest, ícones, service worker, página offline
- [ ] SEO: títulos e meta descrições
- [ ] Dados de demonstração (1 museu, 3 salas, 6 pontos, 2 percursos, 4 desafios, 4 produtos, contas por perfil, histórico), com fontes das imagens

### Testes obrigatórios

- [ ] Encomendas e stock, incluindo duas compras em simultâneo

## Juntos (dia 11)

- [ ] Testes em falta e fluxos principais em desktop e telemóvel
- [ ] Lighthouse; instalação confirmada em DevTools → Application
- [ ] Deploy final
- [ ] Dump SQL e instruções testadas numa base vazia
- [ ] Atualizar mockups (registo, QR de login, conversa, "Mais", produto, modelos, toast, confirmação, offline)
- [ ] Relatório com contribuições individuais e fontes (incluindo o Claude)
- [ ] `develop` → `main`

## Dependências

- O Diogo entrega layouts e tabela no dia 2.
- O Duarte entrega autenticação no dia 2 e pontos antes dos percursos (dia 4).
- As notificações de encomenda dependem do tempo real (dia 8).
