# Regras de negócio

Aceites como base. Ao mudar uma regra, atualizar este ficheiro e o respetivo teste.
Princípio: **o que tem histórico não se apaga, arquiva-se** (sai do guia, mantém-se nas estatísticas).

| Se…                                          | Então…                                                                       |
| -------------------------------------------- | ---------------------------------------------------------------------------- |
| Apagar sala com pontos                       | Bloqueado; mover os pontos primeiro                                          |
| Despublicar sala                             | Os seus pontos deixam de ser visíveis; percurso que fique vazio: rascunho    |
| Publicar percurso sem pontos visíveis        | Bloqueado; precisa de um ponto publicado numa sala publicada                 |
| Apagar ponto que está num percurso           | Bloqueado; retirar do percurso primeiro                                      |
| Apagar ponto com visitas ou respostas        | Arquivado; o QR mostra "peça indisponível"                                   |
| Apagar ponto sem histórico                   | Apaga também ficheiros e desafios                                            |
| Despublicar ponto de um percurso             | Deixa de contar para o progresso; se o percurso ficar vazio, é despublicado  |
| Apagar percurso                              | Com conclusões ou sessões ativas: arquivado. Senão: apagado; os pontos ficam |
| Mudar um percurso já concluído               | A distinção mantém-se; quem está a meio é recalculado                        |
| Editar desafio já respondido                 | Pergunta, opções, resposta e pontos ficam bloqueados; arquivar e criar outro |
| Apagar desafio respondido                    | Arquivado; os pontos ganhos mantêm-se                                        |
| Concluir percurso                            | Todos os pontos publicados visitados e desafios respondidos (certos ou não)  |
| Visitar um ponto antes de iniciar o percurso | Conta para o progresso                                                       |
| Apagar produto com encomendas                | Arquivado; a encomenda guarda nome e preço                                   |
| Stock a zero                                 | Visível como "Esgotado"                                                      |
| Preço muda com o produto no carrinho         | O servidor recalcula e avisa antes de confirmar                              |
| Estados da encomenda                         | Só avançam: confirmada → pronta → entregue                                   |
| Rejeitar um pedido de acesso                 | O pedido é apagado (nunca chegou a ser conta); o nome fica livre             |
| "Apagar" uma conta                           | Só desativar; as sessões terminam logo                                       |
| Desativar-se a si próprio ou o último Admin  | Bloqueado                                                                    |
| Utilizador quer alterar conteúdo publicado   | Não pode; só edita rascunhos (o mais simples e fiel ao enunciado)            |
| Sessão de visitante expira (24 h)            | Os dados ficam para as estatísticas; o visitante começa outra                |
| Responder a uma visita já terminada          | Bloqueado; a conversa fica só para consulta                                  |
| Avaliação                                    | Uma por sessão, não se edita                                                 |

Cada regra deve ter um teste. As eliminações ficam em `server/src/services/deletion.ts`.
