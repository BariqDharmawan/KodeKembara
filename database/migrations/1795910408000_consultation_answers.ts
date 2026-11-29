import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'consultation_answers'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id', { primaryKey: true }).primary()
      table
        .uuid('consultation_id')
        .notNullable()
        .references('id')
        .inTable('consultations')
        .onDelete('CASCADE')
      table
        .uuid('symptom_id')
        .notNullable()
        .references('id')
        .inTable('symptoms')
        .onDelete('RESTRICT')
      table.decimal('user_cf', 3, 2).notNullable()
      table.unique(['consultation_id', 'symptom_id'])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
