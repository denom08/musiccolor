/**
 * HarmonicLink - practical theory platform shell.
 *
 * The circle remains the main instrument, but the product now has the
 * structure of a learning workspace: navigation, practice entry point,
 * focused visualization area, and a right-side controls panel.
 */

import { CircleOfFifths } from './components/CircleOfFifths';
import { ControlsPanel } from './components/ControlsPanel';
import { useMusicColorState } from './hooks/useMusicColorState';

function App() {
  const {
    selectedKey,
    notation,
    showEnharmonics,
    showDiatonicOverlay,
    selectKey,
    setNotation,
    toggleEnharmonics,
    toggleDiatonicOverlay,
  } = useMusicColorState();

  return (
    <div className="min-h-screen bg-[#07101f] text-slate-100">
      <header className="flex min-h-20 items-center justify-between border-b border-white/10 bg-[#0b1324] px-6 shadow-2xl shadow-black/20">
        <div>
          <p className="text-3xl font-black tracking-tight text-blue-100">HarmonicLink</p>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-blue-300/70">
            practical theory
          </p>
        </div>

        <nav aria-label="Navegacion principal" className="hidden items-center gap-10 text-sm font-black text-slate-300 md:flex">
          <a className="transition-colors hover:text-blue-200" href="#theory">Theory</a>
          <a className="transition-colors hover:text-blue-200" href="#exercises">Exercises</a>
          <a className="transition-colors hover:text-blue-200" href="#glossary">Glossary</a>
        </nav>

        <div aria-label="Perfil" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-xl text-slate-300">
          ◎
        </div>
      </header>

      <div className="grid min-h-[calc(100vh-5rem)] grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)_360px]">
        <aside className="hidden border-r border-white/10 bg-[#202a3b] px-4 py-8 lg:flex lg:flex-col">
          <nav aria-label="Secciones de HarmonicLink" className="space-y-3">
            <SidebarItem active icon="◎" label="Circle" />
            <SidebarItem icon="♪" label="Scales" />
            <SidebarItem icon="▣" label="Chords" />
            <SidebarItem icon="↺" label="History" />
          </nav>

          <button className="mt-auto rounded-xl bg-blue-500 px-5 py-4 text-sm font-black tracking-wide text-blue-950 transition-transform hover:-translate-y-0.5">
            ▶ Practice Mode
          </button>

          <div className="mt-6 space-y-4 border-t border-white/10 pt-6 text-sm font-bold text-slate-300">
            <p>⚙ Settings</p>
            <p>? Support</p>
          </div>
        </aside>

        <main className="flex min-w-0 flex-col items-center gap-6 bg-[#07101f] px-4 py-8 sm:px-8">
          <section className="w-full max-w-4xl text-center">
            <p className="text-xs font-black uppercase tracking-[0.32em] text-amber-300">Circle</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Circulo de quintas
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Explora tonalidades, acordes relativos y funciones armonicas.
            </p>
          </section>

          <section
            aria-label="Circulo de quintas"
            className="w-full max-w-[780px]"
          >
            <CircleOfFifths
              selectedKey={selectedKey}
              notation={notation}
              showEnharmonics={showEnharmonics}
              showDiatonicOverlay={showDiatonicOverlay}
              onSelectKey={selectKey}
            />
          </section>

        </main>

        <aside className="border-l border-white/10 bg-[#0f1829] px-6 py-8">
          <div className="mb-7 border-b border-white/10 pb-7">
            <h2 className="text-3xl font-black tracking-tight text-slate-100">Controls</h2>
            <p className="mt-2 text-sm font-semibold text-slate-400">
              Customize your visualization
            </p>
          </div>

          <ControlsPanel
            notation={notation}
            showEnharmonics={showEnharmonics}
            showDiatonicOverlay={showDiatonicOverlay}
            onNotationChange={setNotation}
            onToggleEnharmonics={toggleEnharmonics}
            onToggleDiatonicOverlay={toggleDiatonicOverlay}
          />
        </aside>
      </div>
    </div>
  );
}

export default App;

interface SidebarItemProps {
  active?: boolean;
  icon: string;
  label: string;
}

function SidebarItem({ active = false, icon, label }: SidebarItemProps) {
  return (
    <button
      type="button"
      className={`flex w-full items-center gap-4 rounded-xl px-4 py-4 text-left text-sm font-black transition-colors ${
        active
          ? 'bg-blue-500 text-blue-950'
          : 'text-slate-300 hover:bg-white/10 hover:text-white'
      }`}
    >
      <span className="text-2xl leading-none">{icon}</span>
      <span>{label}</span>
    </button>
  );
}
