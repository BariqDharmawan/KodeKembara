import Env from '@ioc:Adonis/Core/Env'
import Hash from '@ioc:Adonis/Core/Hash'
import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import User from 'App/Models/User'
import crypto from 'node:crypto'

export default class extends BaseSeeder {
  public async run() {
    await User.create({
      id: crypto.randomUUID(),
      name: 'Administrator',
      email: 'admin@kodekembara.com',
      password: await Hash.make(Env.get('ADMIN_PASSWORD', 'admin12345')),
      role: 'admin',
    })
  }
}
