<?php

namespace App\Http\Controllers;

use App\Models\Internship;
use Illuminate\Http\Request;

class InternshipController extends Controller
{
    private function formatData(Internship $item)
    {
        return [
            'id' => $item->id,
            'posisi' => $item->posisi,
            'perusahaan' => $item->perusahaan,
            'lokasi' => $item->lokasi,
            'sistemKerja' => $item->sistem_kerja,
            'kuota' => $item->kuota,
            'logoURL' => $item->logo_url,
            'deskripsi' => $item->deskripsi,
        ];
    }

    public function index()
    {
        $items = Internship::latest()->get()->map(fn($item) => $this->formatData($item));
        return response()->json($items);
    }

    public function store(Request $request)
    {
        $item = Internship::create([
            'posisi' => $request->posisi,
            'perusahaan' => $request->perusahaan,
            'lokasi' => $request->lokasi,
            'sistem_kerja' => $request->sistemKerja ?? 'WFO',
            'kuota' => $request->kuota ?? 1,
            'logo_url' => $request->logoURL,
            'deskripsi' => $request->deskripsi,
            'created_by' => $request->created_by,
        ]);

        return response()->json($this->formatData($item), 201);
    }

    public function update(Request $request, $id)
    {
        $item = Internship::findOrFail($id);
        $item->update([
            'posisi' => $request->posisi ?? $item->posisi,
            'perusahaan' => $request->perusahaan ?? $item->perusahaan,
            'lokasi' => $request->lokasi ?? $item->lokasi,
            'sistem_kerja' => $request->sistemKerja ?? $item->sistem_kerja,
            'kuota' => $request->kuota ?? $item->kuota,
            'logo_url' => $request->logoURL ?? $item->logo_url,
            'deskripsi' => $request->deskripsi ?? $item->deskripsi,
        ]);

        return response()->json($this->formatData($item));
    }

    public function destroy($id)
    {
        Internship::findOrFail($id)->delete();
        return response()->json(['message' => 'Berhasil dihapus']);
    }
}