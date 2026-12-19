import { ActionsBlock, SectionBlock } from '@slack/web-api'
import {
  Link,
  linksBlock,
  mainSongBlock,
  notesBlock,
  runThroughBlock
} from '../slack/blocks/messages'
import { SpreadsheetData } from '../google/types'
import { format, nextDay, Day } from 'date-fns'
import { isBankHoliday } from '../utils'

export function getRehearsalMusicBlocks(
  {
    mainSong,
    mainSongLink,
    runThrough,
    runThroughLink,
    notes
  }: SpreadsheetData,
  dayOfWeek: string,
  links: Link[] | null
): (SectionBlock | ActionsBlock)[] {
  return [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `<!channel> Here's the plan for ${dayOfWeek}'s rehearsal!`
      }
    } as SectionBlock,
    notesBlock({ notes })!,
    mainSongBlock({ mainSong, mainSongLink }),
    runThroughBlock({ runThrough, runThroughLink }),
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: ':musical_note: Please give the recordings a listen before rehearsal.'
      }
    } as SectionBlock,
    linksBlock({ links })
  ].filter((block) => block != null)
}

export async function getRehearsalDateFromToday(rehearsalDay: string) {
  const today = new Date()
  const date = nextDay(today, parseInt(rehearsalDay) as Day)
  return {
    date,
    dayOfWeek: format(date, 'eeee'),
    dateString: format(date, 'dd/MM/yyyy'),
    isBankHoliday: await isBankHoliday(format(date, 'yyyy-MM-dd'))
  }
}
