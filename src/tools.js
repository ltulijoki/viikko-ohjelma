export const paivat = [
  'Maanantai',
  'Tiistai',
  'Keskiviikko',
  'Torstai',
  'Perjantai',
  'Lauantai',
  'Sunnuntai',
]

const minToStr = min => (min < 10 ? '0' : '') + min

export const muotoileAika = (h, m, tuntinolla = false) =>
  `${tuntinolla ? minToStr(h) : h}:${minToStr(m)}`

export const taustavari = vari => {
  const r = parseInt(vari.slice(1, 3), 16)
  const g = parseInt(vari.slice(3, 5), 16)
  const b = parseInt(vari.slice(5, 7), 16)
  const summa = r + g + b
  return summa < 384 ? 'white' : 'black'
}

export const range = (min, max) => {
  let arr = []
  for (let i = min; i <= max; i++) arr.push(i)
  return arr
}
