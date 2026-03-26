import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import type { ChoreInstance } from '@/lib/types'

export function useChoreInstances() {
  const [instances, setInstances] = useLocalStorage<ChoreInstance[]>(
    'chores:choreInstances',
    [],
  )

  const getInstance = useCallback(
    (instanceId: string) => instances.find((i) => i.id === instanceId),
    [instances],
  )

  const upsertInstance = useCallback(
    (instance: ChoreInstance) => {
      setInstances((prev) => {
        const idx = prev.findIndex((i) => i.id === instance.id)
        if (idx === -1) return [...prev, instance]
        return prev.map((i) => (i.id === instance.id ? instance : i))
      })
    },
    [setInstances],
  )

  const markComplete = useCallback(
    (instanceId: string, definitionId: string, dueDate: string, assigneeId?: string) => {
      const existing = instances.find((i) => i.id === instanceId)
      upsertInstance({
        id: instanceId,
        definitionId,
        dueDate,
        assigneeId,
        ...existing,
        completedAt: new Date().toISOString(),
      })
    },
    [instances, upsertInstance],
  )

  const markIncomplete = useCallback(
    (instanceId: string, definitionId: string, dueDate: string, assigneeId?: string) => {
      const existing = instances.find((i) => i.id === instanceId)
      if (existing) {
        upsertInstance({ ...existing, completedAt: undefined })
      } else {
        upsertInstance({ id: instanceId, definitionId, dueDate, assigneeId })
      }
    },
    [instances, upsertInstance],
  )

  const reassign = useCallback(
    (instanceId: string, definitionId: string, dueDate: string, assigneeId: string | undefined) => {
      const existing = instances.find((i) => i.id === instanceId)
      upsertInstance({
        id: instanceId,
        definitionId,
        dueDate,
        ...existing,
        assigneeId,
      })
    },
    [instances, upsertInstance],
  )

  const removeInstancesForDefinition = useCallback(
    (definitionId: string) => {
      setInstances((prev) => prev.filter((i) => i.definitionId !== definitionId))
    },
    [setInstances],
  )

  return {
    instances,
    getInstance,
    markComplete,
    markIncomplete,
    reassign,
    removeInstancesForDefinition,
  }
}
