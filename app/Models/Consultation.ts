import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, HasMany, belongsTo, column, hasMany } from '@ioc:Adonis/Lucid/Orm'
import crypto from 'node:crypto'
import ConsultationAnswer from './ConsultationAnswer'
import ConsultationEducation from './ConsultationEducation'
import ConsultationResult from './ConsultationResult'
import User from './User'

export default class Consultation extends BaseModel {
  public static selfAssignPrimaryKey = true

  @column({ isPrimary: true })
  public id: crypto.UUID

  @column()
  public userId: crypto.UUID | null

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @belongsTo(() => User, { foreignKey: 'userId' })
  public user: BelongsTo<typeof User>

  @hasMany(() => ConsultationAnswer, { foreignKey: 'consultationId' })
  public answers: HasMany<typeof ConsultationAnswer>

  @hasMany(() => ConsultationResult, { foreignKey: 'consultationId' })
  public results: HasMany<typeof ConsultationResult>

  @hasMany(() => ConsultationEducation, { foreignKey: 'consultationId' })
  public educations: HasMany<typeof ConsultationEducation>
}
