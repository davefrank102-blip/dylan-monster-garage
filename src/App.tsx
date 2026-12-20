import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CarCustomization, GameSave, ItemId, PuzzleId, ScreenId, TalkieState, TrackId, Verb } from './types'
import { DYLAN_PRESET, createNewSave } from './game/defaults'
import {
  applyCustomization,
  chooseDialogue,
  completePuzzle,
  completeRace,
  interact,
} from './game/adventure'
import { nextHint } from './game/hints'
import { deleteSlot, listSlots, loadSlot, saveSlot } from './save/storage'
import { playSfx, setSfxMuted, unlockAudio } from './audio/sfx'
import { repeatLast, setSpeechMuted, speak } from './audio/speech'
import { ITEM_SPRITES, spriteUrl } from './data/sprites'
import { TitleScreen } from './components/TitleScreen'
import { RacerCreator } from './components/RacerCreator'
import { AdventureScene } from './components/AdventureScene'
import { VerbBar } from './components/VerbBar'
import { TalkieDialog } from './components/TalkieDialog'
import { Customizer } from './components/Customizer'
import { PuzzleOverlay } from './components/PuzzleOverlay'
import { RaceView } from './components/RaceView'
import { PodiumCelebration } from './components/PodiumCelebration'
import './index.css'

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('title')
  const [slots, setSlots] = useState(() => listSlots())
  const [save, setSave] = useState<GameSave | null>(null)
  const [pendingSlot, setPendingSlot] = useState(0)
  const [verb, setVerb] = useState<Verb>('look')
  const [selectedItem, setSelectedItem] = useState<ItemId | null>(null)
  const [talkie, setTalkie] = useState<TalkieState | null>(null)
  const [talking, setTalking] = useState(false)
  const [highlight, setHighlight] = useState<string | null>(null)
  const [puzzleId, setPuzzleId] = useState<PuzzleId>(null)
  const [raceTrack, setRaceTrack] = useState<TrackId | null>(null)
  const [muted, setMuted] = useState(false)
  const [editingRacer, setEditingRacer] = useState(false)
  const [pickup, setPickup] = useState<string | null>(null)
  const idleRef = useRef(0)
  const randomTaps = useRef(0)
  const audioReady = useRef(false)

  const refreshSlots = () => setSlots(listSlots())

  const persist = useCallback((next: GameSave) => {
    const stored = saveSlot(next)
    setSave(stored)
    refreshSlots()
    return stored
  }, [])

  const unlock = async () => {
    if (audioReady.current) return
    audioReady.current = true
    await unlockAudio()
    window.speechSynthesis?.getVoices()
  }

  const say = useCallback(
    async (speaker: TalkieState['speaker'], text: string) => {
      setTalking(true)
      await speak({ speaker, text, muted })
      setTalking(false)
    },
    [muted],
  )

  const applyMute = (value: boolean) => {
    setMuted(value)
    setSpeechMuted(value)
    setSfxMuted(value)
    if (save) persist({ ...save, muted: value })
  }

  useEffect(() => {
    const onFirst = () => {
      void unlock()
    }
    window.addEventListener('pointerdown', onFirst, { once: true })
    window.addEventListener('keydown', onFirst, { once: true })
    return () => {
      window.removeEventListener('pointerdown', onFirst)
      window.removeEventListener('keydown', onFirst)
    }
  }, [])

  useEffect(() => {
    if (screen !== 'adventure' || !save) return
    idleRef.current = window.setInterval(() => {
      const hint = nextHint(save)
      setHighlight(hint.hotspotId)
      setTalkie({ speaker: 'sparky', line: hint.line })
      void say('sparky', hint.line)
    }, 15000)
    return () => window.clearInterval(idleRef.current)
  }, [save, say, screen])

  const bumpActivity = () => {
    window.clearInterval(idleRef.current)
    if (screen === 'adventure' && save) {
      idleRef.current = window.setInterval(() => {
        const hint = nextHint(save)
        setHighlight(hint.hotspotId)
        setTalkie({ speaker: 'sparky', line: hint.line })
        void say('sparky', hint.line)
      }, 15000)
    }
  }

  const handleResult = (result: ReturnType<typeof interact>) => {
    if (save && result.save.inventory.length > save.inventory.length) {
      const gained = result.save.inventory.find((item) => !save.inventory.includes(item))
      if (gained) {
        setPickup(spriteUrl(ITEM_SPRITES[gained]))
        window.setTimeout(() => setPickup(null), 700)
      }
    }
    persist(result.save)
    if (result.sfx) playSfx(result.sfx)
    const first = result.speech[0]
    if (first) {
      setTalkie(result.talkie ?? { speaker: first.speaker, line: first.text })
      void say(first.speaker, first.text)
    }
    if (result.talkie === null) setTalkie(null)
    if (result.open === 'customizer') setScreen('customizer')
    if (result.open === 'puzzle' && result.puzzleId) {
      setPuzzleId(result.puzzleId)
      setScreen('puzzle')
    }
    if (result.open === 'race' && result.raceTrack) {
      setRaceTrack(result.raceTrack)
      setScreen('race')
    }
    if (result.open === 'podium') setScreen('podium')
    setHighlight(null)
  }

  const onHotspot = (id: string) => {
    if (!save) return
    bumpActivity()
    playSfx('tap')
    if (id === 'playerSpot' || id.startsWith('playerSpot')) {
      setEditingRacer(true)
      setScreen('creator')
      void say('player', `I am ${save.racer.name}!`)
      return
    }
    const result = interact(save, verb, id, selectedItem)
    const helpful = JSON.stringify(result.save.flags) !== JSON.stringify(save.flags)
    if (!helpful) {
      randomTaps.current += 1
      if (randomTaps.current >= 4) {
        const hint = nextHint(save)
        setHighlight(hint.hotspotId)
        setTalkie({ speaker: 'sparky', line: hint.line })
        void say('sparky', hint.line)
        randomTaps.current = 0
        return
      }
    } else {
      randomTaps.current = 0
    }
    handleResult(result)
    setSelectedItem(null)
  }

  const startNew = (slot: number) => {
    setPendingSlot(slot)
    setEditingRacer(false)
    setScreen('creator')
    void say('narrator', 'Create your racer!')
  }

  const finishCreator = (racer: typeof DYLAN_PRESET) => {
    if (editingRacer && save) {
      persist({ ...save, racer })
      setEditingRacer(false)
      setScreen('adventure')
      void say('player', `I am ${racer.name}!`)
      return
    }
    const next = persist(createNewSave(pendingSlot, racer))
    setSave(next)
    setScreen('adventure')
    setTalkie({
      speaker: 'sparky',
      line: `Welcome to the Monster Garage, ${racer.name}! Tap me and the speech bubble to say hello.`,
    })
    void say('sparky', `Welcome to the Monster Garage, ${racer.name}!`)
  }

  const continueSlot = (slot: number) => {
    const loaded = loadSlot(slot)
    if (!loaded) return
    setSave(loaded)
    setMuted(loaded.muted)
    setSpeechMuted(loaded.muted)
    setSfxMuted(loaded.muted)
    setScreen(loaded.flags.champion ? 'podium' : 'adventure')
    void say('sparky', `Welcome back, ${loaded.racer.name}!`)
  }

  const saveNow = () => {
    if (!save) return
    persist(save)
    playSfx('save')
    void say('sparky', 'Game saved!')
  }

  const titleMute = () => applyMute(!muted)

  const creatorInitial = useMemo(() => (editingRacer && save ? save.racer : DYLAN_PRESET), [editingRacer, save])

  return (
    <div className="app-shell" onPointerDown={() => void unlock()}>
      {screen === 'title' && (
        <TitleScreen
          slots={slots}
          muted={muted}
          onContinue={continueSlot}
          onNew={startNew}
          onDelete={(slot) => {
            deleteSlot(slot)
            refreshSlots()
            void say('narrator', 'Save slot deleted.')
          }}
          onToggleMute={titleMute}
        />
      )}

      {screen === 'creator' && (
        <RacerCreator
          initial={creatorInitial}
          onSpeak={(text) => void say('narrator', text)}
          onDone={finishCreator}
          onCancel={() => setScreen(save && editingRacer ? 'adventure' : 'title')}
        />
      )}

      {save && (screen === 'adventure' || screen === 'customizer' || screen === 'puzzle') && (
        <div className="play-shell">
          <AdventureScene save={save} verb={verb} highlight={highlight} pickup={pickup} onHotspot={onHotspot} />
          <div className="hud-toggles">
            <button
              type="button"
              className="chip"
              data-testid="challenge-toggle"
              onClick={() => {
                const next = persist({ ...save, neverFail: !save.neverFail })
                void say('announcer', next.neverFail ? 'Never-Fail Fun is on!' : 'Challenge mode is on!')
              }}
            >
              {save.neverFail ? 'Never-Fail Fun' : 'Challenge'}
            </button>
            <button
              type="button"
              className="chip"
              data-testid="edit-racer"
              onClick={() => {
                setEditingRacer(true)
                setScreen('creator')
              }}
            >
              Edit racer
            </button>
          </div>
          {talkie && (
            <TalkieDialog
              talkie={talkie}
              racer={save.racer}
              talking={talking}
              onChoice={(id) => handleResult(chooseDialogue(save, id))}
              onClose={() => setTalkie(null)}
            />
          )}
          <VerbBar
            verb={verb}
            inventory={save.inventory}
            selectedItem={selectedItem}
            muted={muted}
            onVerb={(next) => {
              setVerb(next)
              void say('narrator', next === 'look' ? 'Look' : next === 'talk' ? 'Talk' : next === 'grab' ? 'Grab' : 'Use')
            }}
            onItem={(item) => {
              setSelectedItem(item)
              setVerb('use')
              void say('player', 'I have this!')
            }}
            onRepeat={() => void repeatLast()}
            onCustomizer={() => {
              persist(applyCustomization(save))
              setScreen('customizer')
              void say('sparky', 'Supercar customizer!')
            }}
            onSave={saveNow}
            onMute={() => applyMute(!muted)}
          />
        </div>
      )}

      {save && screen === 'customizer' && (
        <Customizer
          car={save.car}
          onSpeak={(text) => void say('narrator', text)}
          onChange={(car: CarCustomization) => persist({ ...save, car, flags: { ...save.flags, openedCustomizer: true } })}
          onClose={() => setScreen('adventure')}
        />
      )}

      {save && screen === 'puzzle' && puzzleId && (
        <PuzzleOverlay
          kind={puzzleId}
          onSpeak={(text) => void say('narrator', text)}
          onComplete={() => {
            handleResult(completePuzzle(save, puzzleId))
            setPuzzleId(null)
            setScreen('adventure')
          }}
          onClose={() => {
            setPuzzleId(null)
            setScreen('adventure')
          }}
        />
      )}

      {save && screen === 'race' && raceTrack && (
        <RaceView
          save={save}
          track={raceTrack}
          muted={muted}
          onCallout={(text) => void say('announcer', text)}
          onSfx={playSfx}
          onRepeat={() => void repeatLast()}
          onMute={() => applyMute(!muted)}
          onFinish={() => {
            handleResult(completeRace(save, raceTrack))
            setRaceTrack(null)
            if (raceTrack !== 'championship') setScreen('adventure')
          }}
        />
      )}

      {save && screen === 'podium' && <PodiumCelebration save={save} onDone={() => setScreen('adventure')} />}
    </div>
  )
}
