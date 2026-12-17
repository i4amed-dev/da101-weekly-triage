import { Avatar, AvatarFallback } from '@/components/ui/avatar'

export function Initials({ name }: { name: string }) {
  const words = name.trim().split(/\s+/)
  const letters = words[0][0] + (words.length > 1 ? words.at(-1)![0] : '')
  const tone = (letters.charCodeAt(0) + letters.charCodeAt(1)) % 5
  return <Avatar className="initials" data-tone={tone} aria-hidden="true">
    <AvatarFallback>{letters.toUpperCase()}</AvatarFallback>
  </Avatar>
}
