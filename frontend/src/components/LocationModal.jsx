import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Loader2, LocateFixed, MapPin, Search, X } from 'lucide-react';
import {
  CITIES,
  findNearestCity,
  reverseGeocode,
  searchLocations,
  useLocationCity,
} from '../context/LocationContext';

function formatAccuracy(meters) {
  if (!Number.isFinite(meters) || meters <= 0) return '';
  if (meters < 1000) return `±${Math.round(meters)} m`;
  return `±${(meters / 1000).toFixed(1)} km`;
}

function getPosition(options) {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

export default function LocationModal() {
  const { city, area, coords, accuracy, source, setLocation, modalOpen, setModalOpen } = useLocationCity();
  const [draftCity, setDraftCity] = useState(city);
  const [draftArea, setDraftArea] = useState(area);
  const [draftCoords, setDraftCoords] = useState(coords);
  const [draftAccuracy, setDraftAccuracy] = useState(accuracy);
  const [draftSource, setDraftSource] = useState(source);
  const [locating, setLocating] = useState(false);
  const [gpsFeedback, setGpsFeedback] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [areaFocused, setAreaFocused] = useState(false);

  // Sync drafts cleanly whenever modal opens
  useEffect(() => {
    if (modalOpen) {
      setDraftCity(city);
      setDraftArea(area);
      setDraftCoords(coords);
      setDraftAccuracy(accuracy);
      setDraftSource(source);
      setLocating(false);
      setSuggestions([]);
      setAreaFocused(false);
      setGpsFeedback(
        coords && source === 'gps'
          ? {
              type: accuracy && accuracy > 5000 ? 'warning' : 'success',
              text: `Active pin: ${area ? `${area}, ` : ''}${city}`,
              detail: `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}${
                accuracy ? ` · accuracy ${formatAccuracy(accuracy)}` : ''
              }`,
            }
          : null
      );
    }
  }, [modalOpen, city, area, coords, accuracy, source]);

  // Debounced live town / area search
  useEffect(() => {
    if (!modalOpen || !areaFocused || draftArea.trim().length < 3) {
      setSuggestions([]);
      setSearching(false);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      const query = draftArea.trim();
      const results = await searchLocations(
        query.toLowerCase().includes('tamil') || query.toLowerCase().includes('india')
          ? query
          : `${query}, Tamil Nadu`
      );
      setSuggestions(results);
      setSearching(false);
    }, 380);
    return () => clearTimeout(timer);
  }, [draftArea, areaFocused, modalOpen]);

  const handleUseGPS = async () => {
    if (!navigator.geolocation) {
      setGpsFeedback({
        type: 'error',
        text: 'GPS location detection is not supported in this browser.',
        detail: 'Search your town/area or select your city manually below.',
      });
      return;
    }

    setLocating(true);
    setSuggestions([]);
    setGpsFeedback({
      type: 'info',
      text: 'Requesting location from your device...',
      detail: 'If your laptop uses Wi-Fi/ISP routing, verify the detected town below.',
    });

    let pos;
    try {
      pos = await getPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      });
    } catch (err) {
      if (err && err.code === 1) {
        setLocating(false);
        setGpsFeedback({
          type: 'error',
          text: 'Location permission denied.',
          detail: 'Allow location access in Chrome address bar, or search your town below.',
        });
        return;
      }
      try {
        pos = await getPosition({
          enableHighAccuracy: false,
          timeout: 8000,
          maximumAge: 0,
        });
      } catch (err2) {
        setLocating(false);
        const msg =
          err2?.code === 1
            ? 'Location permission denied.'
            : err2?.code === 3
            ? 'Location request timed out.'
            : 'Unable to detect your current position.';
        setGpsFeedback({
          type: 'error',
          text: msg,
          detail: 'Check Windows Location Services or search your exact town below.',
        });
        return;
      }
    }

    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    const acc = pos.coords.accuracy;
    const nearest = findNearestCity(lat, lng);

    setGpsFeedback({
      type: 'info',
      text: 'Resolving area name from coordinates...',
      detail: `${lat.toFixed(4)}, ${lng.toFixed(4)} (${formatAccuracy(acc)})`,
    });

    const geo = await reverseGeocode(lat, lng);
    const chosenCity = geo?.matchedCity || nearest.name;
    const chosenArea = geo?.area || '';
    const isCoarse = Number.isFinite(acc) && acc > 5000;

    setDraftCity(chosenCity);
    setDraftArea(chosenArea);
    setDraftCoords({ lat, lng });
    setDraftAccuracy(acc);
    setDraftSource('gps');
    setLocating(false);

    setGpsFeedback({
      type: isCoarse ? 'warning' : 'success',
      text: `Device reported: ${chosenArea ? `${chosenArea}, ` : ''}${chosenCity}`,
      detail: `${lat.toFixed(4)}, ${lng.toFixed(4)} (${formatAccuracy(acc)}) · Wrong town? Laptops use Wi-Fi/ISP location — tap your real city or search below.`,
    });
  };

  const handleSelectCity = (name) => {
    const switchingFromGps = draftSource === 'gps' && name !== draftCity;
    setDraftCity(name);
    if (switchingFromGps) {
      setDraftArea('');
    }
    setDraftCoords(null);
    setDraftAccuracy(null);
    setDraftSource('manual');
    setSuggestions([]);
    setGpsFeedback(null);
  };

  const handlePickSuggestion = (s) => {
    setDraftCity(s.city);
    setDraftArea(s.area);
    setDraftCoords(s.coords);
    setDraftAccuracy(null);
    setDraftSource('search');
    setSuggestions([]);
    setAreaFocused(false);
    setGpsFeedback({
      type: 'success',
      text: `Pin calibrated to ${s.area}, ${s.city}`,
      detail: `${s.coords.lat.toFixed(4)}, ${s.coords.lng.toFixed(4)} · click "Update Location" to apply.`,
    });
  };

  const handleApply = () => {
    setLocation(draftCity, draftArea.trim(), {
      coords: draftCoords,
      accuracy: draftAccuracy,
      source: draftSource,
    });
    setModalOpen(false);
    setGpsFeedback(null);
  };

  const feedbackStyles = {
    info: { bg: '#eff6ff', border: '#bfdbfe', color: '#1d4ed8', Icon: Loader2 },
    success: { bg: '#f0fdf4', border: '#bbf7d0', color: '#15803d', Icon: CheckCircle2 },
    warning: { bg: '#fffbeb', border: '#fde68a', color: '#b45309', Icon: AlertTriangle },
    error: { bg: '#fef2f2', border: '#fecaca', color: '#b91c1c', Icon: AlertTriangle },
  };
  const fb = gpsFeedback ? feedbackStyles[gpsFeedback.type] : null;

  return (
    <AnimatePresence>
      {modalOpen && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setModalOpen(false)}
        >
          <motion.div
            className="modal-card"
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            style={{ width: 'min(540px, 100%)', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={20} color="var(--accent)" />
                <h3>Choose Delivery Location</h3>
              </div>
              <button className="icon-btn" onClick={() => setModalOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ overflowY: 'auto' }}>
              <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                Delivery fees and estimated delivery times adapt automatically to your current city and area.
              </p>

              <button
                type="button"
                className="btn btn-outline"
                style={{ width: '100%', marginBottom: 12 }}
                onClick={handleUseGPS}
                disabled={locating}
              >
                {locating ? (
                  <Loader2 size={16} color="var(--accent)" style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  <LocateFixed size={16} color="var(--accent)" />
                )}
                {locating ? 'Calibrating Current Location...' : 'Use My Current Location (GPS)'}
              </button>

              {fb && (
                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    alignItems: 'flex-start',
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: fb.bg,
                    border: `1px solid ${fb.border}`,
                    color: fb.color,
                    fontSize: '0.82rem',
                    marginBottom: 14,
                  }}
                >
                  <fb.Icon
                    size={16}
                    style={{
                      flexShrink: 0,
                      marginTop: 2,
                      animation: gpsFeedback.type === 'info' ? 'spin 1s linear infinite' : undefined,
                    }}
                  />
                  <div>
                    <strong style={{ display: 'block', lineHeight: 1.35 }}>{gpsFeedback.text}</strong>
                    {gpsFeedback.detail && (
                      <span style={{ opacity: 0.9, display: 'block', marginTop: 2, lineHeight: 1.35 }}>
                        {gpsFeedback.detail}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="field">
                <label>Select City</label>
                <div className="chip-row">
                  {CITIES.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      className={`chip ${draftCity === c.name ? 'active' : ''}`}
                      style={{ height: 34, padding: '0 13px', fontSize: '0.8rem' }}
                      onClick={() => handleSelectCity(c.name)}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field" style={{ position: 'relative' }}>
                <label>Search Exact Area / Town (optional)</label>
                <div style={{ position: 'relative' }}>
                  <Search
                    size={15}
                    color="var(--muted)"
                    style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                  />
                  <input
                    className="input"
                    style={{ paddingLeft: 36 }}
                    value={draftArea}
                    onFocus={() => setAreaFocused(true)}
                    onBlur={() => setTimeout(() => setAreaFocused(false), 180)}
                    onChange={(e) => {
                      setDraftArea(e.target.value);
                      setAreaFocused(true);
                    }}
                    placeholder="Type Kallakurichi, Chinnasalem, Tambaram East, RS Puram..."
                  />
                  {searching && (
                    <Loader2
                      size={15}
                      color="var(--accent)"
                      style={{
                        position: 'absolute',
                        right: 12,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        animation: 'spin 1s linear infinite',
                      }}
                    />
                  )}
                </div>

                {areaFocused && suggestions.length > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: '100%',
                      marginTop: 4,
                      background: '#fff',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 10,
                      boxShadow: 'var(--shadow-md)',
                      zIndex: 30,
                      overflow: 'hidden',
                    }}
                  >
                    {suggestions.map((s) => (
                      <button
                        key={s.key}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handlePickSuggestion(s);
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '9px 12px',
                          border: 0,
                          borderBottom: '1px solid var(--border)',
                          background: '#fff',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: '0.84rem',
                          color: 'var(--navy)',
                        }}
                      >
                        <MapPin size={14} color="var(--accent)" style={{ flexShrink: 0 }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {s.label}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 4 }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="button" className="btn btn-accent" onClick={handleApply} disabled={locating}>
                  Update Location
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
