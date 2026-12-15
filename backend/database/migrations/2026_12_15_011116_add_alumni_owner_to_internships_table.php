<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('internships', function (Blueprint $table) {
            if (!Schema::hasColumn('internships', 'created_by')) {
                $table->unsignedBigInteger('created_by')->nullable()->after('id');
            }
            if (!Schema::hasColumn('internships', 'alumni_name')) {
                $table->string('alumni_name')->nullable()->after('created_by');
            }
        });
    }

    public function down(): void
    {
        Schema::table('internships', function (Blueprint $table) {
            $table->dropColumn(['created_by', 'alumni_name']);
        });
    }
};