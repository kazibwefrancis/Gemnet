@extends('layouts.app')

@section('title', 'IoT Environmental Monitor')

@section('meta')
<meta name="description" content="Advanced IoT Environmental Monitoring System">
@endsection

@section('styles')
<link href="{{ asset('css/particles.css') }}" rel="stylesheet">
<link href="{{ asset('css/iot-dashboard.css') }}" rel="stylesheet">
@endsection

@section('content')
<div class="welcome-page">
    <!-- Particles Background -->
    <div class="particles-background">
        <div id="particles-js"></div>
        <div class="animated-bg"></div>
        <div class="grid-overlay"></div>

        <!-- Connection Lines and Data Points will be created by JS -->
    </div>

    <!-- Welcome Content -->
    <div class="welcome-content">
        <h1 class="welcome-title">IoT Environmental Monitor</h1>
        <p class="welcome-subtitle">Advanced real-time sensor monitoring system for environmental data collection and analysis</p>

        <div class="welcome-btn">
            <a href="{{ route('dashboard') }}" class="btn btn-primary">Enter Dashboard</a>
        </div>
    </div>

    <!-- Welcome Footer -->
    <div class="welcome-footer">
        <p>&copy; {{ date('Y') }} IoT Environmental Monitor. All rights reserved.</p>
    </div>
</div>
@endsection

@section('scripts')
<!-- Particles.js -->
<script src="https://cdn.jsdelivr.net/particles.js/2.0.0/particles.min.js"></script>
<script src="{{ asset('js/particles.js') }}"></script>
@endsection
