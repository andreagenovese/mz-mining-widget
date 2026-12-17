# Mining widget per Macchina Zero (non ufficiale)

Un'estensione per Chrome che aggiunge a [macchinazero.com](https://macchinazero.com/) una piccola pillola flottante, in basso a destra, che mostra in tempo reale lo stato del mining di **streetcred**: quanto manca alla prossima ricompensa, quando il browser sta risolvendo il proof-of-work, quanto hai guadagnato.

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

1. Vai su [**Releases**](https://github.com/andreagenovese/mz-mining-widget/releases/latest) e scarica il file `mz-mining-widget-X.Y.Z.zip`.
2. Estrai lo ZIP in una cartella che non sposterai più: Chrome carica l'estensione da lì.
3. In Chrome apri `chrome://extensions`.
4. In alto a destra attiva **Modalità sviluppatore**.
5. Clicca **Carica estensione non pacchettizzata** e scegli la cartella estratta.
6. Ricarica macchinazero.com.

Funziona su Chrome 111 o successivo e sugli altri browser basati su Chromium: Edge, Brave, Arc, Vivaldi.

### Aggiornamenti

Le estensioni installate così non si aggiornano da sole. Per sapere quando esce una nuova versione, su GitHub usa **Watch → Custom → Releases**. Per aggiornare:

1. scarica il nuovo ZIP ed estrailo **nella stessa cartella**, sovrascrivendo i file;
2. in `chrome://extensions` premi l'icona di ricarica dell'estensione.

Chi preferisce git può fare `git clone` del repository, caricare quella cartella e aggiornare con `git pull`.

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
