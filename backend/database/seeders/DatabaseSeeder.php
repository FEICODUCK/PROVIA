<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Internship;
use App\Models\InternshipProgress;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'id' => 1,
            'name' => 'Fery Harmawan',
            'identifier' => '2505619',
            'email' => 'fery.mahasiswa@provia.ac.id',
            'password' => Hash::make('123'),
            'role' => 'Mahasiswa',
            'prodi' => 'Informatika',
            'semester' => 6,
        ]);

        User::create([
            'id' => 2,
            'name' => 'Siti Aminah',
            'identifier' => 'AL-202101',
            'email' => 'siti.alumni@provia.ac.id',
            'password' => Hash::make('123'),
            'role' => 'Alumni',
        ]);

        User::create([
            'id' => 3,
            'name' => 'Dr. Budi Santoso, M.Kom.',
            'identifier' => '0412088501',
            'email' => 'budi.dosen@provia.ac.id',
            'password' => Hash::make('123'),
            'role' => 'Dosen',
        ]);

        User::create([
            'id' => 4,
            'name' => 'Fery Harmawan',
            'identifier' => 'admin',
            'email' => 'fery.admin@provia.ac.id',
            'password' => Hash::make('123'),
            'role' => 'Admin',
        ]);

        $intern1 = Internship::create([
            'posisi' => 'Frontend Developer Intern',
            'perusahaan' => 'PT Teknologi Nusantara',
            'lokasi' => 'Bandung, Jawa Barat',
            'sistem_kerja' => 'Hybrid',
            'kuota' => 3,
            'logo_url' => 'https://via.placeholder.com/48',
            'deskripsi' => 'Mengembangkan antarmuka web modern menggunakan React dan Tailwind CSS.',
            'created_by' => 2,
        ]);

        Internship::create([
            'posisi' => 'Backend Engineer Intern',
            'perusahaan' => 'PT Solusi Digital Mandiri',
            'lokasi' => 'Jakarta Selatan',
            'sistem_kerja' => 'WFO',
            'kuota' => 2,
            'logo_url' => 'https://via.placeholder.com/48',
            'deskripsi' => 'Membangun REST API menggunakan Laravel dan mengelola database MySQL.',
            'created_by' => 2,
        ]);

        InternshipProgress::create([
            'internship_id' => $intern1->id,
            'student_id' => 1,
            'alumni_status' => 'accepted',
            'report_title' => 'Laporan Magang - Frontend Developer',
            'dosen_status' => 'not_submitted',
            'admin_status' => 'ongoing',
        ]);
    }
}