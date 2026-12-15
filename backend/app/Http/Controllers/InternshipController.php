<?php

namespace App\Http\Controllers;

use App\Models\Internship;
use Illuminate\Http\Request;

class InternshipController extends Controller
{
    public function index()
    {
        return response()->json(Internship::latest()->get());
    }

    public function store(Request $request)
    {
        $role = $request->user()?->role ?? $request->input('role');
        if ($role !== 'Alumni') {
            return response()->json([
                'message' => 'Akses ditolak. Hanya Alumni yang dapat menambahkan tempat magang.'
            ], 403);
        }

        $validated = $request->validate([
            'perusahaan' => 'required|string|max:255',
            'posisi' => 'required|string|max:255',
            'lokasi' => 'required|string|max:255',
            'sistem_kerja' => 'nullable|string|max:50',
            'kuota' => 'required|integer|min:1',
            'deskripsi' => 'required|string',
        ]);

        $validated['sistem_kerja'] = $request->input('sistemKerja') ?? $request->input('sistem_kerja') ?? 'WFO';
        $validated['created_by'] = $request->user()?->id ?? $request->input('createdById') ?? $request->input('created_by');
        $validated['alumni_name'] = $request->user()?->name ?? $request->input('alumniName') ?? $request->input('alumni_name');

        $internship = Internship::create($validated);

        return response()->json($internship, 201);
    }

    public function update(Request $request, $id)
    {
        $role = $request->user()?->role ?? $request->input('role');
        if ($role !== 'Alumni') {
            return response()->json([
                'message' => 'Akses ditolak. Hanya Alumni yang dapat mengubah tempat magang.'
            ], 403);
        }

        $internship = Internship::findOrFail($id);

        $validated = $request->validate([
            'perusahaan' => 'required|string|max:255',
            'posisi' => 'required|string|max:255',
            'lokasi' => 'required|string|max:255',
            'kuota' => 'required|integer|min:1',
            'deskripsi' => 'required|string',
        ]);

        $internship->update($validated);

        return response()->json($internship);
    }

    public function destroy(Request $request, $id)
    {
        $role = $request->user()?->role ?? $request->input('role');
        if ($role !== 'Alumni') {
            return response()->json([
                'message' => 'Akses ditolak. Hanya Alumni yang dapat menghapus tempat magang.'
            ], 403);
        }

        $internship = Internship::findOrFail($id);
        $internship->delete();

        return response()->json(['message' => 'Tempat magang berhasil dihapus.']);
    }
}