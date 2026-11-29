import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import crypto from 'node:crypto'
import Education from './Education'
import Symptom from './Symptom'

export default class EducationSymptom extends BaseModel {
  public static selfAssignPrimaryKey = true

  @column({ isPrimary: true })
  public id: crypto.UUID

  @column()
  public educationId: crypto.UUID

  @column()
  public symptomId: crypto.UUID

  @column({ consume: (value) => Number(value) })
  public cfGraduated: number

  @column({ consume: (value) => Number(value) })
  public cfOngoing: number

  @belongsTo(() => Education, { foreignKey: 'educationId' })
  public education: BelongsTo<typeof Education>

  @belongsTo(() => Symptom, { foreignKey: 'symptomId' })
  public symptom: BelongsTo<typeof Symptom>
}
