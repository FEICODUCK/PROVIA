<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('internship_progress', function (Blueprint $table) {
            // Ubah admin_status menjadi string agar menerima 'completed'
            $table->string('admin_status')->default('ongoing')->change();

            if (!Schema::hasColumn('internship_progress', 'certificate_number')) {
                $table->string('certificate_number')->nullable()->after('admin_status');
            }
            if (!Schema::hasColumn('internship_progress', 'certificate_url')) {
                $table->string('certificate_url')->nullable()->after('certificate_number');
            }
        });
    }

    public function down(): void
    {
        //
    }
};