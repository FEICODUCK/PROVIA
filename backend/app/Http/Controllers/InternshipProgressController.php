<?php

namespace App\Http\Controllers;

use App\Models\InternshipProgress;
use App\Models\User;
use App\Models\Internship;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Barryvdh\DomPDF\Facade\Pdf;

class InternshipProgressController extends Controller
{
    private function formatProgress(InternshipProgress $item)
    {
        $student = User::find($item->student_id);
        $dosen = ($student && !empty($student->dosen_id))
            ? User::find($student->dosen_id)
            : null;
        $internship = Internship::find($item->internship_id);

        return [
            'id' => $item->id,
            'internshipId' => $item->internship_id,
            'internshipOwnerId' => $internship->created_by ?? null,
            'internshipOwnerName' => $internship->alumni_name ?? '',
            'studentId' => $item->student_id,
            'studentName' => $student->name ?? 'Mahasiswa',
            'nim' => $student->identifier ?? '-',
            'dosenId' => $student->dosen_id ?? null,
            'dosenName' => $dosen->name ?? '-',
            'perusahaan' => $internship->perusahaan ?? '-',
            'posisi' => $internship->posisi ?? '-',
            'alumniStatus' => $item->alumni_status ?? 'pending',
            'reportTitle' => $item->report_title ?? '',
            'dosenStatus' => $item->dosen_status ?? 'not_submitted',
            'uploadedFileName' => $item->uploaded_file_name ?? '',
            'uploadedFileUrl' => $item->uploaded_file_url ?? '',
            'adminStatus' => $item->admin_status ?? 'ongoing',
            'certificateNumber' => $item->certificate_number ?? '',
            'certificateUrl' => $item->certificate_url ?? '',
        ];
    }

    public function index()
    {
        $items = InternshipProgress::latest()->get();
        return response()->json($items->map(fn($item) => $this->formatProgress($item)));
    }

    // Mahasiswa mengajukan tempat magang (POST /api/progress)
    public function store(Request $request)
    {
        $studentId = $request->input('studentId') ?? $request->input('student_id');
        $internshipId = $request->input('internshipId') ?? $request->input('internship_id');

        if (!$studentId || !$internshipId) {
            return response()->json([
                'message' => 'Data mahasiswa atau tempat magang tidak lengkap.'
            ], 422);
        }

        $existing = InternshipProgress::where('student_id', $studentId)
            ->where('internship_id', $internshipId)
            ->where('admin_status', '!=', 'cancelled')
            ->first();

        if ($existing) {
            return response()->json($this->formatProgress($existing), 200);
        }

        $progress = InternshipProgress::create([
            'student_id' => $studentId,
            'internship_id' => $internshipId,
            'alumni_status' => 'pending',
            'dosen_status' => 'not_submitted',
            'admin_status' => 'ongoing',
        ]);

        return response()->json($this->formatProgress($progress), 201);
    }

    // Mahasiswa mengunggah file laporan magang (POST /api/progress/{id}/upload)
    public function uploadReport(Request $request, $id)
    {
        $progress = InternshipProgress::findOrFail($id);

        $request->validate([
            'file' => 'required|file|mimes:pdf,doc,docx|max:10240',
            'reportTitle' => 'nullable|string|max:255',
        ]);

        $file = $request->file('file');
        $originalName = $file->getClientOriginalName();
        $path = $file->store('laporan', 'public');

        $progress->uploaded_file_name = $originalName;
        $progress->uploaded_file_url = asset('storage/' . $path);
        $progress->report_title = $request->input('reportTitle') ?: pathinfo($originalName, PATHINFO_FILENAME);
        $progress->dosen_status = 'submitted';
        $progress->save();

        return response()->json($this->formatProgress($progress));
    }

    private function generateCertificate(InternshipProgress $progress, ?string $approverName = null, ?string $approverNidn = null)
    {
        $student = User::find($progress->student_id);
        $dosen = ($student && !empty($student->dosen_id))
            ? User::find($student->dosen_id)
            : null;
        $internship = Internship::find($progress->internship_id);

        $dosenName = $approverName ?: ($dosen->name ?? 'Dosen Pembimbing Akademik');
        $dosenNidn = $approverNidn ?: ($dosen->identifier ?? '-');

        $certNumber = $progress->certificate_number ?: sprintf('PROVIA/CERT/%s/%04d', date('Y'), $progress->id);
        $fileName = 'sertifikat/Sertifikat_' . ($student->identifier ?? $progress->id) . '_' . $progress->id . '.pdf';

        if (!Storage::disk('public')->exists('sertifikat')) {
            Storage::disk('public')->makeDirectory('sertifikat');
        }

        $pdf = Pdf::loadView('certificate', [
            'certificateNumber' => $certNumber,
            'studentName' => $student->name ?? 'Mahasiswa',
            'nim' => $student->identifier ?? '-',
            'prodi' => $student->prodi ?? 'Informatika',
            'posisi' => $internship->posisi ?? '-',
            'perusahaan' => $internship->perusahaan ?? '-',
            'lokasi' => $internship->lokasi ?? 'Indonesia',
            'approvedByDosenName' => $dosenName,
            'approvedByDosenNidn' => $dosenNidn,
            'issuedDate' => now()->format('d F Y'),
        ])->setPaper('a4', 'landscape');

        Storage::disk('public')->put($fileName, $pdf->output());

        $progress->certificate_number = $certNumber;
        $progress->certificate_url = asset('storage/' . $fileName) . '?v=' . time();
    }

    public function update(Request $request, $id)
    {
        $progress = InternshipProgress::findOrFail($id);

        if ($request->has('alumniStatus')) {
            $progress->alumni_status = $request->alumniStatus;
        }

        if ($request->has('dosenStatus')) {
            $progress->dosen_status = $request->dosenStatus;

            if ($request->dosenStatus === 'revision' && $progress->admin_status === 'completed') {
                $progress->admin_status = 'ongoing';
            }
        }

        // Trigger saat Dosen klik "ACC Sertifikat"
        if ($request->boolean('issueCertificate') && $progress->admin_status !== 'cancelled') {
            $progress->dosen_status = 'approved';
            $progress->admin_status = 'completed';
            $this->generateCertificate(
                $progress,
                $request->input('approverName'),
                $request->input('approverNidn')
            );
        }

        if ($request->has('adminStatus')) {
            $progress->admin_status = $request->adminStatus;

            if ($request->adminStatus === 'completed' && empty($progress->certificate_url)) {
                $this->generateCertificate($progress);
            }
        }

        $progress->save();

        return response()->json($this->formatProgress($progress));
    }
}