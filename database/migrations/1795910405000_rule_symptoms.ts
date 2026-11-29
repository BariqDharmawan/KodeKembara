import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'rule_symptoms'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id', { primaryKey: true }).primary()
      table.uuid('rule_id').notNullable().references('id').inTable('rules').onDelete('CASCADE')
      table
        .uuid('symptom_id')
        .notNullable()
        .references('id')
        .inTable('symptoms')
        .onDelete('RESTRICT')
      table.unique(['rule_id', 'symptom_id'])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
