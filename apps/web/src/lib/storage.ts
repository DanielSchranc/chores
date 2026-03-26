const KEYS = {
  teamMembers: 'chores:teamMembers',
  choreDefinitions: 'chores:choreDefinitions',
  choreInstances: 'chores:choreInstances',
} as const

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function save<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export const storage = {
  loadTeamMembers: <T>() => load<T[]>(KEYS.teamMembers, [] as T[]),
  saveTeamMembers: <T>(members: T[]) => save(KEYS.teamMembers, members),

  loadChoreDefinitions: <T>() => load<T[]>(KEYS.choreDefinitions, [] as T[]),
  saveChoreDefinitions: <T>(defs: T[]) =>
    save(KEYS.choreDefinitions, defs),

  loadChoreInstances: <T>() => load<T[]>(KEYS.choreInstances, [] as T[]),
  saveChoreInstances: <T>(instances: T[]) =>
    save(KEYS.choreInstances, instances),
}
