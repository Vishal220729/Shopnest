import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Banknote, MapPin, ShoppingBag, Truck } from 'lucide-react';

const STEPS = [
  {
    id: 0,
    icon: MapPin,
    title: 'Choose Your City & Area',
    tag: 'Step 01 · Smart Location',
    desc: 'Pick your city (Chennai, Madurai, Coimbatore, Bengaluru, Erode, Villupuram, Thoothukudi & more) or tap GPS. Delivery fees and ETAs adapt instantly.',
    highlight: 'Local restaurants automatically appear first with live distance.',
  },
  {
    id: 1,
    icon: ShoppingBag,
    title: 'Mix Products & Food Freely',
    tag: 'Step 02 · Unified Cart',
    desc: 'Shop headphones, sneakers, and daily essentials alongside biryanis, dosas, and heritage sweets. Every restaurant stays cleanly grouped.',
    highlight: 'Add dishes from multiple kitchens in one single session.',
  },
  {
    id: 2,
    icon: Banknote,
    title: 'Place Order — Pay Later',
    tag: 'Step 03 · Zero Online Hassle',
    desc: 'Confirm with Cash on Delivery, Pay Later, or Pay at Pickup. No credit card or online payment gateway required.',
    highlight: 'Each kitchen prepares and dispatches your order fresh.',
  },
  {
    id: 3,
    icon: Truck,
    title: 'Track Every Step Live',
    tag: 'Step 04 · Live Status',
    desc: 'Follow real-time progress from Pending → Confirmed → Preparing → Out for Delivery → Delivered right from My Orders.',
    highlight: 'Cancel eligible orders effortlessly anytime before dispatch.',
  },
];

export default function InfoSteps() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setActive((a) => (a + 1) % STEPS.length);
    }, 6500);
    return () => clearInterval(t);
  }, [paused]);

  const current = STEPS[active];
  const Icon = current.icon;

  return (
    <section
      className="section-pad"
      style={{ background: '#fff', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="container">
        <div className="section-header">
          <div>
            <span className="eyebrow">How It Works</span>
            <h2>From discovery to doorstep</h2>
            <p>Click any step to explore — automatically cycles to show the full journey.</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'stretch' }}>
          <div style={{ display: 'grid', gap: 10 }}>
            {STEPS.map((step, i) => {
              const StepIcon = step.icon;
              const isAct = i === active;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActive(i)}
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    textAlign: 'left',
                    padding: '15px 18px',
                    borderRadius: 14,
                    border: `1.5px solid ${isAct ? 'var(--accent)' : 'var(--border)'}`,
                    background: isAct ? 'var(--accent-soft)' : 'var(--bg)',
                    transition: 'border-color 0.2s ease, background 0.2s ease',
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      display: 'grid',
                      placeItems: 'center',
                      background: isAct ? 'var(--accent)' : '#fff',
                      color: isAct ? '#fff' : 'var(--navy)',
                      flexShrink: 0,
                    }}
                  >
                    <StepIcon size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 800, color: isAct ? 'var(--accent)' : 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      {step.tag}
                    </div>
                    <strong style={{ display: 'block', fontSize: '0.96rem', color: 'var(--navy)', marginTop: 2 }}>
                      {step.title}
                    </strong>
                  </div>
                  {isAct && !paused && (
                    <motion.span
                      key={`bar-${active}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 6.5, ease: 'linear' }}
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: 3,
                        background: 'var(--accent)',
                        transformOrigin: '0%',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div
            style={{
              background: 'var(--navy)',
              color: '#fff',
              borderRadius: 20,
              padding: '32px 30px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden',
              minHeight: 280,
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 14,
                    background: 'rgba(249,115,22,0.2)',
                    color: '#fb923c',
                    display: 'grid',
                    placeItems: 'center',
                    marginBottom: 18,
                  }}
                >
                  <Icon size={26} />
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fb923c', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                  {current.tag}
                </span>
                <h3 style={{ fontSize: '1.65rem', fontWeight: 800, margin: '8px 0 12px', lineHeight: 1.2 }}>
                  {current.title}
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.96rem', lineHeight: 1.65, margin: '0 0 18px' }}>
                  {current.desc}
                </p>
                <div
                  style={{
                    display: 'inline-block',
                    padding: '8px 14px',
                    borderRadius: 10,
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: '#fed7aa',
                  }}
                >
                  ✦ {current.highlight}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
