// Hand-drawn numerals in the style of painted race car numbers.
// Each digit is a flat-ended stroke in a 60 x 100 box.
const digits = {
  0: 'M30 7.5C45 7.5 52.5 20 52.5 50S45 92.5 30 92.5S7.5 80 7.5 50S15 7.5 30 7.5Z',
  1: 'M36 0V100M13 23L36 8',
  2: 'M8 27C11 13 20 7.5 31 7.5C45 7.5 52.5 17 52.5 29C52.5 42 44 48 33 57C22 66 16 73 16 85V92.5H55',
  3: 'M7 7.5H47L28 40C44 40 52.5 50 52.5 66C52.5 83 43 92.5 29 92.5C17 92.5 10 86 7 75',
  4: 'M43 0V100M41 0L10 68.5H60',
  5: 'M51 7.5H15V45C20 40 25 38 31 38C45 38 52.5 49 52.5 65C52.5 82 43 92.5 29 92.5C17 92.5 10 86 7 75',
  6: 'M44 0C20 22 7.5 42 7.5 66C7.5 83 16 92.5 30 92.5S52.5 83 52.5 67S44 43 30 43C20 43 12 49 9 58',
  7: 'M5 7.5H51L24 100',
  8: 'M30 7.5C41 7.5 48 15 48 26S41 45 30 45S12 37 12 26S19 7.5 30 7.5ZM30 45C44 45 52.5 54 52.5 69S44 92.5 30 92.5S7.5 84 7.5 69S16 45 30 45Z',
}
const step = 68

export default function RaceNumber({ value, className }) {
  const chars = [...String(value)]
  return (
    <svg
      viewBox={`0 0 ${chars.length * step - 8} 100`}
      className={className}
      role="img"
      aria-label={String(value)}
      fill="none"
      stroke="currentColor"
      strokeWidth="15"
      strokeMiterlimit="2"
    >
      {chars.map((char, i) => (
        <path
          key={i}
          d={digits[char === '9' ? 6 : char]}
          transform={`translate(${i * step})${char === '9' ? ' rotate(180 30 50)' : ''}`}
        />
      ))}
    </svg>
  )
}
