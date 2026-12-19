import { Link } from '../slack/blocks/messages'

export type Team = {
  user_id: string
  active: boolean
  bot_user_id: string
  access_token: string
  intro_text: string
  facilitator_roulette: boolean
  rehearsal_reminders: boolean
  channel_id: string
  rehearsal_day: string
  google_sheet_id: string
  attendance_blocks: string[]
  links: Link[]
}
