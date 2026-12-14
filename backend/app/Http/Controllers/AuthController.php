<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    private function formatUser(User $user)
    {
        $user->loadMissing('dosenPembimbing');

        return [
            'id' => $user->id,
            'name' => $user->name,
            'identifier' => $user->identifier,
            'email' => $user->email,
            'role' => $user->role,
            'prodi' => $user->prodi,
            'semester' => $user->semester,
            'dosenId' => $user->dosen_id,
            'dosenName' => $user->dosenPembimbing ? $user->dosenPembimbing->name : null,
        ];
    }

    // Ambil semua akun (untuk halaman Kelola Akun & statistik Dashboard Admin)
    public function index()
    {
        return response()->json(
            User::all()->map(fn($u) => $this->formatUser($u))
        );
    }

    // Login (Mahasiswa, Alumni, Dosen, Admin)
    public function login(Request $request)
    {
        $user = User::where('role', $request->role)
            ->where(function ($q) use ($request) {
                $q->where('identifier', $request->identifier)
                  ->orWhere('email', $request->identifier);
            })
            ->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'NIM/Email atau kata sandi salah.',
            ], 401);
        }

        return response()->json([
            'success' => true,
            'user' => $this->formatUser($user),
        ]);
    }

    // Register Mahasiswa atau Pendaftaran Akun oleh Admin
    public function register(Request $request)
    {
        $exists = User::where('identifier', $request->identifier)
            ->orWhere('email', $request->email)
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'NIM/ID atau Email sudah terdaftar.',
            ], 422);
        }

        $user = User::create([
            'name' => $request->name,
            'identifier' => $request->identifier,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role ?? 'Mahasiswa',
            'prodi' => $request->prodi ?? ($request->role === 'Mahasiswa' ? 'Informatika' : null),
            'semester' => $request->semester ?? ($request->role === 'Mahasiswa' ? 6 : null),
            'dosen_id' => ($request->role ?? 'Mahasiswa') === 'Mahasiswa' ? $request->dosen_id : null,
        ]);

        return response()->json([
            'success' => true,
            'user' => $this->formatUser($user),
        ], 201);
    }

    // Edit data akun oleh Admin
    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        // Pastikan identifier/email tidak bentrok dengan akun lain
        $exists = User::where('id', '!=', $id)
            ->where(function ($q) use ($request) {
                $q->where('identifier', $request->identifier)
                  ->orWhere('email', $request->email);
            })
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'NIDN/ID atau Email sudah digunakan oleh akun lain.',
            ], 422);
        }

        $dataToUpdate = [
            'name' => $request->name,
            'identifier' => $request->identifier,
            'email' => $request->email,
            'role' => $request->role,
            'prodi' => $request->role === 'Mahasiswa' ? ($request->prodi ?? $user->prodi) : null,
            'semester' => $request->role === 'Mahasiswa' ? ($request->semester ?? $user->semester) : null,
            'dosen_id' => $request->role === 'Mahasiswa' ? ($request->dosen_id ?? null) : null,
        ];

        // Kata sandi hanya diubah jika Admin mengisi kolom password baru
        if (!empty($request->password)) {
            $dataToUpdate['password'] = Hash::make($request->password);
        }

        $user->update($dataToUpdate);

        return response()->json([
            'success' => true,
            'message' => 'Data akun berhasil diperbarui.',
            'user' => $this->formatUser($user),
        ]);
    }

    // Hapus akun oleh Admin
    public function destroy($id)
    {
        $user = User::findOrFail($id);

        if ($user->role === 'Admin') {
            return response()->json([
                'success' => false,
                'message' => 'Akun Administrator tidak dapat dihapus.',
            ], 403);
        }

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'Akun berhasil dihapus.',
        ]);
    }

    
}