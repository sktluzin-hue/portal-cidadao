# Portal Cidadão — Rosário da Limeira (MG)

Portal de transparência municipal com fiscalização comunitária, construído em torno do
**ODS 11 — Cidades e Comunidades Sustentáveis**.

A ideia central em uma frase: **o dado oficial de um lado, a evidência da rua do outro, e a
diferença entre os dois em destaque.** O portal não acusa ninguém — ele publica os dois lados,
mostra a conta e deixa a pergunta no ar.

---

## Começando em 30 segundos

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173` já funcionando, com dados de demonstração de Rosário da Limeira.
**Não precisa configurar Firebase para ver o app rodando.**

---

## Os seis módulos

| Módulo | O que faz |
|---|---|
| **Obras públicas** | Valor, prazo, empresa, % concluído, semáforo de atraso, linha do tempo que só cresce, fotos oficiais × fotos da comunidade, comparador antes/depois |
| **Ocorrências** | Registro com foto e GPS, protocolo público, confirmação por outros moradores, tempo de resposta por tipo e por bairro |
| **Gasto público** | Despesas por categoria com meta do ODS, per capita comparado à média regional, evolução mensal |
| **Consulta popular** | Votação com um voto por pessoa (hash SHA-256), resultado público e exportável em CSV |
| **Radar de disparidade** | Sete regras automáticas que cruzam dado oficial × evidência comunitária. O coração do projeto |
| **Gamificação** | Pontos por ação cívica, seis conquistas, cinco níveis, ranking só por apelido |

E mais: **Boletim Mensal de Transparência em PDF**, painel administrativo, filtro por bairro,
tema claro/escuro, PWA instalável.

---

## As sete regras do Radar

Todas configuráveis em `src/lib/config.js` → `RADAR`. Cada alerta exibe no app a conta que
o gerou, com os números crus.

| Regra | Dispara quando |
|---|---|
| Obra em silêncio | Obra "em andamento" sem atualização oficial há mais de **45 dias** |
| Declarado × percebido | Diferença acima de **20 pontos** entre o % da prefeitura e o que a comunidade registra em foto |
| Desigualdade entre bairros | Bairro com tempo de resposta **1,8×** acima da mediana da cidade (mínimo de 3 ocorrências) |
| Serviço fora da meta | Tipo de ocorrência com tempo mediano acima do prazo-meta definido para ele |
| Custo acima da referência | Custo por unidade **35%** acima da referência cadastrada na obra |
| Gasto fora do padrão | Gasto per capita anualizado **30%** acima da média de cidades de porte similar |
| Clamor ignorado | Ocorrência com 3+ confirmações, sem solução e fora do prazo-meta |

---

## Ligando o Firebase (~5 minutos)

O app funciona sem Firebase, salvando tudo no navegador. Para valer de verdade:

1. Crie um projeto em [console.firebase.google.com](https://console.firebase.google.com)
2. Adicione um **app Web** (ícone `</>`) e copie o `firebaseConfig`
3. **Authentication** → Sign-in method → ative **Anônimo** e **E-mail/senha**
4. **Firestore Database** → Criar banco → modo produção
5. Configure o ambiente:
   ```bash
   cp .env.example .env.local
   # preencha as chaves em .env.local
   ```
6. Publique as regras de segurança. Pelo console: **Firestore Database** →
   aba **Regras** → cole o conteúdo de `firestore.rules` → **Publicar**.
   Ou pela linha de comando:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add          # escolha seu projeto
   firebase deploy --only firestore:rules
   ```
7. Defina quem é administrador. São dois lugares, e os dois importam:
   - `VITE_ADMIN_EMAILS` no `.env.local` — controla se o ⚙️ aparece na tela
   - a lista `emailsAdmin()` dentro de `firestore.rules` — controla a
     permissão de verdade, no servidor

   O e-mail é lido de `request.auth.token`, assinado pelo Firebase, então não
   dá para forjar pelo navegador. Basta criar a conta no app com esse e-mail.

   Alternativa, para dar acesso a alguém sem republicar as regras: crie no
   Firestore o documento `admins/{uid-da-pessoa}` com qualquer conteúdo. As
   regras aceitam as duas formas.

Reinicie o `npm run dev`. O rodapé de "Sobre o projeto" deve mostrar **Firebase conectado**.

> **Não ative o Firebase Storage.** Ele exige plano pago (Blaze, com cartão) em
> projetos criados a partir de 2024. As fotos deste app são guardadas na coleção
> `fotos` do próprio Firestore, comprimidas no aparelho para 120–190 KB em WebP.
> O porquê, os limites e o caminho de migração estão em `src/lib/fotos.js`. O
> arquivo `storage.rules` fica no projeto só para o dia em que você migrar.

> As chaves do Firebase são públicas por natureza — elas vão no pacote que o navegador baixa.
> A segurança real está em `firestore.rules`, não em escondê-las.

---

## Publicando na Vercel

```bash
npm install -g vercel
vercel
```

Depois, no painel da Vercel → Settings → Environment Variables, adicione as mesmas variáveis
`VITE_FIREBASE_*` do seu `.env.local` e faça um novo deploy. O `vercel.json` já traz o rewrite
de SPA, o cache dos assets e os cabeçalhos de segurança.

Por fim, no Firebase: **Authentication → Settings → Authorized domains** → adicione o domínio
da Vercel. Sem isso o login falha em produção.

---

## Trocando os dados de demonstração pelos reais

Os dados fictícios vivem em `src/lib/demoData.js` e deixam de ser usados assim que o Firebase
estiver configurado. Há dois caminhos para popular com dados reais:

**Caminho do MVP — cadastro manual.** Entre no Painel da Gestão (⚙️ no cabeçalho) e cadastre
obras, gastos e consultas. É o suficiente para começar.

**Caminho da escala — importação.** Escreva um script que leia o Portal da Transparência da
prefeitura ou a API do [SICONFI](https://apidatalake.tesouro.gov.br/docs/siconfi/) e grave nas
coleções com os mesmos campos. Os pontos de conexão estão marcados no código com
`TODO(dado real)`:

```bash
grep -rn "TODO(dado real)" src/
```

### Antes de publicar, edite `src/lib/config.js`

| O quê | Por quê |
|---|---|
| `BAIRROS` | A lista atual é um chute. Sem os bairros reais, o alerta de desigualdade territorial não vale nada |
| `MUNICIPIO.populacao` | Base de todo cálculo per capita. Confirme no Censo IBGE mais recente |
| `REFERENCIA_REGIONAL` | **Valores provisórios.** Substitua pelo SICONFI antes de usar publicamente |
| `TIPOS_DENUNCIA[].prazoMetaDias` | Prazos-meta do projeto. Ajuste ao que é realista na sua cidade |

---

## Estrutura

```
src/
├── lib/
│   ├── config.js        ← EDITE AQUI: município, bairros, parâmetros do radar
│   ├── demoData.js      ← dados fictícios (some quando o Firebase entra)
│   ├── repo.js          ← escolhe Firestore ou modo demo
│   ├── repoDemo.js      ← implementação local (localStorage)
│   ├── repoFirestore.js ← implementação Firestore (carga sob demanda)
│   ├── db.js            ← regras de negócio: pontos, protocolo, timeline
│   ├── analise.js       ← indicadores derivados (só leitura, auditável)
│   ├── radar.js         ← as sete regras de disparidade
│   ├── fotos.js         ← fotos no Firestore (por que, limites, migração)
│   ├── boletim.js       ← gerador do PDF mensal
│   └── auth.jsx         ← anônimo + e-mail/senha com vínculo de conta
├── components/          ← UI, gráficos SVG, mapa, antes/depois, semáforo, Imagem
├── pages/               ← uma por rota
└── styles/theme.css     ← design system em CSS puro
```

### Decisões que valem explicar

**Sem biblioteca de gráficos.** Recharts/Chart.js custam 100–200 KB comprimidos. Em cidade
pequena, com internet móvel limitada, isso é meio segundo a mais em cada visita. Os três
gráficos usados cabem em ~6 KB de SVG escrito à mão, em `components/Graficos.jsx`.

**Firebase e Leaflet sob demanda.** O SDK do Firebase (~180 KB comprimidos) e o Leaflet
(~50 KB) entram por `import()` dinâmico. Quem só quer registrar um buraco não baixa o mapa
nem o banco de dados. O pacote inicial fica em torno de 115 KB comprimidos.

**Fotos reduzidas no aparelho.** `lib/imagem.js` redimensiona para 1280 px e comprime antes
de enviar — uma foto de 4 MB vira ~250 KB. Isso é diferença entre conseguir e não conseguir
enviar em sinal fraco.

**Fotos dentro do Firestore.** Não é o lugar óbvio para imagem, e foi escolha
forçada: o Storage passou a exigir cartão. Funciona bem porque cada foto vira um
documento próprio em `fotos/{id}`, e obras e ocorrências guardam só a string
`foto:{id}` — abrir a lista de ocorrências não baixa foto nenhuma. Toda exibição
passa pelo componente `<Imagem>`, então migrar para Cloudinary ou Storage depois
é reescrever duas funções em `lib/fotos.js`.

**Login anônimo primeiro.** Formulário de cadastro é a maior barreira de adoção popular que
existe. Aqui a pessoa entra com um toque e só vincula e-mail se quiser preservar os pontos
ao trocar de aparelho — e o vínculo preserva o histórico, não cria conta nova.

**Timeline apenas-acréscimo.** Nem a prefeitura nem o administrador do portal podem apagar
ou reescrever o histórico de uma obra. As regras do Firestore reforçam isso no servidor.

---

## Limites conhecidos — leia antes de usar publicamente

1. **A referência regional de gasto é um placeholder.** Trocar pelo SICONFI é pré-requisito
   para levar qualquer número deste portal à Câmara, ao Ministério Público ou à imprensa.
   Um alerta com base errada desmoraliza o projeto inteiro na primeira contestação, e
   projeto de fiscalização só perde credibilidade uma vez.
2. **A pontuação cruzada deveria ser Cloud Function.** Hoje, confirmar a ocorrência de
   outra pessoa credita pontos a ela via escrita direta, limitada a 25 pontos pelas regras.
   Em produção, mova para uma Cloud Function e feche a brecha.
3. **Um voto por conta, não por pessoa.** Com login anônimo, alguém determinado cria várias
   contas. Se uma consulta tiver consequência orçamentária real, exija e-mail verificado.
4. **`percentualPercebido` é percepção, não medição.** É a média das últimas três avaliações
   de moradores. O app apresenta isso como percepção, e o texto na tela precisa continuar
   deixando claro — é o que separa fiscalização de boato.
5. **O modo demonstração não verifica senha.** É simulação local para testar fluxos.

---

## Comandos

```bash
npm run dev       # desenvolvimento
npm run build     # build de produção em dist/
npm run preview   # serve o build localmente
npm run lint      # verificação estática
```

---

Feito para Rosário da Limeira, MG. Reaproveitável em qualquer município brasileiro:
edite `src/lib/config.js` e o resto acompanha.
