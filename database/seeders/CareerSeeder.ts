import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import Career from 'App/Models/Career'
import crypto from 'node:crypto'

const CAREERS = [
  { code: 'P01', title: 'Frontend Developer', description: 'Membangun antarmuka pengguna' },
  {
    code: 'P02',
    title: 'Backend Developer',
    description: 'Membangun logika sisi server, basis data, dan API',
  },
  {
    code: 'P03',
    title: 'Mobile Developer',
    description: 'Membangun aplikasi untuk Android dan iOS',
  },
  {
    code: 'P04',
    title: 'QA Engineer',
    description: 'Menyusun kasus uji, menguji, dan mendokumentasikan bug',
  },
  {
    code: 'P05',
    title: 'DevOps Engineer',
    description: 'Mengelola deployment, CI/CD, dan infrastruktur',
  },
]

export default class extends BaseSeeder {
  public async run() {
    await Career.createMany(CAREERS.map((career) => ({ id: crypto.randomUUID(), ...career })))
  }
}
