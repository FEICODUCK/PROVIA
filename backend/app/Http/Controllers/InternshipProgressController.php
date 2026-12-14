<?php

namespace App\Http\Controllers;

use App\Models\InternshipProgress;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class InternshipProgressController extends Controller
{
    private function formatProgress(InternshipProgress $p)
    {
        return [
            'id' => $p->id,
            'internshipId' => $p->internship_id,
            'studentId' => $p->student_id,
            'studentName' => $p->student->name ?? 'Mahasiswa',
            'nim' => $p->student->identifier ?? '-',
            'perusahaan' => $p->internship->perusahaan ?? '-',
            'posisi' => $p->internship->posisi ?? '-',
            'alumniStatus' => $p->alumni_status,
            'reportTitle' => $p->report_title ?? '',
            'uploadedFileName' => $p->uploaded_file_name ?? '',
            'uploadedFileUrl' => $p->uploaded_file_url ?? '',
            'dosenStatus' => $p->dosen_status,
            'adminStatus' => $p->admin_status,
        ];
    }

    public function index()
    {
        $list = InternshipProgress::with(['student', 'internship'])
            ->latest()
            ->get()
            ->map(fn($p) => $this->formatProgress($p));

        return response()->json($list);
    }

    // Mahasiswa mengajukan magang dari Card / Detail Perusahaan
    public function store(Request $request)
    {
        // Cek apakah mahasiswa sudah diterima di tempat magang mana pun (dan tidak dibatalkan admin)
        $alreadyAccepted = InternshipProgress::where('student_id', $request->student_id)
            ->where('alumni_status', 'accepted')
            ->where('admin_status', '!=', 'cancelled')
            ->exists();

        if ($alreadyAccepted) {
            return response()->json([
                'success' => false,
                'message' => 'Kamu sudah diterima di tempat magang dan tidak dapat mendaftar ke tempat magang lain.',
            ], 422);
        }

        $existing = InternshipProgress::with(['student.dosenPembimbing', 'internship'])
            ->where('student_id', $request->student_id)
            ->where('internship_id', $request->internship_id)
            ->first();

        if ($existing) {
            return response()->json($this->formatProgress($existing));
        }

        $created = InternshipProgress::create([
            'student_id' => $request->student_id,
            'internship_id' => $request->internship_id,
            'alumni_status' => 'pending',
            'dosen_status' => 'not_submitted',
            'admin_status' => 'ongoing',
        ]);

        $created->load(['student.dosenPembimbing', 'internship']);
        return response()->json($this->formatProgress($created), 201);
    }

    // Update ACC Alumni, ACC Dosen, atau Status Admin
    public function update(Request $request, $id)
    {
        $progress = InternshipProgress::with(['student', 'internship'])->findOrFail($id);

        if ($request->has('alumniStatus')) {
            $progress->alumni_status = $request->alumniStatus;
        }
        if ($request->has('dosenStatus')) {
            $progress->dosen_status = $request->dosenStatus;
        }
        if ($request->has('adminStatus')) {
            $progress->admin_status = $request->adminStatus;
        }

        $progress->save();
        return response()->json($this->formatProgress($progress));
    }

    // Upload File Laporan langsung ke Storage Laravel
    public function uploadReport(Request $request, $id)
    {
        $request->validate([
            'file' => 'required|file|mimes:pdf,doc,docx|max:10240',
        ]);

        $progress = InternshipProgress::with(['student', 'internship'])->findOrFail($id);
        $file = $request->file('file');
        $path = $file->store('laporan-magang', 'public');

        $progress->update([
            'report_title' => $request->reportTitle ?: pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
            'uploaded_file_name' => $file->getClientOriginalName(),
            'uploaded_file_url' => asset('storage/' . $path),
            'dosen_status' => 'pending',
        ]);

        return response()->json($this->formatProgress($progress));
    }
}