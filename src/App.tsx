import {useMemo, useState} from 'react';
import {useRegisterSW} from 'virtual:pwa-register/react';
import {loadFishinatorData} from './data';
import {DEFAULT_MAX_QUESTIONS, FishinatorEngine,} from './engine/FishinatorEngine';
import type {EngineSnapshot, FishDetail, FishImage, FishinatorData,} from './models/types';

type DataResult =
    | { data: FishinatorData; error: null }
    | { data: null; error: Error };

export function DataErrorScreen({message}: { message: string }) {
  return (
      <main className="app-shell">
        <section className="game-card error-card" role="alert">
          <p className="eyebrow">Datenfehler</p>
          <h1>Die Fischdaten konnten nicht geladen werden.</h1>
          <p className="intro">{message}</p>
        </section>
      </main>
  );
}

function UpdatePrompt({canReload}: { canReload: boolean }) {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!offlineReady && !needRefresh) return null;

  const close = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  return (
      <aside className="update-toast" role="status" aria-live="polite">
        <div>
          <strong>{offlineReady ? 'Bereit für offline' : 'Update verfügbar'}</strong>
          <p>
            {offlineReady
                ? 'Der Fishinator funktioniert jetzt auch ohne Netz.'
                : canReload
                    ? 'Die neue Version kann jetzt geladen werden.'
                    : 'Die neue Version wartet, bis deine Runde beendet ist.'}
          </p>
        </div>
        <div className="toast-actions">
          {needRefresh && canReload ? (
              <button
                  className="small-button"
                  type="button"
                  onClick={() => void updateServiceWorker(true)}
              >
                Aktualisieren
              </button>
          ) : null}
          <button className="text-button" type="button" onClick={close}>
            Schließen
          </button>
        </div>
      </aside>
  );
}

function AppHeader({fishCount}: { fishCount: number }) {
  return (
      <header className="app-header">
        <a className="wordmark" href="./" aria-label="Fishinator Deutschland – Startseite">
          <span className="brand-dot" aria-hidden="true"/>
          <span>Fishinator</span>
          <small>Deutschland</small>
        </a>
        <span className="local-badge">{fishCount} Arten im GfI-Schlüssel</span>
      </header>
  );
}

function StartScreen({
                       onStart,
                       fishCount,
                       questionCount,
                     }: {
  onStart: () => void;
  fishCount: number;
  questionCount: number;
}) {
  return (
      <section className="game-card start-card" aria-labelledby="start-title">
        <div className="watermark" aria-hidden="true">?</div>
        <p className="eyebrow">Deutschlands Süßwasserfische</p>
        <h1 id="start-title">Welcher Fisch war das?</h1>
        <p className="intro">
          Denk an den Fisch, den du gesehen oder gefangen hast. Ich nähere mich
          ihm entlang des GfI-Bestimmungsschlüssels mit höchstens {DEFAULT_MAX_QUESTIONS} klaren Ja-/Nein-Fragen.
        </p>
        <button className="primary-button" type="button" onClick={onStart}>
          Bestimmung starten
          <span aria-hidden="true">→</span>
        </button>
        <ul className="facts" aria-label="Eigenschaften der Bestimmung">
          <li><strong>{fishCount}</strong> Arten</li>
          <li><strong>{questionCount}</strong> Schlüsselmerkmale</li>
          <li><strong>100 %</strong> offline</li>
        </ul>
      </section>
  );
}

function QuestionScreen({
                          snapshot,
                          onAnswer,
                        }: {
  snapshot: EngineSnapshot;
  onAnswer: (answer: boolean) => void;
}) {
  const question = snapshot.currentQuestion;
  if (!question) return null;

  const currentNumber = snapshot.answeredCount + 1;
  const progress = (snapshot.answeredCount / DEFAULT_MAX_QUESTIONS) * 100;

  return (
      <section className="game-card question-card" aria-labelledby="question-title">
        <div className="question-meta">
          <span>Frage {currentNumber} von {DEFAULT_MAX_QUESTIONS}</span>
          <span>{snapshot.candidates.length} Arten übrig</span>
        </div>
        <div
            className="progress-track"
            role="progressbar"
            aria-label="Fortschritt"
            aria-valuemin={0}
            aria-valuemax={DEFAULT_MAX_QUESTIONS}
            aria-valuenow={snapshot.answeredCount}
        >
          <span style={{width: `${progress}%`}}/>
        </div>
        <p className="eyebrow question-eyebrow">Sieh dir deinen Fisch genau an</p>
        <h1 id="question-title" className="question-title">{question.text}</h1>
        <div className="answer-grid">
          <button className="answer-button answer-yes" type="button" onClick={() => onAnswer(true)}>
            <span className="answer-symbol" aria-hidden="true">✓</span>
            <span><strong>Ja</strong><small>trifft zu</small></span>
          </button>
          <button className="answer-button answer-no" type="button" onClick={() => onAnswer(false)}>
            <span className="answer-symbol" aria-hidden="true">×</span>
            <span><strong>Nein</strong><small>trifft nicht zu</small></span>
          </button>
        </div>
      </section>
  );
}

const resultCopy = {
  'exact-match': {
    eyebrow: 'Treffer',
    title: 'Ich glaube, das ist dein Fisch.',
    body: 'Alle Antworten passen zu genau einer Art.',
  },
  'no-match': {
    eyebrow: 'Kein Treffer',
    title: 'Diesmal passt keine Art.',
    body: 'Vielleicht war eine Antwort anders gemeint oder die Art ist noch nicht enthalten.',
  },
  'question-limit': {
    eyebrow: 'Fragenlimit erreicht',
    title: 'Diese Arten kommen infrage.',
    body: 'Sie passen gleich gut zu deinen Antworten und werden deshalb nicht gerankt.',
  },
  indistinguishable: {
    eyebrow: 'Nicht weiter trennbar',
    title: 'Diese Arten kommen infrage.',
    body: 'Mit den verfügbaren sichtbaren Merkmalen lassen sie sich nicht sicherer unterscheiden.',
  },
} as const;

function ResultScreen({
                        snapshot,
                        detailsByFishId,
                        imagesByFishId,
                        onReset,
                      }: {
  snapshot: EngineSnapshot;
  detailsByFishId: Map<string, FishDetail>;
  imagesByFishId: Map<string, FishImage>;
  onReset: () => void;
}) {
  if (!snapshot.finishReason) return null;
  const copy = resultCopy[snapshot.finishReason];
  const exactFish = snapshot.finishReason === 'exact-match' ? snapshot.candidates[0] : null;
  const exactDetail = exactFish ? detailsByFishId.get(exactFish.id) : null;
  const exactImage = exactFish ? imagesByFishId.get(exactFish.id) : null;

  return (
      <section className="game-card result-card" aria-labelledby="result-title">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 id="result-title">{copy.title}</h1>
        <p className="result-intro">{copy.body}</p>
        {exactFish && exactDetail && exactImage ? (
            <article className="fish-profile" aria-labelledby="fish-name">
              <figure className="fish-photo">
                <img src={exactImage.src} alt={exactImage.alt} decoding="async"/>
                <figcaption>
                  {exactImage.isPlaceholder ? (
                      'Für diese Art ist derzeit kein frei lizenziertes Artfoto verfügbar.'
                  ) : (
                      <>
                  Foto:{' '}
                  <a href={exactImage.sourceUrl} target="_blank" rel="noreferrer">
                    {exactImage.creator}
                  </a>
                  {' · '}
                  {exactImage.licenseUrl ? (
                      <a href={exactImage.licenseUrl} target="_blank" rel="noreferrer">
                        {exactImage.license}
                      </a>
                  ) : exactImage.license}
                      </>
                  )}
                </figcaption>
              </figure>
              <div className="fish-profile-copy">
                <h2 id="fish-name">{exactFish.name}</h2>
                <p className="scientific-name">{exactFish.scientificName}</p>
                <p className="species-description">{exactDetail.description}</p>
                <h3>Daran erkennst du die Art</h3>
                <ul className="characteristics-list">
                  {exactDetail.characteristics.map((characteristic) => (
                      <li key={characteristic}>{characteristic}</li>
                  ))}
                </ul>
              </div>
            </article>
        ) : snapshot.candidates.length > 0 ? (
            <ol className="candidate-list" aria-label="Mögliche Fischarten">
              {snapshot.candidates.map((fish, index) => {
                const image = imagesByFishId.get(fish.id);
                return (
                    <li key={fish.id}>
                      <span className="candidate-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                      {image ? (
                          <img className="candidate-image" src={image.src} alt="" loading="lazy" decoding="async"/>
                      ) : null}
                      <span><strong>{fish.name}</strong><em>{fish.scientificName}</em></span>
                    </li>
                );
              })}
            </ol>
        ) : null}
        <button className="primary-button" type="button" onClick={onReset}>
          Neu starten
          <span aria-hidden="true">↻</span>
        </button>
        <p className="result-note">
          Bestimmungshilfe für adulte Tiere nach dem GfI-Schlüssel – einzelne Schritte können Zählungen,
          Vergrößerung oder Herkunftsangaben erfordern.
        </p>
      </section>
  );
}

function FishinatorExperience({data}: { data: FishinatorData }) {
  const [engine] = useState(
      () => new FishinatorEngine(data.fish, data.questions),
  );
  const [snapshot, setSnapshot] = useState(() => engine.getSnapshot());
  const detailsByFishId = useMemo(
      () => new Map(data.details.map((detail) => [detail.fishId, detail])),
      [data.details],
  );
  const imagesByFishId = useMemo(
      () => new Map(data.images.map((image) => [image.fishId, image])),
      [data.images],
  );

  return (
      <main className="app-shell">
        <AppHeader fishCount={data.fish.length}/>
        <div className="content-wrap">
          {snapshot.phase === 'idle' ? (
              <StartScreen
                  fishCount={data.fish.length}
                  questionCount={data.questions.length}
                  onStart={() => setSnapshot(engine.start())}
              />
          ) : null}
          {snapshot.phase === 'asking' ? (
              <QuestionScreen
                  snapshot={snapshot}
                  onAnswer={(answer) => setSnapshot(engine.answer(answer))}
              />
          ) : null}
          {snapshot.phase === 'finished' ? (
              <ResultScreen
                  snapshot={snapshot}
                  detailsByFishId={detailsByFishId}
                  imagesByFishId={imagesByFishId}
                  onReset={() => setSnapshot(engine.reset())}
              />
          ) : null}
        </div>
        <footer className="app-footer">
          <span>Deutschlands Flüsse · Seen · Küstenzuflüsse</span>
          <span>Nach dem GfI-Schlüssel 2025</span>
        </footer>
        <UpdatePrompt canReload={snapshot.phase !== 'asking'}/>
      </main>
  );
}

export function App() {
  const result = useMemo<DataResult>(() => {
    try {
      return {data: loadFishinatorData(), error: null};
    } catch (error) {
      return {
        data: null,
        error: error instanceof Error ? error : new Error('Unbekannter Datenfehler'),
      };
    }
  }, []);

  if (result.error) return <DataErrorScreen message={result.error.message}/>;
  return <FishinatorExperience data={result.data}/>;
}
