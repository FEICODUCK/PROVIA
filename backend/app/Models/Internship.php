<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Internship extends Model
{
    protected $fillable = [
        'posisi', 'perusahaan', 'lokasi', 'sistem_kerja',
        'kuota', 'logo_url', 'deskripsi', 'created_by',
    ];
}