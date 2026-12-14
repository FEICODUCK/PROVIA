<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InternshipProgress extends Model
{
    protected $table = 'internship_progress';

    protected $fillable = [
        'internship_id', 'student_id', 'alumni_status',
        'report_title', 'uploaded_file_name', 'uploaded_file_url',
        'dosen_status', 'admin_status',
    ];

    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function internship()
    {
        return $this->belongsTo(Internship::class, 'internship_id');
    }
}