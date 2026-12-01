import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import Symptom from 'App/Models/Symptom'
import crypto from 'node:crypto'

const SYMPTOMS: Pick<Symptom, 'code' | 'name' | 'category'>[] = [
  { code: 'G01', name: 'Menyukai desain antarmuka', category: 'interest' },
  { code: 'G02', name: 'Menguasai logika dan algoritma', category: 'skill' },
  { code: 'G03', name: 'Teliti dalam menemukan kesalahan program', category: 'interest' },
  { code: 'G04', name: 'Menguasai basis data (SQL atau NoSQL)', category: 'skill' },
  { code: 'G05', name: 'Menguasai HTML, CSS, dan JavaScript', category: 'skill' },
  { code: 'G06', name: 'Menyukai pengembangan aplikasi mobile', category: 'interest' },
  {
    code: 'G07',
    name: 'Menyukai penyusunan skenario uji (test case) dan pendokumentasian bug',
    category: 'interest',
  },
  {
    code: 'G08',
    name: 'Menguasai framework antarmuka web (React, Angular, atau Vue)',
    category: 'skill',
  },
  {
    code: 'G09',
    name: 'Menyukai pengelolaan server, Linux, dan jaringan',
    category: 'interest',
  },
  { code: 'G10', name: 'Menguasai perancangan dan penggunaan API (REST)', category: 'skill' },
  { code: 'G11', name: 'Menguasai CI/CD dan kontainerisasi (Docker)', category: 'skill' },
  {
    code: 'G12',
    name: 'Menguasai layanan komputasi awan (AWS, Azure, atau GCP)',
    category: 'skill',
  },
  {
    code: 'G13',
    name: 'Menguasai pengembangan aplikasi Android atau iOS (Kotlin, Java, atau Swift)',
    category: 'skill',
  },
  {
    code: 'G14',
    name: 'Menguasai pengujian otomatis (Selenium, Cypress, atau Playwright)',
    category: 'skill',
  },
  {
    code: 'G15',
    name: 'Pernah menempuh mata kuliah atau pelatihan basis data dan pemrograman sisi server',
    category: 'education',
  },
  { code: 'G16', name: 'Berpengalaman membangun antarmuka web', category: 'experience' },
  {
    code: 'G17',
    name: 'Berpengalaman membangun API atau layanan sisi server',
    category: 'experience',
  },
  { code: 'G18', name: 'Berpengalaman membangun aplikasi mobile', category: 'experience' },
  {
    code: 'G19',
    name: 'Berpengalaman melakukan pengujian perangkat lunak (manual atau otomatis)',
    category: 'experience',
  },
  {
    code: 'G20',
    name: 'Menempuh pendidikan, pelatihan, atau sertifikasi jaringan, sistem operasi, atau komputasi awan',
    category: 'education',
  },
  {
    code: 'G21',
    name: 'Menempuh pendidikan formal di bidang perangkat lunak (SMK RPL, D3 SI, S1 SI, atau S1 Informatika)',
    category: 'education',
  },
]

export default class extends BaseSeeder {
  public async run() {
    await Symptom.createMany(
      SYMPTOMS.map((symptom) => ({
        id: crypto.randomUUID(),
        ...symptom,
        derivedOnly: symptom.code === 'G21',
      }))
    )
  }
}
