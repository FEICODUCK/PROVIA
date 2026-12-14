<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\InternshipController;
use App\Http\Controllers\InternshipProgressController;

Route::get('/users', [AuthController::class, 'index']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

Route::apiResource('internships', InternshipController::class);

Route::get('/progress', [InternshipProgressController::class, 'index']);
Route::post('/progress', [InternshipProgressController::class, 'store']);
Route::patch('/progress/{id}', [InternshipProgressController::class, 'update']);
Route::post('/progress/{id}/upload', [InternshipProgressController::class, 'uploadReport']);
Route::delete('/users/{id}', [AuthController::class, 'destroy']);