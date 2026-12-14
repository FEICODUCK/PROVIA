<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('internship_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('internship_id')->constrained('internships')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->enum('alumni_status', ['pending', 'accepted', 'rejected'])->default('pending');
            $table->string('report_title')->nullable();
            $table->string('uploaded_file_name')->nullable();
            $table->text('uploaded_file_url')->nullable();
            $table->enum('dosen_status', ['not_submitted', 'pending', 'approved', 'revision'])->default('not_submitted');
            $table->enum('admin_status', ['ongoing', 'cancelled'])->default('ongoing');
            $table->timestamps();

            $table->unique(['student_id', 'internship_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('internship_progress');
    }
};
