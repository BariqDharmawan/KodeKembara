import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import type { FiredRule } from 'App/Services/InferenceService'
import crypto from 'node:crypto'
import Career from './Career'

export default class ConsultationResult extends BaseModel {
  public static selfAssignPrimaryKey = true

  @column({ isPrimary: true })
  public id: crypto.UUID

  @column()
  public consultationId: crypto.UUID

  @column()
  public careerId: crypto.UUID

  @column({ consume: (value) => Number(value) })
  public combinedCf: number

  @column({ consume: (value) => Number(value) })
  public percentage: number

  @column()
  public rankOrder: number

  @column({
    prepare: (v) => JSON.stringify(v),
    consume: (v) => (typeof v === 'string' ? JSON.parse(v) : v),
  })
  public explanation: {
    fired_rules: FiredRule[]
    to_improve?: string[]
  }

  @belongsTo(() => Career, { foreignKey: 'careerId' })
  public career: BelongsTo<typeof Career>
}
