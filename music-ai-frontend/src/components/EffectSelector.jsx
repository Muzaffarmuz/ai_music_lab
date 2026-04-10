const effects = [
  { id: 'speed_up', label: '⚡ Speed Up' },
  { id: 'bassboosted', label: '🔊 Bassboosted' },
  { id: 'phonk_style', label: '🎧 Phonk Style' },
  { id: 'hard_style', label: '💥 Hard Style' },
  { id: 'change_voice', label: '🎤 Change Voice' },
  { id: 'style_transfer', label: '🎨 Style Transfer (по другой песне)' }
];

export default function EffectSelector({ selected, onChange }) {
  return (
    <div className="effect-selector">
      <h3>Выберите эффект:</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
        {effects.map(effect => (
          <button
            key={effect.id}
            onClick={() => onChange(effect.id)}
            style={{
              padding: '8px 16px',
              borderRadius: '30px',
              border: selected === effect.id ? '2px solid #1db954' : '1px solid #ccc',
              background: selected === effect.id ? '#e6f7ec' : 'white',
              cursor: 'pointer'
            }}
          >
            {effect.label}
          </button>
        ))}
      </div>
    </div>
  );
}