<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Internship;
use App\Models\InternshipProgress;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema; 

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $defaultPassword = Hash::make('password123');

        // 1. AKUN ADMIN
        User::updateOrCreate(
            ['identifier' => 'admin01'],
            [
                'name' => 'Administrator PROVIA',
                'email' => 'admin@provia.ac.id',
                'password' => $defaultPassword,
                'role' => 'Admin',
                'prodi' => 'Informatika',
            ]
        );

        // 2. AKUN DOSEN PEMBIMBING (3 Dosen)
        $dosen1 = User::updateOrCreate(
            ['identifier' => '0412088501'],
            [
                'name' => 'Dr. Ir. Budi Santoso, M.Kom.',
                'email' => 'budi.santoso@provia.ac.id',
                'password' => $defaultPassword,
                'role' => 'Dosen',
                'prodi' => 'Informatika',
            ]
        );

        $dosen2 = User::updateOrCreate(
            ['identifier' => '0421058902'],
            [
                'name' => 'Siti Rahmawati, S.T., M.T.',
                'email' => 'siti.rahmawati@provia.ac.id',
                'password' => $defaultPassword,
                'role' => 'Dosen',
                'prodi' => 'Sistem Informasi',
            ]
        );

        $dosen3 = User::updateOrCreate(
            ['identifier' => '0409119103'],
            [
                'name' => 'Ahmad Fauzi Pratama, M.Cs.',
                'email' => 'ahmad.fauzi@provia.ac.id',
                'password' => $defaultPassword,
                'role' => 'Dosen',
                'prodi' => 'Informatika',
            ]
        );

        // 3. AKUN ALUMNI / MITRA PERUSAHAAN (4 Alumni)
        $alumni1 = User::updateOrCreate(
            ['identifier' => '1904101'],
            [
                'name' => 'Rizky Pratama Wijaya',
                'email' => 'rizky.wijaya@teknonusantara.co.id',
                'password' => $defaultPassword,
                'role' => 'Alumni',
                'prodi' => 'Informatika',
            ]
        );

        $alumni2 = User::updateOrCreate(
            ['identifier' => '1904102'],
            [
                'name' => 'Nadia Putri Maharani',
                'email' => 'nadia.putri@finatech.id',
                'password' => $defaultPassword,
                'role' => 'Alumni',
                'prodi' => 'Sistem Informasi',
            ]
        );

        $alumni3 = User::updateOrCreate(
            ['identifier' => '2004103'],
            [
                'name' => 'Dimas Aditya Nugraha',
                'email' => 'dimas.nugraha@cloudindo.net',
                'password' => $defaultPassword,
                'role' => 'Alumni',
                'prodi' => 'Informatika',
            ]
        );

        $alumni4 = User::updateOrCreate(
            ['identifier' => '2004104'],
            [
                'name' => 'Aulia Zahra Khairunnisa',
                'email' => 'aulia.zahra@kreatifdigital.id',
                'password' => $defaultPassword,
                'role' => 'Alumni',
                'prodi' => 'Desain Komunikasi Visual',
            ]
        );

        // 4. AKUN MAHASISWA (5 Mahasiswa dengan Dosen Pembimbing)
        $mahasiswaList = [
            [
                'identifier' => '2205601',
                'name' => 'Fery Harmawan',
                'email' => 'fery.harmawan@student.provia.ac.id',
                'prodi' => 'Informatika',
                'semester' => 6,
                'dosen_id' => $dosen1->id,
            ],
            [
                'identifier' => '2205602',
                'name' => 'Anisa Salsabila',
                'email' => 'anisa.salsabila@student.provia.ac.id',
                'prodi' => 'Sistem Informasi',
                'semester' => 6,
                'dosen_id' => $dosen2->id,
            ],
            [
                'identifier' => '2205603',
                'name' => 'Muhammad Farhan',
                'email' => 'm.farhan@student.provia.ac.id',
                'prodi' => 'Informatika',
                'semester' => 6,
                'dosen_id' => $dosen1->id,
            ],
            [
                'identifier' => '2205604',
                'name' => 'Clarissa Putri Andini',
                'email' => 'clarissa.andini@student.provia.ac.id',
                'prodi' => 'Sistem Informasi',
                'semester' => 6,
                'dosen_id' => $dosen2->id,
            ],
            [
                'identifier' => '2205605',
                'name' => 'Bagas Saputra',
                'email' => 'bagas.saputra@student.provia.ac.id',
                'prodi' => 'Informatika',
                'semester' => 7,
                'dosen_id' => $dosen3->id,
            ],
        ];

        foreach ($mahasiswaList as $mhs) {
            User::updateOrCreate(
                ['identifier' => $mhs['identifier']],
                [
                    'name' => $mhs['name'],
                    'email' => $mhs['email'],
                    'password' => $defaultPassword,
                    'role' => 'Mahasiswa',
                    'prodi' => $mhs['prodi'],
                    'semester' => $mhs['semester'],
                    'dosen_id' => $mhs['dosen_id'],
                ]
            );
        }

        // 5. DAFTAR TEMPAT MAGANG (6 Lowongan Variatif)
        $internships = [
            [
                'perusahaan' => 'PT Teknologi Nusantara Digital',
                'posisi' => 'Frontend Web Developer Intern',
                'lokasi' => 'Bandung, Jawa Barat (Hybrid)',
                'durasi' => '4 Bulan',
                'kuota' => 4,
                'deskripsi' => 'Mengembangkan antarmuka aplikasi web modern menggunakan React, Tailwind CSS, dan integrasi REST API bersama tim produk.',
                'alumni_name' => $alumni1->name,
                'created_by' => $alumni1->id,
            ],
            [
                'perusahaan' => 'PT Finatech Solusi Indonesia',
                'posisi' => 'Backend Laravel Engineer Intern',
                'lokasi' => 'Jakarta Selatan (WFO)',
                'durasi' => '6 Bulan',
                'kuota' => 3,
                'deskripsi' => 'Membangun layanan API berkinerja tinggi menggunakan Laravel, manajemen database MySQL, serta pengujian sistem pembayaran digital.',
                'alumni_name' => $alumni2->name,
                'created_by' => $alumni2->id,
            ],
            [
                'perusahaan' => 'PT CloudIndo Infrastruktur',
                'posisi' => 'Cloud & DevOps Engineer Intern',
                'lokasi' => 'Remote / WFH',
                'durasi' => '4 Bulan',
                'kuota' => 2,
                'deskripsi' => 'Membantu otomasi deployment CI/CD, pemantauan server Linux, dan pengelolaan container Docker di lingkungan cloud.',
                'alumni_name' => $alumni3->name,
                'created_by' => $alumni3->id,
            ],
            [
                'perusahaan' => 'Studio Kreatif Digital Bandung',
                'posisi' => 'UI/UX Product Designer Intern',
                'lokasi' => 'Bandung, Jawa Barat (WFO)',
                'durasi' => '3 Bulan',
                'kuota' => 3,
                'deskripsi' => 'Merancang wireframe, design system, dan prototipe interaktif di Figma berdasarkan riset kebutuhan pengguna.',
                'alumni_name' => $alumni4->name,
                'created_by' => $alumni4->id,
            ],
            [
                'perusahaan' => 'PT Finatech Solusi Indonesia',
                'posisi' => 'Data Analyst & Business Intelligence Intern',
                'lokasi' => 'Jakarta Selatan (Hybrid)',
                'durasi' => '5 Bulan',
                'kuota' => 2,
                'deskripsi' => 'Mengolah data transaksi menggunakan SQL dan Python serta menyusun dashboard visualisasi metrik bisnis.',
                'alumni_name' => $alumni2->name,
                'created_by' => $alumni2->id,
            ],
            [
                'perusahaan' => 'PT Teknologi Nusantara Digital',
                'posisi' => 'Quality Assurance (QA) Automation Intern',
                'lokasi' => 'Bandung, Jawa Barat (Hybrid)',
                'durasi' => '4 Bulan',
                'kuota' => 3,
                'deskripsi' => 'Menyusun skenario pengujian aplikasi web dan melakukan otomatisasi end-to-end testing sebelum rilis produksi.',
                'alumni_name' => $alumni1->name,
                'created_by' => $alumni1->id,
            ],
        ];

        $columns = Schema::getColumnListing('internships');

        foreach ($internships as $item) {
            // Hanya ambil key yang kolomnya benar-benar ada di tabel internships
            $filteredData = array_intersect_key($item, array_flip($columns));

            Internship::updateOrCreate(
                [
                    'perusahaan' => $filteredData['perusahaan'],
                    'posisi' => $filteredData['posisi'],
                ],
                $filteredData
            );
        }

        // 6. DATA DEFAULT PROGRES PENGAJUAN MAGANG
        $fery = User::where('identifier', '2205601')->first();
        $anisa = User::where('identifier', '2205602')->first();
        $farhan = User::where('identifier', '2205603')->first();
        $clarissa = User::where('identifier', '2205604')->first();

        $frontendJob = Internship::where('posisi', 'Frontend Web Developer Intern')->first();
        $backendJob = Internship::where('posisi', 'Backend Laravel Engineer Intern')->first();
        $uiuxJob = Internship::where('posisi', 'UI/UX Product Designer Intern')->first();

        if ($fery && $frontendJob) {
            InternshipProgress::updateOrCreate(
                ['student_id' => $fery->id, 'internship_id' => $frontendJob->id],
                [
                    'alumni_status' => 'accepted',
                    'dosen_status' => 'not_submitted',
                    'admin_status' => 'ongoing',
                ]
            );
        }

        if ($farhan && $frontendJob) {
            InternshipProgress::updateOrCreate(
                ['student_id' => $farhan->id, 'internship_id' => $frontendJob->id],
                [
                    'alumni_status' => 'pending',
                    'dosen_status' => 'not_submitted',
                    'admin_status' => 'ongoing',
                ]
            );
        }

        if ($anisa && $backendJob) {
            InternshipProgress::updateOrCreate(
                ['student_id' => $anisa->id, 'internship_id' => $backendJob->id],
                [
                    'alumni_status' => 'accepted',
                    'dosen_status' => 'not_submitted',
                    'admin_status' => 'ongoing',
                ]
            );
        }

        if ($clarissa && $uiuxJob) {
            InternshipProgress::updateOrCreate(
                ['student_id' => $clarissa->id, 'internship_id' => $uiuxJob->id],
                [
                    'alumni_status' => 'pending',
                    'dosen_status' => 'not_submitted',
                    'admin_status' => 'ongoing',
                ]
            );
        }
    }
}