import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'consultation_results'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id', { primaryKey: true }).primary()
      table
        .uuid('consultation_id')
        .notNullable()
        .references('id')
        .inTable('consultations')
        .onDelete('CASCADE')
      table.uuid('career_id').notNullable().references('id').inTable('careers').onDelete('RESTRICT')
      table.decimal('combined_cf', 5, 4).notNullable()
      table.decimal('percentage', 5, 2).notNullable()
      table.tinyint('rank_order').unsigned().notNullable()
      table.json('explanation').nullable()
      table.unique(['consultation_id', 'career_id'])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
