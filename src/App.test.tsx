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
