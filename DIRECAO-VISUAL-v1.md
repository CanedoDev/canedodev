# CanedoDev · direção visual v1

**Estado:** prévia para revisão do Enzo. Abra `index.html` no navegador e mantenha a pasta `assets/` ao lado. A página funciona localmente sem instalação. Os links de contato e dos projetos externos usam internet.

## Estrutura e decisões

- **Abertura:** Enzo Canedo em primeiro plano, com identificação de desenvolvedor full stack, CTA **Ver sistemas** e um esquema técnico de um projeto real para situar o público.
- **Sistemas:** três cartões lado a lado no desktop, na ordem MCLog ERP → ERP Canedo → Sistema de Delivery. Cada um traz problema, tecnologias, arquitetura, papel do Enzo e a melhor evidência disponível. O Delivery usa a árvore de código e o estado **Em desenvolvimento**.
- **Sites:** La Bella Pizza e Matheus Garcia abaixo dos sistemas, com vídeo ou imagem do trabalho e link para visitar.
- **Encerramento:** e-mail profissional, LinkedIn e GitHub. No celular, o conteúdo empilha na mesma ordem e mantém a navegação por âncoras.
- **Composição:** fundo papel `#F5F4EE`, texto quase preto `#171915` e azul cobalto `#203EC5` nos elementos de ação e no diagrama. Bricolage Grotesque na leitura e nos títulos; IBM Plex Mono para rótulos e nomes técnicos. Vídeos com controles nativos, carregados ao acionar. Movimento restrito à navegação suave e aos estados de foco e hover, com suporte a movimento reduzido.

## Fonte, recorte, função e adaptação

| Fonte | Recorte | Função | Adaptação |
| --- | --- | --- | --- |
| Briefing do Enzo repassado pela Central Canedo | Ordem dos sistemas e uso em candidaturas | Encontrar evidências técnicas rapidamente | Abertura curta, três sistemas em paralelo e seleção web abaixo |
| [Índice de projetos de Simon Willison](https://github.com/simonw/simonw/blob/main/releases.md) | Nome, descrição breve e evidência próxima | Facilitar a comparação | Cartões com campos técnicos constantes e links com nomes explícitos |
| [README do MCLog ERP](https://github.com/CanedoDev/mclog-erp) | Arquitetura e papel do Enzo | Sustentar as afirmações da abertura | Diagrama próprio e descrição das responsabilidades no cartão |
| Arquivos do ERP Canedo e relatório de interface na pasta compartilhada | React, Express, Prisma e MySQL | Descrever o sistema próprio | Caso com dois eixos: operação e arquitetura |
| [Repositório Delivery System](https://github.com/CanedoDev/delivery-system) | Separação entre `client/` e `server/` | Mostrar o que já está disponível para leitura | Painel de estrutura e link para o código em andamento |
| Vídeos de case fornecidos e páginas de [La Bella](https://pizzarialabellapetropolis.com.br/) e [Matheus Garcia](https://cachorromolhado-star.github.io/portifolio-matheus-fotografo/) | Imagens e resultados dos projetos | Permitir inspeção dos trabalhos | Capas reais e players incorporados; os cases de site ficam na seção secundária |

**Revisão do Enzo:** nome e tom da abertura, densidade da vitrine, descrição de seu papel no ERP Canedo e no Delivery, e versões dos vídeos para eventual uso em candidaturas. A prévia fica local nesta etapa.

**Próximo responsável:** Enzo aprova a direção e a seleção. O Frontend recebe a versão aprovada para implementação final.


## Checagem da v1

Verificação local no Chromium em larguras de janela de 1440, 390 e 320 px. Os três sistemas apareceram em paralelo no desktop e empilhados no celular. Conferidos as âncoras, o atalho de teclado para o conteúdo, a reprodução dos três vídeos, as capas, as fontes locais e a preferência de movimento reduzido. A validação em aparelho físico e a aprovação do texto sobre o papel do Enzo ficam pendentes.
