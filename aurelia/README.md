# Aurelia

Protótipo web do case Aurelia da Enter, desenvolvido em HTML, CSS e JavaScript a partir do design no Figma.

## Abrir o projeto

Abra `index.html` no navegador, mantendo os demais arquivos e a pasta `assets` juntos. Não é necessário instalar dependências.

Para usar um servidor local:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Acesse [http://127.0.0.1:8765](http://127.0.0.1:8765).

## Fluxo do protótipo

Home → Overview → Attention → contexto e orientação → revisão da mensagem → envio simulado → acompanhamento.

Inclui páginas de Guests e Activity, busca de hóspedes, edição da mensagem, transições de entrada e vídeo de fundo na home. Na área de Attention, o conteúdo tem rolagem independente da navegação e do perfil.

Interface para desktop, com largura mínima de 1080 px. As preferências por movimento reduzido são respeitadas.

## Arquivos

- `index.html`: entrada do projeto.
- `styles.css`: estilos e animações.
- `app.js`: navegação, interações e estado da demonstração.
- `assets/`: imagens, vídeo, ícones e fontes locais.
- `LEIA-ME.txt`: instruções detalhadas e histórico dos ajustes.

## Demonstração

Os dados são exemplos locais. O protótipo não realiza autenticação, reservas, pagamentos ou envio real de mensagens. O progresso é salvo no armazenamento local do navegador e pode ser reiniciado pelo menu do avatar.

[Design de referência no Figma](https://www.figma.com/design/F8pl4snBiVcqsmD7Ac5TC1/Case-Aurelia?node-id=1-616).
