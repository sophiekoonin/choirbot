import { SectionBlock, ActionsBlock, HeaderBlock, Button } from '@slack/types'
import { AttendancePostSections, Emoji } from '../constants'

export type Link = {
  url: string
  label: string
}

export type BlockParams = {
  links: Link[]
  mainSong: string
  mainSongLink: string
  runThrough: string
  runThroughLink: string
  customColumnValue: string
  customColumnHeader: string
  notes: string
  showEmoji?: boolean
}

function getSongLink(songName: string, songLink: string): string {
  if (songLink == null || songLink === '') {
    return `${songName}`
  }
  if (songLink.includes(',')) {
    return `${songName} - ${songLink}`
  }
  return `<${songLink}|${songName}>`
}

export const introductionBlock = (text: string): SectionBlock => ({
  type: 'section',
  block_id: AttendancePostSections.INTRODUCTION,
  text: {
    type: 'mrkdwn',
    text
  }
})

export const headerBlock = (text: string): HeaderBlock => ({
  type: 'header',
  text: {
    type: 'plain_text',
    text
  }
})

export const attendanceEmojiBlock: SectionBlock = {
  type: 'section',
  block_id: 'thumbs',
  text: {
    type: 'mrkdwn',
    text: 'Please indicate whether or not you can attend tonight by reacting to this message with :thumbsup: (present) or :thumbsdown: (absent).'
  }
}

export const covidAttendanceEmojiBlock: SectionBlock = {
  type: 'section',
  block_id: 'thumbs-covid',
  text: {
    type: 'mrkdwn',
    text:
      `React with a 👍 emoji if you are planning to attend tonight.\n\n` +
      `Don't add 👍 if there are already 30 responses (this is the legal limit on outdoor gatherings).\n\n` +
      `Please remove your 👍 if you can no longer come, to free up the space for someone else.`
  }
}

export const musicalWarmupBlock: SectionBlock = {
  type: 'section',
  block_id: AttendancePostSections.MUSICAL_WARMUP,
  text: {
    type: 'mrkdwn',
    text: `If you want to lead musical warmup, respond with :${Emoji.MusicalWarmup}:.`
  }
}
export const genericWarmupBlock: SectionBlock = {
  type: 'section',
  block_id: AttendancePostSections.GENERAL_WARMUP,
  text: {
    type: 'mrkdwn',
    text: `If you want to lead warmup, respond with :${Emoji.GeneralWarmup}:.`
  }
}

export function mainSongBlock({
  mainSong,
  mainSongLink
}: Pick<BlockParams, 'mainSong' | 'mainSongLink'>): SectionBlock {
  return {
    type: 'section',
    block_id: AttendancePostSections.MAIN_SONG,
    text: {
      type: 'mrkdwn',
      text: `*We're singing*: ${getSongLink(mainSong, mainSongLink)}`
    }
  }
}

export function runThroughBlock({
  runThrough,
  runThroughLink
}: Pick<BlockParams, 'runThrough' | 'runThroughLink'>): SectionBlock | null {
  if (runThrough == null || runThrough === '') return null
  return {
    type: 'section',
    block_id: AttendancePostSections.RUN_THROUGH,
    text: {
      type: 'mrkdwn',
      text: `*Run through*: ${getSongLink(runThrough, runThroughLink)}`
    }
  }
}

export function notesBlock({
  notes,
  showEmoji = true
}: Pick<BlockParams, 'notes' | 'showEmoji'>): SectionBlock | null {
  if (notes == null || notes === '') return null
  return {
    type: 'section',
    block_id: AttendancePostSections.NOTES,
    text: {
      type: 'mrkdwn',
      text: `${showEmoji ? ':information_source: ' : ''}${notes}`
    }
  }
}

export function customColumnBlock({
  customColumnValue,
  customColumnHeader
}: Pick<
  BlockParams,
  'customColumnValue' | 'customColumnHeader'
>): SectionBlock | null {
  if (customColumnValue == null || customColumnValue === '') return null
  return {
    type: 'section',
    block_id: AttendancePostSections.CUSTOM_COLUMN,
    text: {
      type: 'mrkdwn',
      text: `*${customColumnHeader.trim()}*: ${customColumnValue}`
    }
  }
}

export const physicalWarmupBlock: SectionBlock = {
  type: 'section',
  block_id: AttendancePostSections.PHYSICAL_WARMUP,
  text: {
    type: 'mrkdwn',
    text: `To volunteer for physical warmup, respond with :${Emoji.PhysicalWarmup}:.`
  }
}

export const facilitatorBlock: SectionBlock = {
  type: 'section',
  block_id: AttendancePostSections.FACILITATOR,
  text: {
    type: 'mrkdwn',
    text: `Facilitator please volunteer with :${Emoji.Facilitator}:!`
  }
}

export function linksBlock({
  links
}: {
  links: Link[] | null
}): ActionsBlock | null {
  if (links == null || links.length === 0) return null
  return {
    type: 'actions',
    block_id: AttendancePostSections.LINKS,
    elements: links.map(
      (l, i) =>
        ({
          type: 'button',
          text: {
            type: 'plain_text',
            text: l.label,
            emoji: true
          },
          url: l.url,
          action_id: 'link_' + i
        }) as Button
    )
  }
}

export const AttendanceBlocks = {
  [AttendancePostSections.NOTES]: notesBlock,
  [AttendancePostSections.MUSICAL_WARMUP]: musicalWarmupBlock,
  [AttendancePostSections.PHYSICAL_WARMUP]: physicalWarmupBlock,
  [AttendancePostSections.GENERAL_WARMUP]: genericWarmupBlock,
  [AttendancePostSections.CUSTOM_COLUMN]: customColumnBlock,
  [AttendancePostSections.FACILITATOR]: facilitatorBlock,
  [AttendancePostSections.MAIN_SONG]: mainSongBlock,
  [AttendancePostSections.RUN_THROUGH]: runThroughBlock,
  [AttendancePostSections.LINKS]: linksBlock,
  [AttendancePostSections.ATTENDANCE_EMOJI]: attendanceEmojiBlock
}

export const initialIntroText = ':tada: Rehearsal day! :tada: <!channel>'
export const initialBlocks = [
  AttendancePostSections.MAIN_SONG,
  AttendancePostSections.ATTENDANCE_EMOJI
]
