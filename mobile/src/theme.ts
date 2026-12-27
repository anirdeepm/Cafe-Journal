// Visual tokens, copied from the web app's theme.css. Screens never hold raw brand colours.
export const C = {
  ink: '#151319', paper: '#fff', muted: '#565463', subtle: '#f2f1f6', line: '#dad9e2',
  iris: '#ddd9ff', focus: '#5633cc', attention: '#a62532', caution: '#fff2ca', mint: '#afffe0', lip: '#a38aff',
  roast: '#2e1a12', roastEdge: '#1a0d08', cream: '#fff8ea',
} as const;
export const FOIL = ['#c0a0ff', '#ffffff', '#8ff8ef', '#ffbbfa', '#fff6a0', '#b2e4ff'] as const;
export const F = { title: 'Big', celebrate: 'Bubble', body: 'DM', bold: 'DMBold' } as const;
export const S = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 32 } as const;
export const R = { control: 18, card: 22, pill: 999 } as const;
export const SHADOW = {
  light: 'inset 0 1.5px 0 #fff, 0 4px 7px #0000001a, 0 0 0 1.5px #1d1f2326',
  lightPressed: 'inset 0 1.5px 2px #1d1f231a, 0 1px 2px #0000001a, 0 0 0 1.5px #1d1f2338',
  dark: 'inset 0 1.5px 0 #fff2d480, 0 4px 7px #00000033, 0 0 0 1.5px #1a0d08',
  float: '0 2px 10px #39234717',
  card: '0 16px 23px -9px #261b4d55, 0 2px 3px #261b4d22',
  tabs: '0 -4px 14px #1d1f2314',
} as const;
