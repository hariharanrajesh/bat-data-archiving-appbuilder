export type Frequency = 'daily' | 'weekly' | 'custom'

const DAY_MAP: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6
}

export function generateCron(
  frequency: Frequency,
  time: string,
  dayOfWeek?: string,
  customCron?: string
): string {

  // Custom Cron
  if (frequency === 'custom') {
    return (customCron || '').trim()
  }

  const [hourStr = '2', minuteStr = '0'] = time.split(':')
  const hour = Number(hourStr)
  const minute = Number(minuteStr)

  // Weekly
  if (frequency === 'weekly') {
    const cronDay = DAY_MAP[dayOfWeek || 'Sunday']
    return `${minute} ${hour} * * ${cronDay}`
  }

  // Daily
  return `${minute} ${hour} * * *`
}