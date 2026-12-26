export const specialties = [
  ['General physician', 'General physician'],
  ['Gynecologist', 'Gynecology'],
  ['Dermatologist', 'Dermatology'],
  ['Pediatricians', 'Pediatrics'],
  ['Neurologist', 'Neurology'],
  ['Gastroenterologist', 'Gastroenterology'],
]
export function matchesSpecialty(name, query) {
  const normalized = (name || '').trim().toLowerCase()
  const words = specialties.find((pair) => pair.some((s) => s.toLowerCase() === normalized))
  return (words ? words.join(' ') : normalized).toLowerCase().includes(query.toLowerCase())
}
