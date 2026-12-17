import { Avatar, AvatarFallback } from '@/components/ui/avatar'

export function Initials({ name }: { name: string }) {
  const words = name.trim().split(/\s+/)
  const letters = words[0][0] + (words.length > 1 ? words.at(-1)![0] : '')
  return <Avatar className="initials" aria-hidden="true">
    <AvatarFallback>{letters.toUpperCase()}</AvatarFallback>
  </Avatar>
}
