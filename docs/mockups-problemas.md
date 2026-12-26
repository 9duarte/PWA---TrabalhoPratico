# Problemas encontrados nos mockups

Análise dos 42 ecrãs de [New Project.bmpr](mockups/New%20Project.bmpr) face ao enunciado.

### 1.1 Contrariam o enunciado

| Ecrã                   | Problema                                                                    | Correção                                                                |
| ---------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Login por QR           | É o dispositivo **novo** que mostra o QR                                    | A sessão **já autenticada** gera o código; o novo lê-o                  |
| Percursos (telemóvel)  | Misturam salas e pontos como paragens                                       | Um percurso é uma sequência só de **pontos de interesse**               |
| Página do ponto        | Não há "Marcar como visitado"                                               | Adicionar: o registo tem de ser uma ação explícita                      |
| Página do ponto        | Faltam galeria, vídeo, documentos e os 2 modelos                            | Desenhar os dois modelos                                                |
| Todos                  | Não há tema claro/escuro                                                    | Botão no cabeçalho (backoffice e guia)                                  |
| Listagens              | Faltam paginação, filtros e ordenação                                       | Componente de tabela comum; pontos filtram por sala, categoria e estado |
| Listagens              | Falta "Remover" em pontos, percursos, desafios e produtos                   | Adicionar, com confirmação e as [regras de negócio](regras-negocio.md)  |
| Dashboard              | Sem filtro de datas, agrupamento nem total de respostas                     | Adicionar                                                               |
| Conversas              | Só há a lista, não se consegue responder                                    | Ecrã de conversa                                                        |
| Satisfação, Encomendas | Faltam filtros por data e classificação/estado; "Consultar" não tem detalhe | Adicionar                                                               |
| Todos                  | Nenhuma notificação                                                         | Toasts: mensagem nova, encomenda nova, encomenda pronta                 |
| Backoffice             | Só existe a visão do Administrador                                          | Menu e botões por perfil (ver README)                                   |

### 1.2 Mal pensado ou incoerente

- **"Perfil" na barra do telemóvel:** o visitante não tem conta. Passa a "A minha visita" e "Mais".
- **Não se chega** ao leitor QR, loja, carrinho, chat, encomendas, avaliação nem distinções pela navegação.
- **Não há "Iniciar visita"**, que é o momento em que nasce a sessão do visitante.
- **"+ Novo"** em encomendas, conversas, satisfação e pedidos de acesso não faz sentido.
- **Desafio:** falta o botão Guardar e o campo Estado; a Pontuação está abaixo dos botões.
- **Percurso:** a lista mostra Estado, o formulário não o tem.
- **Resultado do desafio:** mostra "Explicação", que não existe no formulário. Acrescentar o campo (opcional).
- **Leitor QR:** pede um código manual que o backoffice não gera. Cada ponto passa a ter um código curto.
- **QR do ponto:** o URL usa o título (`historia-museu`); mudar o título partiria os QR impressos. Usar o código fixo. Este ecrã não precisa de Guardar.
- **Ponto:** "Galeria / documentos PDF" num só campo (separar); vídeo único (permitir vários links).
- **Layouts:** não se percebe se é global ou por ponto, nem como se publica. Fica **por ponto**, publicado com o ponto.
- **Detalhe de encomenda:** três formas de mudar o estado. Fica um botão com o passo seguinte.
- **Login:** falta "Entrar com QR" e o formulário de registo. "Esqueceu-se da password?" sai.
- **Último ecrã do telemóvel:** junta chat e resumo. Separar; o resumo lista pontos e desafios.
- **Dados:** preços diferentes entre backoffice e telemóvel (18 € / 12 €), encomenda #128 com total 24,50 € e um artigo de 18 €, percurso de "6 pontos" com 4 paragens, `#128` contra `#MN-0128`.

### 1.3 Ecrãs em falta (acrescentar no Balsamiq, entram no relatório)

Registo, gerar QR de login, conversa, menu "Mais", detalhe de produto, os dois modelos de ponto, toast, confirmação de eliminação, offline.
