import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const voices = sqliteTable('voices', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  referenceAudioPath: text('reference_audio_path').notNull(),
  referenceText: text('reference_text').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
})

export type Voice = typeof voices.$inferSelect
export type NewVoice = typeof voices.$inferInsert
