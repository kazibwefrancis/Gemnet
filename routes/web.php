<?php

use Illuminate\Support\Facades\Route;

// IoT Welcome Page (replacing default Laravel welcome)
Route::get('/', function () {
    return view('iot.welcome');
});

// IoT Dashboard
Route::get('/dashboard', function () {
    return view('iot.dashboard');
})->name('dashboard');
