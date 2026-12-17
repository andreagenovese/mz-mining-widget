# Mining widget per Macchina Zero (non ufficiale)

Un'estensione per Chrome e Firefox che aggiunge a [macchinazero.com](https://macchinazero.com/) una piccola pillola flottante, in basso a destra, che mostra in tempo reale lo stato del mining di **streetcred**: quanto manca alla prossima ricompensa, quando il browser sta risolvendo il proof-of-work, quanto hai guadagnato.

<p align="center">
  <img src="docs/widget.png" alt="Il widget durante la lettura: anello blu a metà e la scritta Lettura 6:07 / 10:00, con saldo 8 e minati oggi +0" width="425">
</p>

> **Progetto non ufficiale.** Non è affiliato né approvato da Macchina Zero o dai suoi gestori.

## Cosa mostra

| Stato | Aspetto |
|---|---|
| **Lettura 6:12 / 10:00** | anello blu che si riempie |
| **In pausa: scorri o clicca** | giallo lampeggiante (dopo 90 s senza attività) |
| **In attesa del server…** | anello viola pieno che ruota |
| **Mining… round 3/6** | arancione, piccone che batte, l'anello segue i round |
| **+5** | lampo verde quando arriva la ricompensa |
| **Saldo al limite** | grigio, il mining è in pausa |
| **Nessun mining** | grigio, non sei loggato |

Sotto lo stato ci sono il saldo attuale e gli streetcred minati oggi. Un **clic** riduce la pillola al solo anello. **Passando il mouse** compaiono la difficoltà del puzzle (`bits`), il tempo dell'ultima risoluzione e l'ora dell'ultima ricompensa.

## Installazione

I file si scaricano dalla pagina [**Releases**](https://github.com/andreagenovese/mz-mining-widget/releases/latest).

### Chrome, Edge, Brave, Arc, Vivaldi, Opera

1. Scarica `mz-mining-widget-chrome-X.Y.Z.zip`.
2. Estrai lo ZIP in una cartella che non sposterai più: il browser carica l'estensione da lì.
3. Apri `chrome://extensions` (su Edge `edge://extensions`).
4. Attiva **Modalità sviluppatore**.
5. Clicca **Carica estensione non pacchettizzata** e scegli la cartella estratta.
6. Ricarica macchinazero.com.

Richiede Chrome 111 o successivo, o un browser basato sulla stessa versione di Chromium.

### Firefox

1. Scarica `mz-mining-widget-firefox-X.Y.Z.xpi`.
2. Aprilo con Firefox, oppure trascinalo nella finestra, e conferma **Aggiungi**.
3. Ricarica macchinazero.com.

Il file `.xpi` è firmato da Mozilla e resta installato anche dopo il riavvio. Richiede Firefox 140 o successivo, anche su Android dalla 142.

Per provare una versione non firmata, per esempio compilata da te: apri `about:debugging#/runtime/this-firefox`, clicca **Carica componente aggiuntivo temporaneo…** e scegli il file `manifest.json` della cartella `dist/firefox`. Così però l'estensione si rimuove alla chiusura di Firefox.

### Aggiornamenti

Le estensioni installate così non si aggiornano da sole. Per sapere quando esce una nuova versione, su GitHub usa **Watch → Custom → Releases**.

- **Chrome e derivati:** estrai il nuovo ZIP **nella stessa cartella**, sovrascrivendo i file, poi premi l'icona di ricarica in `chrome://extensions`.
- **Firefox:** apri il nuovo `.xpi`. Sostituisce la versione installata.

Chi preferisce git può fare `git clone` del repository e caricare la cartella principale in Chrome, aggiornando poi con `git pull`.

## Compilare i pacchetti

```sh
./build.sh
```

Il comando crea in `dist/` le cartelle `chrome/` e `firefox/` e i due ZIP. Il codice è lo stesso per i due browser e cambia solo il manifest: per Firefox lo script aggiunge l'ID e le impostazioni Gecko.

Per firmare il pacchetto Firefox serve un account su addons.mozilla.org e una [chiave API](https://addons.mozilla.org/developers/addon/api/key/). Il canale `unlisted` non pubblica l'estensione nel catalogo di Mozilla:

```sh
npx web-ext sign --channel=unlisted --source-dir dist/firefox \
  --api-key "$AMO_JWT_ISSUER" --api-secret "$AMO_JWT_SECRET"
```

Il file `.xpi` firmato viene salvato in `web-ext-artifacts/`.

## Come funziona

Il widget **osserva soltanto** quello che la pagina fa già:

- legge le risposte di `POST /reading` (la sfida del proof-of-work) e di `POST /visit` (la conferma e gli streetcred guadagnati);
- segue l'avanzamento del worker `proof.js` con cui il sito risolve il puzzle;
- legge il saldo mostrato nella pagina.

Il widget **non** fa queste cose:

- non invia richieste proprie e non contatta altri server;
- non mina al posto tuo e non simula attività;
- non modifica le richieste o le risposte del sito.

Il tempo di lettura che vedi è una **stima locale**, calcolata con gli stessi criteri della pagina: scheda visibile e attività negli ultimi 90 secondi. A decidere è il server, che può imporre attese più lunghe se non partecipi da giorni. Quando arriva la sfida, il widget si riallinea.

## Privacy

L'estensione non raccoglie, non invia e non condivide dati. Salva solo un piccolo stato (tempo di lettura stimato, contatore giornaliero, preferenza ridotto/espanso) nel `localStorage` di macchinazero.com, sul tuo dispositivo. I dettagli sono in [PRIVACY.md](PRIVACY.md).

## Disinstallazione

Apri `chrome://extensions` e clicca **Rimuovi**. Lo stato salvato si cancella eseguendo `localStorage.removeItem('mzw:state')` nella console del sito.

## Limiti

- Se Macchina Zero cambia il funzionamento del mining, il widget può smettere di funzionare.
- Gli streetcred guadagnati con gli upvote non sono conteggiati in "minati oggi", che conta solo quelli minati con la lettura in questo browser.

## Licenza

[MIT](LICENSE)
