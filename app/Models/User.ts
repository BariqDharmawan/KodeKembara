import { DateTime } from 'luxon'
import { BaseModel, column } from '@ioc:Adonis/Lucid/Orm'
import crypto from 'node:crypto'
import { TUserRole } from 'Contracts/types'
export default class User extends BaseModel {
  public static selfAssignPrimaryKey = true

  public static ROLE_USER: TUserRole[] = ['user', 'admin']

  @column({ isPrimary: true })
  public id: crypto.UUID

  @column()
  public name: string

  @column()
  public email: string

  @column({ serializeAs: null })
  public password: string

  @column()
  public role: TUserRole

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
