import { describe, expect, it } from 'vitest'
import {
  actionTone,
  alignmentLabel,
  colorSwatchHex,
  saveIndicator,
  VIEWPORT_PRESETS,
} from '../src/chrome.js'

describe('editor chrome helpers', () => {
  it('computes semantic save indicator state and label', () => {
    expect(
      saveIndicator({
        role: 'viewer',
        conflict: false,
        error: '',
        busy: false,
        dirty: false,
        saved: false,
        notice: '',
      }),
    ).toEqual({ state: 'readonly', label: 'View only' })

    expect(
      saveIndicator({
        role: 'editor',
        conflict: true,
        error: '',
        busy: false,
        dirty: false,
        saved: false,
        notice: '',
      }),
    ).toEqual({ state: 'error', label: 'Changes paused' })

    expect(
      saveIndicator({
        role: 'editor',
        conflict: false,
        error: 'Network failed',
        busy: false,
        dirty: false,
        saved: false,
        notice: '',
      }),
    ).toEqual({ state: 'error', label: 'Could not save' })

    expect(
      saveIndicator({
        role: 'editor',
        conflict: false,
        error: '',
        busy: true,
        dirty: true,
        saved: false,
        notice: '',
      }),
    ).toEqual({ state: 'pending', label: 'Saving…' })

    expect(
      saveIndicator({
        role: 'editor',
        conflict: false,
        error: '',
        busy: false,
        dirty: true,
        saved: false,
        notice: '',
      }),
    ).toEqual({ state: 'pending', label: 'Changes pending…' })

    expect(
      saveIndicator({
        role: 'editor',
        conflict: false,
        error: '',
        busy: false,
        dirty: false,
        saved: true,
        notice: '',
      }),
    ).toEqual({ state: 'saved', label: 'All changes saved' })

    expect(
      saveIndicator({
        role: 'editor',
        conflict: false,
        error: '',
        busy: false,
        dirty: false,
        saved: false,
        notice: 'Section is locked.',
      }),
    ).toEqual({ state: 'saved', label: 'Section is locked.' })
  })

  it('defines canonical desktop, tablet, and mobile viewport presets', () => {
    expect(VIEWPORT_PRESETS).toEqual([
      { width: 1100, label: 'Desktop', icon: 'desktop' },
      { width: 768, label: 'Tablet', icon: 'tablet' },
      { width: 390, label: 'Mobile', icon: 'mobile' },
    ])
  })

  it('returns consistent button tone class names', () => {
    expect(actionTone('primary')).toBe('ui-btn ui-btn-primary')
    expect(actionTone('secondary')).toBe('ui-btn ui-btn-secondary')
    expect(actionTone('ghost')).toBe('ui-btn ui-btn-ghost')
    expect(actionTone('accent-soft')).toBe('ui-btn ui-btn-soft')
  })

  it('formats alignment keywords as crisp title-case labels', () => {
    expect(alignmentLabel('start')).toBe('Start')
    expect(alignmentLabel('left')).toBe('Left')
    expect(alignmentLabel('center')).toBe('Center')
    expect(alignmentLabel('right')).toBe('Right')
    expect(alignmentLabel('justify')).toBe('Justify')
    expect(alignmentLabel('')).toBe('')
  })

  it('formats resolved color values as uppercase hex readouts', () => {
    expect(colorSwatchHex('#7047eb')).toBe('#7047EB')
    expect(colorSwatchHex('rgb(25, 25, 25)')).toBe('#191919')
    expect(colorSwatchHex('', '#000000')).toBe('#000000')
  })
})
