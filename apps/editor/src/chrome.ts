import type { Role } from './App.js'
import { pickerHex } from './colors.js'

export type SaveIndicatorState = 'saved' | 'pending' | 'error' | 'readonly'

export type SaveIndicator = {
  state: SaveIndicatorState
  label: string
}

export function saveIndicator(input: {
  role: Role
  conflict: boolean
  error: string
  busy: boolean
  dirty: boolean
  saved: boolean
  notice: string
}): SaveIndicator {
  if (input.role === 'viewer') return { state: 'readonly', label: 'View only' }
  if (input.conflict) return { state: 'error', label: 'Changes paused' }
  if (input.error) return { state: 'error', label: 'Could not save' }
  if (input.busy) return { state: 'pending', label: 'Saving…' }
  if (input.dirty) return { state: 'pending', label: 'Changes pending…' }
  return {
    state: 'saved',
    label: input.notice || (input.saved ? 'All changes saved' : 'Saved'),
  }
}

export const VIEWPORT_PRESETS = [
  { width: 1100, label: 'Desktop', icon: 'desktop' },
  { width: 768, label: 'Tablet', icon: 'tablet' },
  { width: 390, label: 'Mobile', icon: 'mobile' },
] as const

export type ActionTone = 'primary' | 'secondary' | 'ghost' | 'accent-soft'

const TONE_CLASSES: Record<ActionTone, string> = {
  primary: 'ui-btn ui-btn-primary',
  secondary: 'ui-btn ui-btn-secondary',
  ghost: 'ui-btn ui-btn-ghost',
  'accent-soft': 'ui-btn ui-btn-soft',
}

export function actionTone(tone: ActionTone): string {
  return TONE_CLASSES[tone]
}

export function alignmentLabel(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  return `${trimmed.charAt(0).toUpperCase()}${trimmed.slice(1)}`
}

export function colorSwatchHex(value: string, fallback = '#000000'): string {
  return pickerHex(value, fallback).toUpperCase()
}
