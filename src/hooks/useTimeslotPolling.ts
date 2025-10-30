import { useEffect, useState } from 'react'
import { useTimeslots } from './useTimeslots.ts'
import { useScenes } from './useScenes.ts'
import { activateScene, resetAllControls } from '../services/sceneActivationService.ts'
import type { Timeslot } from '../model/timeslot.ts'

export function useTimeslotPolling() {
    const { timeslots } = useTimeslots()
    const { scenes } = useScenes()
    const [activeTimeslot, setActiveTimeslot] = useState<Timeslot | null>(null)
    const [lastActivatedSceneId, setLastActivatedSceneId] = useState<string | null>(null)

    const timeToMinutes = (time: string): number => {
        const [hours, minutes] = time.split(':').map(Number)
        return hours * 60 + minutes
    }

    const getCurrentActiveTimeslot = (): Timeslot | null => {
        if (!timeslots || timeslots.length === 0) return null

        const now = new Date()
        const currentMinutes = now.getHours() * 60 + now.getMinutes()

        for (const timeslot of timeslots) {
            const startMinutes = timeToMinutes(timeslot.startTime)
            const endMinutes = timeToMinutes(timeslot.endTime)

            if (currentMinutes >= startMinutes && currentMinutes < endMinutes) {
                return timeslot
            }
        }

        return null
    }

    useEffect(() => {
        const checkAndActivateScene = async () => {
            const activeSlot = getCurrentActiveTimeslot()
            setActiveTimeslot(activeSlot)

            if (activeSlot) {
                if (lastActivatedSceneId !== activeSlot.sceneId) {
                    const scene = scenes?.find(s => s.id === activeSlot.sceneId)
                    if (scene) {
                        console.log(`Auto-activating scene: ${scene.naam}`)
                        await activateScene(scene)
                        setLastActivatedSceneId(activeSlot.sceneId)
                    }
                }
            } else {
                if (lastActivatedSceneId !== null) {
                    console.log('No active timeslot - resetting to defaults')
                    await resetAllControls()
                    setLastActivatedSceneId(null)
                }
            }
        }

        checkAndActivateScene()

        const interval = setInterval(checkAndActivateScene, 30000)

        return () => clearInterval(interval)
    }, [timeslots, scenes, lastActivatedSceneId])

    return {
        activeTimeslot,
        activeSceneId: activeTimeslot?.sceneId || null
    }
}
