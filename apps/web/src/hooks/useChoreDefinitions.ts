import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import type { ChoreDefinition } from '@/lib/types'

export function useChoreDefinitions() {
  const [definitions, setDefinitions] = useLocalStorage<ChoreDefinition[]>(
    'chores:choreDefinitions',
    [],
  )

  const addDefinition = useCallback(
    (def: Omit<ChoreDefinition, 'id'>) => {
      const newDef: ChoreDefinition = { ...def, id: crypto.randomUUID() }
      setDefinitions((prev) => [...prev, newDef])
      return newDef
    },
    [setDefinitions],
  )

  const updateDefinition = useCallback(
    (id: string, updates: Partial<Omit<ChoreDefinition, 'id'>>) => {
      setDefinitions((prev) =>
        prev.map((d) => (d.id === id ? { ...d, ...updates } : d)),
      )
    },
    [setDefinitions],
  )

  const removeDefinition = useCallback(
    (id: string) => {
      setDefinitions((prev) => prev.filter((d) => d.id !== id))
    },
    [setDefinitions],
  )

  return { definitions, addDefinition, updateDefinition, removeDefinition }
}
