import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'

export default class extends BaseSeeder {
  private async runSeeder(Seeder: { default: typeof BaseSeeder }) {
    await new Seeder.default(this.client).run()
  }

  public async run() {
    await this.runSeeder(await import('../CareerSeeder'))
    await this.runSeeder(await import('../SymptomSeeder'))
    await this.runSeeder(await import('../RuleSeeder'))
    await this.runSeeder(await import('../EducationSeeder'))
    await this.runSeeder(await import('../EducationSymptomSeeder'))
    await this.runSeeder(await import('../AdminSeeder'))
  }
}
