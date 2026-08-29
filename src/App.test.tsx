import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {loadFishinatorData} from './data';
import {App, DataErrorScreen} from './App';

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    offlineReady: [false, vi.fn()],
    needRefresh: [false, vi.fn()],
    updateServiceWorker: vi.fn(),
  }),
}));

describe('Fishinator-Oberfläche', () => {
  it('zeigt die reduzierte fishy-Wortmarke ohne Artenplakette', () => {
    render(<App/>);

    expect(screen.getByRole('link', {name: /fishy – Startseite/i})).toHaveTextContent('fishy');
    expect(screen.queryByText(/Arten im GfI-Schlüssel/i)).not.toBeInTheDocument();
  });

  it('startet eine Runde und zeigt den Fortschritt', () => {
    render(<App/>);
    fireEvent.click(screen.getByRole('button', {name: /Bestimmung starten/i}));

    expect(screen.getByText(/Frage 1 von 30/i)).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /Ja/i})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /Nein/i})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /Keine Ahnung/i})).toBeInTheDocument();
  });

  it('behält bei „Keine Ahnung“ alle Kandidaten und stellt eine neue Frage', () => {
    render(<App/>);
    fireEvent.click(screen.getByRole('button', {name: /Bestimmung starten/i}));
    fireEvent.click(screen.getByRole('button', {name: /Keine Ahnung/i}));

    expect(screen.getByText(/Frage 2 von 30/i)).toBeInTheDocument();
    expect(screen.getByText(/119 Arten übrig/i)).toBeInTheDocument();
  });

  it('erklärt den Maifisch-Finte-Mehrfachtreffer und zeigt beide vollständigen Profile', () => {
    const data = loadFishinatorData();
    const target = data.fish.find((entry) => entry.id === 'alosa-alosa')!;
    render(<App/>);
    fireEvent.click(screen.getByRole('button', {name: /Bestimmung starten/i}));

    for (let step = 0; step < 30; step += 1) {
      const heading = screen.getByRole('heading', {level: 1});
      const currentQuestion = data.questions.find((entry) => entry.text === heading.textContent);
      expect(currentQuestion).toBeDefined();

      if (currentQuestion!.feature === 'shad-gill-rakers') {
        fireEvent.click(screen.getByRole('button', {name: /Keine Ahnung/i}));
        break;
      }

      fireEvent.click(
          screen.getByRole('button', {
            name: target.features[currentQuestion!.feature] ? /Ja/i : /Nein/i,
          }),
      );
    }

    expect(screen.getByRole('heading', {name: /Diese Arten kommen infrage/i})).toBeInTheDocument();
    expect(screen.getByText(/Anzahl der Kiemenreusendornen das einzige sichere Merkmal/i)).toBeInTheDocument();
    expect(screen.getByRole('article', {name: 'Maifisch'})).toBeInTheDocument();
    expect(screen.getByRole('article', {name: 'Finte'})).toBeInTheDocument();
    expect(screen.getByRole('img', {name: /Maifisch/i})).toBeInTheDocument();
    expect(screen.getByRole('img', {name: /Finte/i})).toBeInTheDocument();
    expect(screen.getAllByRole('heading', {name: /Daran erkennst du die Art/i})).toHaveLength(2);
    expect(screen.getByText(/heringsartiger Wanderfisch/i)).toBeInTheDocument();
  });

  it('zeigt einen eindeutigen Treffer und kann neu starten', () => {
    const data = loadFishinatorData();
    const target = data.fish.find((entry) => entry.id === 'perch')!;
    render(<App/>);
    fireEvent.click(screen.getByRole('button', {name: /Bestimmung starten/i}));

    for (let step = 0; step < 30; step += 1) {
      const restart = screen.queryByRole('button', {name: /Neu starten/i});
      if (restart) break;
      const heading = screen.getByRole('heading', {level: 1});
      const currentQuestion = data.questions.find((entry) => entry.text === heading.textContent);
      expect(currentQuestion).toBeDefined();
      fireEvent.click(
          screen.getByRole('button', {
            name: target.features[currentQuestion!.feature] ? /Ja/i : /Nein/i,
          }),
      );
    }

    expect(screen.getByText('Flussbarsch')).toBeInTheDocument();
    expect(screen.getByText('Perca fluviatilis')).toBeInTheDocument();
    expect(screen.getByText('[sehr häufig]')).toBeInTheDocument();
    expect(screen.getByLabelText('Status im GfI-Schlüssel: sehr häufig')).toBeInTheDocument();
    expect(screen.getByRole('img', {name: /Flussbarsch/i})).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: /Daran erkennst du die Art/i})).toBeInTheDocument();
    expect(screen.getByText(/dunkle Querbänder auf den Flanken/i)).toBeInTheDocument();
    expect(screen.getByText(/kompakter, seitlich abgeflachter Raubfisch/i)).toBeInTheDocument();
    expect(screen.getByRole('link', {name: /Gilles San Martin/i})).toHaveAttribute(
        'href',
        expect.stringContaining('commons.wikimedia.org'),
    );
    fireEvent.click(screen.getByRole('button', {name: /Neu starten/i}));
    expect(screen.getByRole('button', {name: /Bestimmung starten/i})).toBeInTheDocument();
  });

  it('zeigt einen verständlichen Datenfehler', () => {
    render(<DataErrorScreen message="Testfehler"/>);
    expect(screen.getByRole('alert')).toHaveTextContent('Testfehler');
  });
});
