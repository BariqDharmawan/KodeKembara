import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'consultation_educations'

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
        .uuid('education_id')
        .notNullable()
        .references('id')
        .inTable('educations')
        .onDelete('RESTRICT')
      table.enum('status', ['graduated', 'ongoing']).notNullable()
      table.unique(['consultation_id', 'education_id'])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
