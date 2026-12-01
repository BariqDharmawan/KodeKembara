import { DateTime } from 'luxon'
import {
  BaseModel,
  BelongsTo,
  ManyToMany,
  belongsTo,
  column,
  manyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import crypto from 'node:crypto'
import Career from './Career'
import Symptom from './Symptom'

export default class Rule extends BaseModel {
  public static selfAssignPrimaryKey = true

  @column({ isPrimary: true })
  public id: crypto.UUID

  @column()
  public code: string

  @column()
  public careerId: crypto.UUID

  @column({ consume: (value) => Number(value) })
  public expertCf: number

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @belongsTo(() => Career, { foreignKey: 'careerId' })
  public career: BelongsTo<typeof Career>

  @manyToMany(() => Symptom, { pivotTable: 'rule_symptoms' })
  public symptoms: ManyToMany<typeof Symptom>
}
