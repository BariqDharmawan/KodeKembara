import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'education_symptoms'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id', { primaryKey: true }).primary()
      table
        .uuid('education_id')
        .notNullable()
        .references('id')
        .inTable('educations')
        .onDelete('CASCADE')
      table
        .uuid('symptom_id')
        .notNullable()
        .references('id')
        .inTable('symptoms')
        .onDelete('RESTRICT')
      table.decimal('cf_graduated', 3, 2).notNullable().defaultTo(0)
      table.decimal('cf_ongoing', 3, 2).notNullable().defaultTo(0)
      table.unique(['education_id', 'symptom_id'])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
