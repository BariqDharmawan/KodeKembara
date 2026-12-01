import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import Education from 'App/Models/Education'
import crypto from 'node:crypto'

const EDUCATIONS = [
  { code: 'E01', name: 'SMA', allowsOngoing: false },
  { code: 'E02', name: 'SMK jurusan lain', allowsOngoing: false },
  { code: 'E03', name: 'SMK Rekayasa Perangkat Lunak', allowsOngoing: false },
  { code: 'E04', name: 'Kuliah jurusan lain', allowsOngoing: true },
  { code: 'E05', name: 'D3 Sistem Informasi', allowsOngoing: true },
  { code: 'E06', name: 'S1 Sistem Informasi', allowsOngoing: true },
  { code: 'E07', name: 'S1 Informatika', allowsOngoing: true },
]

export default class extends BaseSeeder {
  public async run() {
    await Education.createMany(
      EDUCATIONS.map((education) => ({ id: crypto.randomUUID(), ...education }))
    )
  }
}
