<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    private function formatUser(User $u)
    {
        return [
            'id' => $u->id,
            'name' => $u->name,
            'identifier' => $u->identifier,
            'email' => $u->email,
            'role' => $u->role,
            'prodi' => $u->prodi,
            'semester' => $u->semester,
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
        ]);

        return response()->json([
            'success' => true,
            'user' => $this->formatUser($user),
        ], 201);
    }
}