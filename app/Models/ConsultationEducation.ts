import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import crypto from 'node:crypto'
import Education from './Education'

export default class ConsultationEducation extends BaseModel {
  public static selfAssignPrimaryKey = true

  @column({ isPrimary: true })
  public id: crypto.UUID

  @column()
  public consultationId: crypto.UUID

  @column()
  public educationId: crypto.UUID

  @column()
  public status: 'graduated' | 'ongoing'

  @belongsTo(() => Education, { foreignKey: 'educationId' })
  public education: BelongsTo<typeof Education>
}
