import { sql } from 'drizzle-orm'
import { integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { user } from './auth'

export const pokedex = sqliteTable('pokedex', {
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(current_timestamp)`),
  ndex: text('ndex').notNull(),
  form: integer('form').notNull().default(0),
  shiny: integer('shiny', { mode: 'boolean' }).notNull().default(false),
  value: integer('value', { mode: 'boolean' }).notNull().default(false),
  game: integer('game'),
}, table => [
  primaryKey({
    columns: [
      table.userId,
      table.ndex,
      table.form,
      table.shiny,
    ],
  }),
])

export type PokedexInput = typeof pokedex.$inferInsert
export type PokedexOutput = typeof pokedex.$inferSelect
