import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id', { primaryKey: true }).primary()
      table.string('name', 100).notNullable()
      table.string('email', 150).notNullable().unique()
      table.string('password', 255).notNullable()
      table.enum('role', ['user', 'admin']).notNullable().defaultTo('user')
      table.timestamp('created_at', { useTz: true })
      table.timestamp('updated_at', { useTz: true })
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
