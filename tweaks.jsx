// Tweaks panel — typography pairing for PIA landing
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "pairing": "fraunces_inter"
}/*EDITMODE-END*/;

const PAIRINGS = {
  fraunces_inter: {
    label: 'Fraunces × Inter',
    sub: 'Editorial soft serif + neutral sans',
    serif: '"Fraunces", "Source Serif 4", Georgia, serif',
    serifDisplay: '"Instrument Serif", "Fraunces", Georgia, serif',
    sans: '"Inter", system-ui, sans-serif',
  },
  newsreader_dm: {
    label: 'Newsreader × DM Sans',
    sub: 'Warm literary serif + geometric sans',
    serif: '"Newsreader", Georgia, serif',
    serifDisplay: '"Newsreader", Georgia, serif',
    sans: '"DM Sans", system-ui, sans-serif',
  },
  crimson_inter: {
    label: 'Crimson Pro × Inter',
    sub: 'Classic transitional serif',
    serif: '"Crimson Pro", Georgia, serif',
    serifDisplay: '"Crimson Pro", Georgia, serif',
    sans: '"Inter", system-ui, sans-serif',
  },
  source_dm: {
    label: 'Source Serif × DM Sans',
    sub: 'Reliable, screen-friendly classic',
    serif: '"Source Serif 4", Georgia, serif',
    serifDisplay: '"Source Serif 4", Georgia, serif',
    sans: '"DM Sans", system-ui, sans-serif',
  },
  instrument_dm: {
    label: 'Instrument × DM Sans',
    sub: 'High-contrast display + clean body',
    serif: '"Instrument Serif", Georgia, serif',
    serifDisplay: '"Instrument Serif", Georgia, serif',
    sans: '"DM Sans", system-ui, sans-serif',
  },
};

function applyPairing(pairing) {
  const p = PAIRINGS[pairing] || PAIRINGS.fraunces_inter;
  const root = document.documentElement;
  root.style.setProperty('--serif', p.serif);
  root.style.setProperty('--serif-display', p.serifDisplay);
  root.style.setProperty('--sans', p.sans);
}

function PIATweaks() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  React.useEffect(() => {
    applyPairing(t.pairing);
  }, [t.pairing]);

  const options = Object.entries(PAIRINGS).map(([key, p]) => ({
    value: key,
    label: p.label,
    sub: p.sub,
  }));

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection title="Typography pairing" subtitle="Editorial serif + body sans">
        <div style={{ display: 'grid', gap: 8 }}>
          {options.map(opt => {
            const active = t.pairing === opt.value;
            const p = PAIRINGS[opt.value];
            return (
              <button
                key={opt.value}
                onClick={() => setTweak('pairing', opt.value)}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  padding: '14px 16px',
                  border: active ? '1.5px solid var(--magenta, #b8336a)' : '1px solid rgba(0,0,0,0.12)',
                  borderRadius: 6,
                  background: active ? 'rgba(184,51,106,0.06)' : 'white',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  transition: 'all 0.15s',
                }}
              >
                <div style={{
                  fontFamily: p.serifDisplay,
                  fontSize: 24,
                  lineHeight: 1.05,
                  letterSpacing: '-0.01em',
                  marginBottom: 4,
                }}>
                  Información <em style={{ color: '#b8336a' }}>empática</em>
                </div>
                <div style={{
                  fontFamily: p.sans,
                  fontSize: 12,
                  color: '#6e646a',
                  letterSpacing: '0.01em',
                }}>
                  {opt.label} — {opt.sub}
                </div>
              </button>
            );
          })}
        </div>
      </TweakSection>
    </TweaksPanel>
  );
}

// Mount tweaks panel into a hidden container
const tweaksContainer = document.createElement('div');
tweaksContainer.id = 'tweaks-root';
document.body.appendChild(tweaksContainer);
ReactDOM.createRoot(tweaksContainer).render(<PIATweaks />);
