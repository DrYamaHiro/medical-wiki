import React, { useState } from 'react';
import styles from './styles.module.css';
import PsychCopyBox from './PsychCopyBox';
import { urineRatio } from './urineRatio.mjs';

export default function UrineRatioCalculator({ kind }) {
  const albumin = kind === 'UACR';
  const label = albumin ? '尿アルブミン' : '尿蛋白';
  const initial = albumin ? 'mg/L' : 'mg/dL';
  const [unit, setUnit] = useState(initial);
  const [value, setValue] = useState('');
  const [cr, setCr] = useState('');
  const result = urineRatio(kind, value, unit, cr);
  const scope = albumin ? '糖尿病関連腎臓病' : '腎炎・高血圧性腎硬化症等';
  const outputUnit = albumin ? 'mg/gCr' : 'g/gCr';
  const summary = result ? kind + ' ' + result.text + ' ' + outputUnit +
    '（' + scope + 'の区分 ' + result.group + '）' : '';
  const text = result ? ['【' + kind + ' __DATE__】', summary, '', '■ 入力値',
    label + ': ' + value + ' ' + unit, '尿クレアチニン: ' + cr + ' mg/dL'].join('\n') : '';
  function field(name, suffix, input, change) {
    return <div className={styles.inputGroup}>
      <label className={styles.inputLabel} htmlFor={kind + name}>{name}</label>
      <div className={styles.inputRow}>
        <input id={kind + name} className={styles.inputField} inputMode="decimal"
          value={input} onChange={e => change(e.target.value)} placeholder="0.00" />
        <span className={styles.unitText}>{suffix}</span>
      </div>
    </div>;
  }
  return <div className={styles.calc}>
    <div className={styles.calcHeader}>
      <div>
        <h3 className={styles.calcTitle}>{kind}（{label}/クレアチニン比）</h3>
        <p className={styles.calcSub}>随時尿・同一検体</p>
      </div>
      <button className={styles.resetBtn} onClick={() => {
        setUnit(initial); setValue(''); setCr('');
      }}>リセット</button>
    </div>
    <div className={styles.calcBody}>
      {albumin && <div className={styles.inputGroup}>
        <span className={styles.inputLabel}>尿アルブミンの単位</span>
        <div className={styles.toggleGroup}>
          {['mg/L', 'mg/dL'].map(u => <button key={u} aria-pressed={unit === u}
            className={styles.toggleBtn + (u === unit ? ' ' + styles.toggleBtnActive : '')}
            onClick={() => { if (unit !== u) { setUnit(u); setValue(''); } }}>{u}</button>)}
        </div>
      </div>}
      {field(label, unit, value, setValue)}
      {field('尿クレアチニン', 'mg/dL', cr, setCr)}
    </div>
    <div className={styles.result} aria-live="polite">
      <div className={styles.resultRow}>
        <span className={styles.resultLabel}>{kind}</span>
        <span className={styles.resultValue}>{result ? result.text + ' ' + outputUnit : '---'}</span>
      </div>
      {result && <strong>{scope}の区分 {result.group}</strong>}
      {value && cr && !result && <p>半角の数値を入力してください。尿Crは0より大きい値が必要です。定量限界未満の値は入力できません。</p>}
    </div>
    <PsychCopyBox text={text} summary={summary} dateLabel="採尿日" />
    <div className={styles.calcBody}>
      <p>{label} ÷ 尿Cr{albumin ? (unit === 'mg/L' ? ' × 100' : ' × 1,000') : ''}（{outputUnit}）</p>
      <p>{albumin ? 'A1：30未満 ／ A2：30以上300未満 ／ A3：300以上' :
        'A1：0.15未満 ／ A2：0.15以上0.50未満 ／ A3：0.50以上'}（{outputUnit}）</p>
      <small>表示は小数第5位以下を切り捨て、判定には計算値をそのまま使用します。</small>
    </div>
  </div>;
}
