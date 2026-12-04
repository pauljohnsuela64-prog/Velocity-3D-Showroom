import { finishes, paints, useConfiguration } from './configuration'

export function Configurator() {
  const { paint, finish, selectPaint, selectFinish, reset } = useConfiguration()
  return <section className="configurator" aria-labelledby="configuration-title">
    <h2 id="configuration-title">Exterior specification</h2>
    <fieldset><legend>Body paint</legend>
      <div className="options">{Object.entries(paints).map(([id, option]) =>
        <label key={id}><input className="paint-swatch" style={{ backgroundColor: option.swatch }} type="radio" name="paint" checked={paint === id} onChange={() => selectPaint(id)} />
          {option.label}</label>)}</div>
    </fieldset>
    <fieldset><legend>Finish</legend>
      <div className="options">{Object.entries(finishes).map(([id, option]) =>
        <label key={id}><input type="radio" name="finish" checked={finish === id} onChange={() => selectFinish(id)} />
          {option.label}</label>)}</div>
    </fieldset>
    <div className="configuration-summary">
      <output aria-label="Configuration summary">{paints[paint].label} · {finishes[finish].label}</output>
      <button type="button" onClick={reset}>Reset configuration</button>
    </div>
  </section>
}
