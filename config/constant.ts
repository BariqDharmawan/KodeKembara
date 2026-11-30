const PROFICIENCY_OPTIONS = [
  { label: 'Tidak sama sekali', user_cf: 0 },
  { label: 'Sangat kurang', user_cf: 0.2 },
  { label: 'Kurang', user_cf: 0.4 },
  { label: 'Cukup', user_cf: 0.6 },
  { label: 'Baik', user_cf: 0.8 },
  { label: 'Sangat baik', user_cf: 1 },
]

const ANSWER_OPTIONS = {
  interest: PROFICIENCY_OPTIONS,
  skill: PROFICIENCY_OPTIONS,
  experience: [
    { label: 'Belum pernah', user_cf: 0 },
    { label: 'Kurang dari 3 bulan', user_cf: 0.2 },
    { label: '3 sampai 5 bulan', user_cf: 0.4 },
    { label: '6 sampai 11 bulan', user_cf: 0.6 },
    { label: '12 sampai 23 bulan', user_cf: 0.8 },
    { label: '24 bulan atau lebih', user_cf: 1 },
  ],
  education: [
    { label: 'Tidak pernah', user_cf: 0 },
    { label: 'Pernah mengenal materinya', user_cf: 0.2 },
    { label: 'Belajar mandiri atau kursus daring tanpa sertifikat', user_cf: 0.4 },
    { label: 'Mata kuliah terkait lulus', user_cf: 0.6 },
    {
      label: 'Mata kuliah terkait lulus dengan nilai B atau lebih, atau pelatihan bersertifikat',
      user_cf: 0.8,
    },
    { label: 'Sertifikasi profesi di bidang tersebut', user_cf: 1 },
  ],
}

const CF_SCALE = [0, 0.2, 0.4, 0.6, 0.8, 1]

export { ANSWER_OPTIONS, CF_SCALE }
