// Interactive WhatsApp chat demo for PIA landing page
const { useState, useEffect, useRef, useCallback } = React;

// ─── Scenarios ────────────────────────────────────────────────
const SCENARIOS = [
  {
    id: 'pruebas',
    title: 'Detección emocional + información sobre pruebas',
    short: 'Acompañamiento ante una prueba',
    messages: [
      { side: 'me', text: 'Hola... estoy un poco nervioso. Tuve una situación de riesgo hace unos días y no sé qué hacer 😔', delay: 600 },
      { side: 'system', text: 'PIA está escribiendo...', typing: true, delay: 1400 },
      { side: 'them', text: 'Hola, qué bueno que escribiste 💛 Lo que sientes es muy válido. Vamos a ir con calma, ¿te parece?', delay: 1100 },
      { side: 'them', text: 'Antes de hablar de pruebas: ¿cómo te sientes ahora mismo? No tienes que entrar en detalles si no quieres.', delay: 1500 },
      { side: 'me', text: 'Estoy con ansiedad pero quiero saber qué pasos seguir', delay: 1800 },
      { side: 'system', text: 'PIA está escribiendo...', typing: true, delay: 1200 },
      { side: 'them', text: 'Te entiendo. Te explico con claridad:', delay: 1100 },
      { side: 'them', text: '· La prueba rápida de VIH es confiable después de 4–6 semanas del riesgo.\n· Si fue hace menos de 72 horas, hay una opción llamada PEP que reduce mucho el riesgo.\n· Es gratuita en muchos centros de Profamilia.', delay: 1600 },
      { side: 'them', text: '¿Quieres que te muestre los puntos de atención más cercanos?', delay: 1300, options: ['Sí, mostrarme puntos', 'Cuéntame sobre PEP', 'Hablar con alguien'] },
    ],
  },
  {
    id: 'sgsss',
    title: 'Navegación del SGSSS + derivación inteligente',
    short: 'Navegación del sistema de salud',
    messages: [
      { side: 'me', text: 'Mi EPS me dice que no tienen el medicamento antirretroviral disponible. ¿Qué hago? Llevo 3 días sin tomarlo', delay: 600 },
      { side: 'system', text: 'PIA está escribiendo...', typing: true, delay: 1300 },
      { side: 'them', text: 'Eso no debería estar pasando. Tienes derecho a tu tratamiento sin interrupciones — está protegido por la Resolución 3280.', delay: 1100 },
      { side: 'them', text: 'Vamos a resolverlo juntos. Primero necesito saber:', delay: 900 },
      { side: 'them', text: '¿Tu EPS te dio constancia escrita de la negación?', delay: 800, options: ['Sí, tengo el documento', 'No me dieron nada', 'No sé qué pedir'] },
      { side: 'me', text: 'No me dieron nada, solo me dijeron por teléfono', delay: 1800 },
      { side: 'system', text: 'PIA está escribiendo...', typing: true, delay: 1300 },
      { side: 'them', text: 'Ok. Esto requiere acompañamiento humano para que no pierdas tiempo. Voy a derivarte con un teleorientador de tu territorio.', delay: 1200 },
      { side: 'them', text: '🔄 Conectándote con un teleorientador de Profamilia...', delay: 1100 },
      { side: 'system', text: 'Andrés (Teleorientador) se ha unido a la conversación', delay: 1500 },
      { side: 'them', text: 'Hola, soy Andrés. PIA me compartió tu caso, no necesitas repetir nada. Vamos a presentar una tutela exprés y resolver esto hoy mismo. ¿Te llamo en 15 minutos?', delay: 1600, isHuman: true },
    ],
  },
  {
    id: 'crisis',
    title: 'Crisis emocional + conexión con teleorientador',
    short: 'Crisis emocional',
    messages: [
      { side: 'me', text: 'me acabo de enterar que tengo VIH y no sé cómo seguir. siento que se acabó todo', delay: 600 },
      { side: 'system', text: 'PIA está escribiendo...', typing: true, delay: 1500 },
      { side: 'them', text: 'Estoy aquí contigo. Lo que sientes ahora es comprensible — recibir un diagnóstico es un momento muy difícil.', delay: 1200 },
      { side: 'them', text: 'Quiero que sepas algo importante, sin minimizar lo que sientes: hoy el VIH es una condición tratable. Con tratamiento puedes tener una vida larga, plena, y sin transmitir el virus.', delay: 1700 },
      { side: 'them', text: 'Pero antes que nada, quiero estar segura de cómo estás. ¿Estás en un lugar seguro ahora mismo?', delay: 1400, options: ['Sí, estoy en casa', 'No me siento bien', 'Solo quiero hablar'] },
      { side: 'me', text: 'estoy en casa pero no me siento bien', delay: 2000 },
      { side: 'system', text: 'PIA está escribiendo...', typing: true, delay: 1100 },
      { side: 'them', text: 'Gracias por contarme. No estás solo en esto. Voy a conectarte ahora mismo con una persona del equipo que va a acompañarte.', delay: 1300 },
      { side: 'them', text: '🤝 Conectándote con apoyo emocional especializado...', delay: 1200 },
      { side: 'system', text: 'Lucía (Psicóloga · Profamilia) se ha unido a la conversación', delay: 1500 },
      { side: 'them', text: 'Hola, soy Lucía. Estoy aquí para escucharte el tiempo que necesites. Si quieres, podemos empezar por respirar juntos. ¿Te parece?', delay: 1600, isHuman: true },
    ],
  },
];

// ─── Phone screen ──────────────────────────────────────────────
function PhoneScreen({ messages, isPlaying, onComplete }) {
  const [visible, setVisible] = useState([]);
  const [showTyping, setShowTyping] = useState(false);
  const chatRef = useRef(null);
  const timersRef = useRef([]);

  // Replay when messages change
  useEffect(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setVisible([]);
    setShowTyping(false);

    let cumulative = 0;
    const newVisible = [];

    messages.forEach((msg, i) => {
      cumulative += msg.delay || 800;

      if (msg.typing) {
        const t = setTimeout(() => setShowTyping(true), cumulative - (msg.delay || 800));
        timersRef.current.push(t);
        const t2 = setTimeout(() => setShowTyping(false), cumulative);
        timersRef.current.push(t2);
        return;
      }

      const t = setTimeout(() => {
        setShowTyping(false);
        setVisible(prev => [...prev, { ...msg, _i: i }]);
      }, cumulative);
      timersRef.current.push(t);
    });

    const tEnd = setTimeout(() => onComplete && onComplete(), cumulative + 600);
    timersRef.current.push(tEnd);

    return () => timersRef.current.forEach(clearTimeout);
  }, [messages]);

  // Auto-scroll
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [visible, showTyping]);

  const formatTime = () => '14:32';

  return (
    <div className="phone">
      <div className="phone-screen">
        <div className="wa-status">
          <span>14:32</span>
          <span className="right">
            <span>●●●</span>
            <span>●</span>
          </span>
        </div>
        <div className="wa-header">
          <span className="wa-back">‹</span>
          <div className="wa-avatar">P</div>
          <div>
            <div className="wa-name">PIA · Profamilia</div>
            <div className="wa-status-text">en línea</div>
          </div>
          <div className="wa-icons">
            <span>📞</span>
            <span>⋮</span>
          </div>
        </div>
        <div className="wa-chat" ref={chatRef}>
          <div className="bubble system">Hoy</div>
          <div className="bubble system">🔒 Los mensajes y las llamadas están cifrados de extremo a extremo.</div>

          {visible.map((m, i) => {
            if (m.side === 'system') {
              return <div key={i} className="bubble system">{m.isHuman ? '👤 ' : ''}{m.text}</div>;
            }
            const cls = m.side === 'me' ? 'bubble me' : 'bubble them';
            return (
              <React.Fragment key={i}>
                <div className={cls} style={m.isHuman ? { borderLeft: '3px solid #f5b6cf' } : null}>
                  {m.text.split('\n').map((line, li) => (
                    <div key={li}>{line}</div>
                  ))}
                  <span className="time">{formatTime()}</span>
                </div>
                {m.options && (
                  <div className="bubble option-list">
                    <div className="opt-title" style={{ color: '#e9edef' }}>Elige una opción:</div>
                    {m.options.map((opt, oi) => (
                      <div key={oi} className="opt">{opt}</div>
                    ))}
                  </div>
                )}
              </React.Fragment>
            );
          })}

          {showTyping && (
            <div className="typing">
              <span></span><span></span><span></span>
            </div>
          )}
        </div>
        <div className="wa-input">
          <span style={{ color: '#8696a0', fontSize: 18 }}>＋</span>
          <div className="wa-input-box">Escribe un mensaje</div>
          <span style={{ color: '#8696a0', fontSize: 16 }}>🎤</span>
        </div>
      </div>
    </div>
  );
}

// ─── Main demo component ───────────────────────────────────────
function ChatDemo() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [playKey, setPlayKey] = useState(0);

  const scenario = SCENARIOS[scenarioIdx];

  const pickScenario = (i) => {
    setScenarioIdx(i);
    setPlayKey(k => k + 1);
  };

  return (
    <>
      <div>
        <div className="demo-eyebrow">Demostración interactiva</div>
        <h3 className="demo-h">Tres conversaciones que ocurren cada día, <em>respondidas</em> con cuidado.</h3>
        <p className="demo-p">PIA reconoce el estado emocional, ofrece información clara y deriva a un humano cuando hace falta. Pulsa un escenario para verlo.</p>

        <div className="scenario-list">
          {SCENARIOS.map((s, i) => (
            <button
              key={s.id}
              className={`scenario-btn ${i === scenarioIdx ? 'active' : ''}`}
              onClick={() => pickScenario(i)}
            >
              <span className="num">0{i + 1}</span>
              <span className="label">{s.title}</span>
              <span style={{ marginLeft: 'auto', opacity: 0.6 }}>›</span>
            </button>
          ))}
        </div>

        <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
          <button
            onClick={() => setPlayKey(k => k + 1)}
            style={{
              background: 'transparent',
              border: '1px solid rgba(250,247,245,0.25)',
              color: 'var(--paper)',
              padding: '10px 16px',
              borderRadius: 999,
              fontSize: 13,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            ↻ Reproducir de nuevo
          </button>
        </div>
      </div>

      <div>
        <PhoneScreen key={playKey} messages={scenario.messages} />
      </div>
    </>
  );
}

const demoRoot = document.getElementById('demo-component');
if (demoRoot) {
  ReactDOM.createRoot(demoRoot).render(<ChatDemo />);
}

window.ChatDemo = ChatDemo;
