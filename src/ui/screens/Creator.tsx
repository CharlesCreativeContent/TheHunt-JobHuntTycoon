import { Page } from '../bits'
import { play } from '../../platform/audio'
import { GLASSES, HAIR, OUTFITS, SKIN, STYLES, Avatar, type Look } from '../scenes/Person'
import { Scene } from '../scenes/Scene'
import { changeSettings, themeColors, useGame } from '../store'

const SKIN_NAMES = ['Porcelain', 'Peach', 'Honey', 'Chestnut', 'Umber', 'Espresso']
const HAIR_NAMES = ['Black', 'Brown', 'Copper', 'Blond', 'Silver', 'Blue', 'Berry', 'Green']
export function Creator({ onBack, done }: { onBack: () => void; done?: string }) {
  const g = useGame()
  const look = g.settings.look
  const pick = (patch: Partial<Look>) => { play('tap'); changeSettings({ look: { ...look, ...patch } }) }
  const swatches = (label: string, key: keyof Look, colors: string[], names: string[]) => (
    <fieldset className="options"><legend>{label}</legend><div className="swatches">{colors.map((c, i) => <label key={c} style={{ ['--c' as string]: c }}><input type="radio" name={key} checked={look[key] === i} onChange={() => pick({ [key]: i })} aria-label={names[i]} /><i /></label>)}</div></fieldset>
  )
  const faces = (label: string, key: keyof Look, names: string[]) => (
    <fieldset className="options"><legend>{label}</legend><div className="faces">{names.map((n, i) => <label key={n}><input type="radio" name={key} checked={look[key] === i} onChange={() => pick({ [key]: i })} /><Avatar look={{ ...look, [key]: i }} size={60} /><span>{n}</span></label>)}</div></fieldset>
  )
  return (
    <Page title="Your look" onBack={onBack}>
      <div className="creator">
        <div className="creator-scene"><Scene place="studio" time="day" theme={themeColors(g)} look={look} mood="happy" standing still /></div>
        <div className="creator-options">
          {swatches('Skin', 'skin', SKIN, SKIN_NAMES)}
          {faces('Hair', 'style', STYLES)}
          {swatches('Hair color', 'hair', HAIR, HAIR_NAMES)}
          {swatches('Clothes', 'outfit', OUTFITS.map((o) => o.color), OUTFITS.map((o) => o.name))}
          {faces('Glasses', 'glasses', GLASSES)}
        </div>
      </div>
      <button className="primary wide sticky" onClick={onBack}>{done ?? 'Looks good'}</button>
    </Page>
  )
}
