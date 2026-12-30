// Every animation in a drawing runs on the same clock as its captions.
// Cue numbers refer to the captions in order. A range like "1-3" includes both ends.
const beat = 2000
const fade = 320

export function createProjectMotion(figure, count) {
  const cycle = beat * count
  const animations = []
  const each = (selector, apply) => figure.querySelectorAll(selector).forEach(apply)

  function animate(node, frames, duration = cycle, delay = 0) {
    const animation = node.animate(frames, { duration, delay, iterations: Infinity })
    animations.push(animation)
  }

  // Starting one loop early lets the last cue fade into the first at the seam.
  function cue(node, range, before, active) {
    const [start, end = start] = range.split('-').map(Number)
    const hold = (end - start + 1) / count
    animate(node, [
      { ...before, offset: 0, easing: 'ease-out' },
      { ...active, offset: fade / cycle },
      { ...active, offset: hold, easing: 'ease-in' },
      { ...before, offset: hold + fade / cycle },
      { ...before, offset: 1 },
    ], cycle, start * beat - cycle)
  }

  // Fade out before the next title enters, including the last-to-first transition.
  const exit = fade * .4
  each('[data-caption]', node => animate(node, [
    { opacity: 0, translate: '0 5px', offset: 0, easing: 'ease-out' },
    { opacity: 1, translate: '0 0', offset: (fade - exit) / cycle },
    { opacity: 1, translate: '0 0', offset: (beat - exit) / cycle, easing: 'ease-in' },
    { opacity: 0, translate: '0 -5px', offset: beat / cycle },
    { opacity: 0, translate: '0 -5px', offset: 1 },
  ], cycle, Number(node.dataset.caption) * beat - cycle + exit))
  const captions = animations.slice()
  each('[data-lit]', node => cue(node, node.dataset.lit, { fill: 'var(--paper)' }, { fill: 'var(--lit)' }))
  each('[data-show]', node => cue(node, node.dataset.show, { opacity: 0 }, { opacity: 1 }))
  each('[data-shift]', node => cue(node, node.dataset.shift, { translate: '0 0' }, { translate: node.dataset.by }))

  each('.signal', node => animate(node, [
    { strokeDashoffset: '6px' }, { strokeDashoffset: '-94px' },
  ], beat))
  each('[data-float]', node => animate(node, [
    { translate: '0 0', easing: 'ease-in-out' },
    { translate: '0 -6px', easing: 'ease-in-out' },
    { translate: '0 0' },
  ], beat * 2, -Number(node.dataset.float) * 300))
  each('.scan', node => animate(node, [
    { translate: '0 55px', easing: 'ease-in-out' },
    { translate: '0 -55px', easing: 'ease-in-out' },
    { translate: '0 55px' },
  ], beat * 2))

  return {
    start(time = fade, running) {
      if (running) {
        // SVG paths and composited captions may become ready on different frames.
        const startTime = document.timeline.currentTime - time
        for (const animation of animations) animation.startTime = startTime
        return
      }
      for (const animation of animations) {
        animation.pause()
        animation.currentTime = time
      }
      // When paused mid-fade, keep the drawing still and its caption legible.
      if (time % beat < fade) {
        const boundary = time - time % beat
        for (const caption of captions) {
          caption.currentTime = boundary + (time % beat < exit ? 0 : fade)
        }
      }
    },
    get currentTime() {
      return animations[0].currentTime
    },
    dispose() {
      for (const animation of animations) animation.cancel()
    },
  }
}
