import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import crypto from 'node:crypto'
import Symptom from './Symptom'

export default class ConsultationAnswer extends BaseModel {
  public static selfAssignPrimaryKey = true

  @column({ isPrimary: true })
  public id: crypto.UUID

  @column()
  public consultationId: crypto.UUID

  @column()
  public symptomId: crypto.UUID

  @column({ consume: (value) => Number(value) })
  public userCf: number

  @belongsTo(() => Symptom, { foreignKey: 'symptomId' })
  public symptom: BelongsTo<typeof Symptom>
}
