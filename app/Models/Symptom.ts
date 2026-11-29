import { DateTime } from 'luxon'
import { BaseModel, column } from '@ioc:Adonis/Lucid/Orm'
import crypto from 'node:crypto'

export default class Symptom extends BaseModel {
  public static selfAssignPrimaryKey = true

  @column({ isPrimary: true })
  public id: crypto.UUID

  @column()
  public code: string

  @column()
  public name: string

  @column()
  public category: 'interest' | 'skill' | 'experience' | 'education'

  @column({ consume: (value) => Boolean(value) })
  public derivedOnly: boolean

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
