# SEE7VEN — Portfólio de Gustavo Santos (v4 — sala ilustrada + desktop OS)

Rebuild do zero no formato sala ilustrada + desktop OS
(thamireslopes.com/site-index), adaptada ao Gustavo e à identidade SEE7VEN.
A v3 foi preservada em `../portfolio-v3-backup/`.

- **Site ao vivo:** https://seeven-portfolio.vercel.app/
- **Projeto Vercel:** `seeven-portfolio` (prj_leaZjwCJNP4E5o4Jlwv9S5f7PlH2)
- **Deploy:** direto por upload de arquivos (sem Git — a criação de
  repositório pelo GitHub App é bloqueada com 403). Arquivos subidos sem
  prefixo `src/` (o projeto usa `src` como root; com prefixo, o deploy
  vira `src/src/...` e o site dá 404 — foi o que aconteceu nas duas
  primeiras tentativas desta versão e foi corrigido).

## v4 — como é (igual a ela, adaptado a ele)

1. **A página É a sala, em tela cheia** — sem header, sem seção de
   introdução, sem rolagem. Uma ilustração detalhada e cheia
   (`img/sala-seeven.webp`, 2048px original em
   `../sala-seeven-v4-2048.webp`, versão 1024px publicada por limite de
   tamanho de upload): mesa de frente, computador retrô com gato dormindo
   no monitor, estante com livros e plantas, estrela de neon, mural de
   polaroids, relógio, luminária de lava, fones, rádio, telefone retrô,
   caneca. Hotspots HTML sobre cada objeto + barra de status que narra
   cada ação. Relógio analógico/digital em HTML sobre o relógio da imagem,
   com a hora real, segundo a segundo.
2. **Computador**: botão "Ligar o computador" → janela de boas-vindas
   DENTRO do monitor ("Como você se chama?") → boot do SEE7VEN OS
   (tela preta, BIOS, barra de progresso ~3–4 s, botão "Pular") → zoom
   para o desktop. Boot à prova de travamento: nunca aparece no
   carregamento da página, "Pular" ligado no carregamento do script,
   fallback de 6 s, `[hidden]{display:none !important}` no CSS.
3. **Desktop SEE7VEN OS**: papel de parede em grade, ícones à esquerda
   (Portfólio, Projetos, Sobre mim, Galeria, Currículo, Contato, Jogos,
   Música, Paint), barra de tarefas com Iniciar, som, "Voltar para a
   sala" e relógio. Janelas com minimizar/maximizar/fechar/arrastar.
   Menu Iniciar com PROGRAMAS e MEU TRABALHO e rodapé "SEE7VEN OS".
   Na primeira entrada abrem competencias.txt, ferramentas.txt e o
   pôster do SindPetshop-SP. Janelas persistem ao voltar para a sala.
4. **Apps**: Portfólio, Projetos (10, com filtros e detalhe, prévias
   `img/projeto-*.webp` reutilizadas da v3), Sobre mim, Galeria (pastas
   por projeto + fotos do visitante só no navegador), Currículo
   (janela estilo Word + PDF para baixar), Contato, Recados (só no
   navegador, estado vazio — sem depoimentos inventados), Música
   (SEE7VEN FM, lo-fi generativo via WebAudio), Jogos (cobrinha, jogo
   da velha, memória), Paint, Webcam (só com permissão).
5. **Idiomas**: PT/EN no canto superior direito.

## Regras de conteúdo respeitadas

Sem formação inventada (nenhuma seção de educação), InDesign não listado
como ferramenta, SindPetshop-SP vago (sem datas/"atual"), sem
números/métricas, sem personagens, sem depoimentos inventados.

## Arquivos

- `index.html` — sala + boot + desktop
- `style.css` — visual SEE7VEN (preto/branco + laranja)
- `script.js` — relógio real, hotspots, boot, gerenciador de janelas e apps
- `img/sala-seeven.webp` — ilustração da sala (v4)
- `img/projeto-*.webp` — prévias dos 10 projetos (v3, reutilizadas)
- `curriculo-gustavo-santos.pdf` — currículo ATS
