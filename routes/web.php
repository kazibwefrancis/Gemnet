<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\IoTDashboardController;

// IoT Dashboard Routes
Route::get('/', [IoTDashboardController::class, 'welcome'])->name('welcome');
Route::get('/dashboard', [IoTDashboardController::class, 'index'])->name('dashboard');

// API Routes for IoT Dashboard
Route::get('/api/data', [IoTDashboardController::class, 'fetchData'])->name('api.data');
Route::get('/api/latest', [IoTDashboardController::class, 'latestReadings'])->name('api.latest');
Route::get('/api/export-csv', [IoTDashboardController::class, 'exportCsv'])->name('api.export-csv');
