import { DateTime } from 'luxon'
import { BaseModel, HasMany, column, hasMany } from '@ioc:Adonis/Lucid/Orm'
import crypto from 'node:crypto'
import EducationSymptom from './EducationSymptom'

export default class Education extends BaseModel {
  public static selfAssignPrimaryKey = true

  @column({ isPrimary: true })
  public id: crypto.UUID

  @column()
  public code: string

  @column()
  public name: string

  @column({ consume: (value) => Boolean(value) })
  public allowsOngoing: boolean

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @hasMany(() => EducationSymptom, { foreignKey: 'educationId' })
  public educationSymptoms: HasMany<typeof EducationSymptom>
}
