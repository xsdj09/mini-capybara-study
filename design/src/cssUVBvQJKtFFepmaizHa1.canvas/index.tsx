import MiniCapybaraStudy from '../p6BuG9yHo1ThGQTrBPxCFa.prototype'

export const placements = [
  place(MiniCapybaraStudy, { id: 'mini-capybara-study', x: -59, y: -55, home: true, width: 557, height: 1248 }),
  place(MiniCapybaraStudy, { id: 'goose-question', x: 618, y: -55, start: { frame: 'hSLDkxewbFunYr5eaZUz2V' } }),
  place(MiniCapybaraStudy, { id: 'terms', x: 1128, y: -55, start: { frame: 'deMSSHmFpCW7LnZTRKnCay' } }),
  place(MiniCapybaraStudy, { id: 'closing', x: 1638, y: -55, start: { frame: 'hwApD2WDFM7CWR6XymMmNm' } }),
  place(MiniCapybaraStudy, { id: 'your-cards', x: 2148, y: -55, start: { frame: 'hayBemVxLTCs9UmDXTLJ2h' } }),
  place(MiniCapybaraStudy, { id: 'goose-correct', x: 618, y: 949, name: 'Goose Question · Correct', start: { frame: 'hSLDkxewbFunYr5eaZUz2V', args: { state: 'correct' } } }),
  place(MiniCapybaraStudy, { id: 'goose-wrong', x: 1128, y: 949, name: 'Goose Question · Wrong', start: { frame: 'hSLDkxewbFunYr5eaZUz2V', args: { state: 'wrong' } } }),
  place(MiniCapybaraStudy, { id: 'goose-pools', x: 1638, y: 949, name: 'Goose Question · Set done', start: { frame: 'hSLDkxewbFunYr5eaZUz2V', args: { state: 'pools', points: 35, pools: { cold: 2, warm: 3, hot: 1 } } } }),
]
