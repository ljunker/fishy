import {useMemo, useState} from 'react';
import {useRegisterSW} from 'virtual:pwa-register/react';
import {loadFishinatorData} from './data';
import {DEFAULT_MAX_QUESTIONS, FishinatorEngine,} from './engine/FishinatorEngine';
import type {Answer, EngineSnapshot, Fish, FishDetail, FishImage, FishinatorData,} from './models/types';
import {sortProfilesByFrequency} from './resultSorting';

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

function AppHeader() {
  return (
      <header className="app-header">
        <a className="wordmark" href="./" aria-label="fishy – Startseite">
          <span className="brand-dot" aria-hidden="true"/>
          <span>fishy</span>
          <small>Deutschland</small>
        </a>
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
          ihm entlang des GfI-Bestimmungsschlüssels mit höchstens {DEFAULT_MAX_QUESTIONS} Fragen. Wenn du ein Merkmal
          nicht sicher prüfen kannst, wähle „Keine Ahnung“.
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
  onAnswer: (answer: Answer) => void;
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
          <button className="answer-button answer-unknown" type="button" onClick={() => onAnswer(null)}>
            <span className="answer-symbol" aria-hidden="true">?</span>
            <span><strong>Keine Ahnung</strong><small>kann ich nicht sicher prüfen</small></span>
          </button>
        </div>
        <p className="answer-hint">Nur sicher erkennbare Merkmale beantworten – bitte kein Tier für die Bestimmung verletzen.</p>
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
    body: 'Deine sicheren Antworten passen zu mehreren Arten. Übersprungene Merkmale wurden nicht gegen sie gewertet.',
  },
  indistinguishable: {
    eyebrow: 'Nicht weiter trennbar',
    title: 'Diese Arten kommen infrage.',
    body: 'Mit den sicher beantworteten Merkmalen lassen sie sich nicht weiter unterscheiden.',
  },
} as const;

function FishProfile({
                       fish,
                       detail,
                       image,
                       candidatePosition,
                       candidateCount,
                       lazyImage,
                     }: {
  fish: Fish;
  detail: FishDetail;
  image: FishImage;
  candidatePosition?: number;
  candidateCount?: number;
  lazyImage?: boolean;
}) {
  const titleId = `fish-name-${fish.id}`;

  return (
      <article className="fish-profile" aria-labelledby={titleId}>
        {candidatePosition && candidateCount ? (
            <p className="candidate-profile-label">
              Möglicher Treffer {candidatePosition} von {candidateCount}
            </p>
        ) : null}
        <figure className="fish-photo">
          <img
              src={image.src}
              alt={image.alt}
              loading={lazyImage ? 'lazy' : undefined}
              decoding="async"
          />
          <figcaption>
            {image.isPlaceholder ? (
                'Für diese Art ist derzeit kein frei lizenziertes Artfoto verfügbar.'
            ) : (
                <>
                  Foto:{' '}
                  <a href={image.sourceUrl} target="_blank" rel="noreferrer">
                    {image.creator}
                  </a>
                  {' · '}
                  {image.licenseUrl ? (
                      <a href={image.licenseUrl} target="_blank" rel="noreferrer">
                        {image.license}
                      </a>
                  ) : image.license}
                </>
            )}
          </figcaption>
        </figure>
        <div className="fish-profile-copy">
          <div className="fish-name-line">
            <h2 id={titleId}>{fish.name}</h2>
            {detail.gfiStatuses ? (
                <span
                    className="gfi-status"
                    aria-label={`Status im GfI-Schlüssel: ${detail.gfiStatuses.join(', ')}`}
                >
                  [{detail.gfiStatuses.join(', ')}]
                </span>
            ) : null}
          </div>
          <p className="scientific-name">{fish.scientificName}</p>
          <p className="species-description">{detail.description}</p>
          <h3>Daran erkennst du die Art</h3>
          <ul className="characteristics-list">
            {detail.characteristics.map((characteristic) => (
                <li key={characteristic}>{characteristic}</li>
            ))}
          </ul>
        </div>
      </article>
  );
}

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
  const profiles = sortProfilesByFrequency(snapshot.candidates.flatMap((fish) => {
    const detail = detailsByFishId.get(fish.id);
    const image = imagesByFishId.get(fish.id);
    return detail && image ? [{fish, detail, image}] : [];
  }));
  const firstAmbiguityNote = profiles[0]?.detail.ambiguityNote;
  const sharedAmbiguityNote =
      profiles.length > 1 &&
      profiles.length === snapshot.candidates.length &&
      firstAmbiguityNote &&
      profiles.every(({detail}) => detail.ambiguityNote === firstAmbiguityNote)
        ? firstAmbiguityNote
        : null;

  return (
      <section className="game-card result-card" aria-labelledby="result-title">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 id="result-title">{copy.title}</h1>
        <p className="result-intro">{copy.body}</p>
        {sharedAmbiguityNote ? (
            <aside className="diagnostic-note" aria-labelledby="diagnostic-note-title">
              <strong id="diagnostic-note-title">Warum bleiben beide Arten übrig?</strong>
              <p>{sharedAmbiguityNote}</p>
            </aside>
        ) : null}
        {profiles.length > 0 ? (
            <div className="candidate-profile-list" aria-label="Mögliche Fischarten">
              {profiles.map(({fish, detail, image}, index) => (
                  <FishProfile
                      key={fish.id}
                      fish={fish}
                      detail={detail}
                      image={image}
                      candidatePosition={profiles.length > 1 ? index + 1 : undefined}
                      candidateCount={profiles.length > 1 ? profiles.length : undefined}
                      lazyImage={profiles.length > 1 && index > 0}
                  />
              ))}
            </div>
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
        <AppHeader/>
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
