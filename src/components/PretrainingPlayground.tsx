import { scaleLinear } from 'd3-scale';
import { useEffect, useId, useState } from 'react';
import config from '../data/pretraining-examples.json';
import './PretrainingPlayground.css';

type Example = {
  grid: number[];
  truth: number[];
  x: number[];
  observed: number[][];
  predictions: number[][][][];
  mae: number[][][];
  yDomain: [number, number];
};

type Loaded = { id: string; example: Example } | { id: string; error: true };
const { examples, models, sizes, noiseSigma } = config;
const names: Record<string, string> = { Simple: 'Step functions', TabICLv2: 'Original TabICLv2' };
const displayName = (model: string) => names[model] ?? model;
const formatError = (error: number) => error.toPrecision(3);

function PredictionPlot({ data, n, mode, model, comparison }: {
  data: Example; n: number; mode: number; model: string; comparison: string;
}) {
  const id = useId();
  const size = sizes.indexOf(n);
  const displayed = [model, comparison].filter(Boolean).map((name, index) => ({
    name: displayName(name),
    values: data.predictions[mode][models.indexOf(name)][size],
    error: data.mae[mode][models.indexOf(name)][size],
    tone: index === 0 ? 'primary' : 'comparison',
  }));
  const x = scaleLinear().domain([data.grid[0], data.grid[data.grid.length - 1]]).range([64, 618]);
  const [low, high] = data.yDomain;
  const padding = (high - low) * 0.05;
  const y = scaleLinear().domain([low - padding, high + padding]).nice(5).range([266, 14]);
  const line = (values: number[]) => values.map((value, index) => (
    `${index ? 'L' : 'M'}${x(data.grid[index]).toFixed(1)},${y(value).toFixed(1)}`
  )).join('');

  return <>
    <svg className="pretraining-plot" viewBox="0 0 640 315" role="img" aria-labelledby={id}>
      <title id={id}>True function and {displayed.map(fit => fit.name).join(' and ')} predictions from {n} observations</title>
      {y.ticks(5).map(tick => <g key={tick} transform={`translate(0 ${y(tick)})`}>
        <line x1="64" x2="618" y1="0" y2="0" className="pretraining-gridline" />
        <text x="53" y="5" textAnchor="end">{tick}</text>
      </g>)}
      {x.ticks(5).map(tick => <g key={tick} transform={`translate(${x(tick)} 0)`}>
        <line x1="0" x2="0" y1="14" y2="266" className="pretraining-gridline" />
        <text y="289" textAnchor="middle">{tick}</text>
      </g>)}
      <text x="342" y="310" textAnchor="middle">Input x</text>
      <path className="pretraining-truth" fill="none" d={line(data.truth)} />
      {displayed.map(fit => <path key={fit.tone} className={`pretraining-${fit.tone}`} fill="none" d={line(fit.values)} />)}
      <g className="pretraining-observations">
        {data.x.slice(0, n).map((value, i) => <circle key={i} cx={x(value)} cy={y(data.observed[mode][i])} r="2.6" />)}
      </g>
    </svg>
    <div className="pretraining-legend">
      <span><i className="pretraining-swatch pretraining-truth" aria-hidden="true" />True function</span>
      <span><i className="pretraining-swatch pretraining-observations" aria-hidden="true" />Observations</span>
    </div>
    <dl className="pretraining-scores" aria-label="Mean absolute errors on the clean function" aria-live="polite">
      {displayed.map(fit => <div key={fit.tone}>
        <dt><i className={`pretraining-swatch pretraining-${fit.tone}`} aria-hidden="true" />{fit.name}</dt>
        <dd>MAE <strong>{formatError(fit.error)}</strong></dd>
      </div>)}
    </dl>
  </>;
}

export default function PretrainingPlayground() {
  const id = useId();
  const [exampleId, selectExample] = useState('simple_1d');
  const [n, setCount] = useState(100);
  const [model, selectModel] = useState('Simple');
  const [comparison, selectComparison] = useState('Polynomial');
  const [noisy, setNoisy] = useState(false);
  const [loaded, setLoaded] = useState<Loaded>();
  const [attempt, setAttempt] = useState(0);
  const example = examples.find(item => item.id === exampleId);
  const visible = loaded?.id === exampleId ? loaded : undefined;
  const url = `/playground/pretraining/${exampleId}.json`;

  useEffect(() => {
    const request = new AbortController();
    fetch(url, { signal: request.signal }).then(async response => {
      if (!response.ok) throw new Error(`Could not load predictions: ${response.status}`);
      const data: Example = await response.json();
      if (!request.signal.aborted) setLoaded({ id: exampleId, example: data });
    }).catch(() => {
      if (!request.signal.aborted) setLoaded({ id: exampleId, error: true });
    });
    return () => request.abort();
  }, [exampleId, url, attempt]);

  return <div className="pretraining-panel not-content">
    <div className="pretraining-controls">
      <div>
        <label htmlFor={`${id}-target`}>Target function</label>
        <select id={`${id}-target`} value={exampleId} onChange={e => { selectExample(e.target.value); setNoisy(false); }}>
          {examples.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-count`}>Observations</label>
        <select id={`${id}-count`} value={n} onChange={e => setCount(Number(e.target.value))}>
          {sizes.map(size => <option key={size} value={size}>{size}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-model`}>Pretraining data</label>
        <select id={`${id}-model`} value={model} onChange={e => selectModel(e.target.value)}>
          {models.filter(name => name !== comparison).map(name => <option key={name} value={name}>{displayName(name)}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-comparison`}>Compare with</label>
        <select id={`${id}-comparison`} value={comparison} onChange={e => selectComparison(e.target.value)}>
          <option value="">None</option>
          {models.filter(name => name !== model).map(name => <option key={name} value={name}>{displayName(name)}</option>)}
        </select>
      </div>
    </div>
    {example?.hasNoise && <label className="pretraining-noise">
      <input type="checkbox" checked={noisy} onChange={e => setNoisy(e.target.checked)} />
      Add Gaussian noise (σ = {noiseSigma})
    </label>}
    {!visible ? <p className="pretraining-status" role="status">Loading saved predictions…</p>
      : 'error' in visible ? <p className="pretraining-status" role="status">
        Could not load the saved predictions. <button type="button" onClick={() => { setLoaded(undefined); setAttempt(attempt + 1); }}>Try again</button>
      </p> : <PredictionPlot data={visible.example} n={n} mode={noisy ? 1 : 0} model={model} comparison={comparison} />}
    <p className="pretraining-note">Saved predictions. Models see the same points; MAE is measured against the clean function.</p>
  </div>;
}
