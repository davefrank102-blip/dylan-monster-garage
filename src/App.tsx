import { useCallback, useEffect, useState } from 'react'
import type { GameSave, RacerAppearance } from './types'
import { DYLAN_PRESET, createNewSave } from './game/defaults'
import { deleteSlot, listSlots, loadSlot, saveSlot } from './save/storage'
import { playMusic, playSfx, setMuted as muteAudio, unlockAudio } from './audio/audio'
import { callRacer, hush, setSpeechMuted, speak } from './audio/speech'
import { Title } from './components/Title'
import { Creator } from './components/Creator'
import { Play } from './components/Play'
import './index.css'

const MUTE = 'monster-garage-muted'
export default function App() {
  const [slots, setSlots] = useState(listSlots), [save, setSave] = useState<GameSave | null>(null), [fresh, setFresh] = useState<number | null>(null)
  const [muted, setMuted] = useState(() => { try { return localStorage.getItem(MUTE) === '1' } catch { return false } })
  useEffect(() => { muteAudio(muted); setSpeechMuted(muted); try { localStorage.setItem(MUTE, muted ? '1' : '0') } catch { /* private browsing */ } }, [muted])
  // phones only allow sound after a touch
  useEffect(() => { const f = () => { unlockAudio(); window.speechSynthesis?.getVoices() }; addEventListener('pointerdown', f); addEventListener('keydown', f); return () => { removeEventListener('pointerdown', f); removeEventListener('keydown', f) } }, [])
  useEffect(() => { if (!save) playMusic('title') }, [save])
  const home = useCallback(() => { hush(); setSave(null); setSlots(listSlots()) }, [])
  const make = (r: RacerAppearance) => { if (fresh === null) return; playSfx('fanfare'); setSave(saveSlot(createNewSave(fresh, r))); setFresh(null) }
  return (
    <div className="app">
      {save ? <Play key={save.slot} save={save} muted={muted} onMute={() => setMuted(!muted)} onHome={home} />
        : fresh !== null ? <Creator initial={DYLAN_PRESET} editing={false} onSay={(t) => void speak('narrator', t)} onDone={make} onBack={() => setFresh(null)} />
          : <Title slots={slots} muted={muted} onMute={() => setMuted(!muted)} onNew={(n) => { playSfx('pop'); setFresh(n); void speak('narrator', 'Make your racer!') }} onPlay={(n) => { playSfx('pop'); const s = loadSlot(n); if (s) { setSave(s); callRacer(s.racer.name); void speak('sparky', 'Welcome back, {n}!') } }} onDelete={(n) => { deleteSlot(n); setSlots(listSlots()) }} />}
    </div>
  )
}
