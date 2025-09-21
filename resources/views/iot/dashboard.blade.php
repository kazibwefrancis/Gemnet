@extends('layouts.app')

@section('title', 'Dashboard | IoT Environmental Monitor')

@section('meta')
<meta name="description" content="IoT Environmental Monitoring Dashboard">
@endsection

@section('styles')
<link href="{{ asset('css/particles.css') }}" rel="stylesheet">
<link href="{{ asset('css/iot-dashboard.css') }}" rel="stylesheet">
<!-- Font Awesome for Icons -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
@endsection

@section('content')
<div id="dashboard-container" class="dashboard">
    <!-- Sidebar -->
    <aside id="sidebar" class="sidebar">
        <div class="sidebar-header">
            <div class="brand-logo">
                <i class="fas fa-microchip logo-icon"></i>
                <h2>IoT Monitor</h2>
            </div>
        </div>

        <div class="sidebar-divider">
            <span>MENU</span>
        </div>

        <nav>
            <ul class="nav-list">
                <li class="nav-item">
                    <a href="#" class="nav-link active">
                        <div class="nav-icon-wrapper">
                            <i class="fas fa-tachometer-alt nav-icon"></i>
                        </div>
                        <span>Dashboard</span>
                        <span class="nav-indicator"></span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="{{ url('/') }}" class="nav-link">
                        <div class="nav-icon-wrapper">
                            <i class="fas fa-home nav-icon"></i>
                        </div>
                        <span>Home</span>
                        <span class="nav-indicator"></span>
                    </a>
                </li>
            </ul>
        </nav>

        <!-- <div class="sidebar-divider">
            <span>OPTIONS</span>
        </div> -->

        <nav>
            <!-- <ul class="nav-list">
                <li class="nav-item">
                    <a href="#" class="nav-link" id="theme-toggle-link">
                        <div class="nav-icon-wrapper">
                            <i class="fas fa-adjust nav-icon"></i>
                        </div>
                        <span>Toggle Theme</span>
                    </a>
                </li> -->
                <!-- <li class="nav-item">
                    <a href="#" class="nav-link" id="refresh-data-link">
                        <div class="nav-icon-wrapper">
                            <i class="fas fa-sync-alt nav-icon"></i>
                        </div>
                        <span>Refresh Data</span>
                    </a>
                </li> -->
            </ul>
        </nav>

        <div class="sidebar-footer">
            <p>© 2025 Gemnet IoT</p>
        </div>
    </aside>

    <!-- Main Content -->
    <div id="main-content" class="main-content">
        <!-- Header -->
        <header class="header">
            <div class="header-left">
                <button id="sidebar-toggle" class="sidebar-toggle-btn">
                    <i class="fas fa-bars"></i>
                </button>
                <h1>Dashboard</h1>
            </div>
            <div class="header-right">
                <div class="system-status">
                    <span id="current-date"></span>
                    <span class="mx-2">|</span>
                    <span id="current-time"></span>
                    <span class="mx-2">|</span>
                    <span class="status-indicator status-online"></span>
                    <span>System Online</span>
                </div>
                <div class="header-actions">
                    <button id="refresh-button" class="btn btn-outline" title="Refresh Data">
                        <i class="fas fa-sync-alt"></i>
                    </button>
                    <button id="settings-toggle" class="btn btn-outline" title="Settings">
                        <i class="fas fa-cog"></i>
                    </button>
                </div>
            </div>
        </header>

        <!-- Current Readings Panel -->
        <section class="card">
            <div class="card-header">
                <h2 class="card-title">Current Readings</h2>
                <div>
                    <span class="text-secondary">Last updated: </span>
                    <span id="last-update-time">--:--:--</span>
                </div>
            </div>
            <div class="card-body">
                <div class="data-panels">
                    <!-- Battery Panel -->
                    <div class="card data-panel">
                        <div class="data-icon">
                            <i class="fas fa-battery-three-quarters"></i>
                        </div>
                        <div class="battery-indicator">
                            <div id="battery-level" class="battery-level" style="width: 70%;"></div>
                        </div>
                        <div id="battery-value" class="data-value">3.7V</div>
                        <div class="data-label">Battery</div>
                        <div class="data-meta">Nominal: 3.7V</div>
                    </div>

                    <!-- Temperature Panel -->
                    <div class="card data-panel">
                        <div class="data-icon">
                            <i class="fas fa-temperature-high"></i>
                        </div>
                        <div id="temperature-value" class="data-value">25.4°C</div>
                        <div class="data-label">Temperature</div>
                        <div class="data-meta">
                            <span id="temperature-indicator" class="text-secondary">→</span>
                        </div>
                    </div>

                    <!-- Humidity Panel -->
                    <div class="card data-panel">
                        <div class="data-icon">
                            <i class="fas fa-tint"></i>
                        </div>
                        <div id="humidity-value" class="data-value">45.2%</div>
                        <div class="data-label">Humidity</div>
                        <div class="data-meta">Relative</div>
                    </div>

                    <!-- Motion Panel -->
                    <div class="card data-panel">
                        <div class="data-icon">
                            <i class="fas fa-running"></i>
                        </div>
                        <div id="motion-value" class="data-value">2</div>
                        <div class="data-label">Motion</div>
                        <div class="data-meta">
                            Last: <span id="motion-time">12:45:30</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Historical Data Section -->
        <section class="card">
            <div class="card-header">
                <h2 class="card-title">Historical Data</h2>
                <button id="export-button" class="export-btn">
                    <i class="fas fa-download export-icon"></i>
                    Export CSV
                </button>
            </div>
            <div class="card-body">
                <!-- Filter Controls -->
                <div class="filter-controls">
                    <button class="filter-btn active" data-filter="today">Today</button>
                    <button class="filter-btn" data-filter="yesterday">Yesterday</button>
                    <button class="filter-btn" data-filter="this-week">This Week</button>
                    <button class="filter-btn" data-filter="all">All Data</button>
                </div>

                <!-- Search Box -->
                <div class="search-container">
                    <i class="fas fa-search search-icon"></i>
                    <input type="text" id="search-input" class="search-input" placeholder="Search data...">
                </div>

                <!-- Data Table -->
                <div class="table-responsive">
                    <div id="history-loading" class="history-loading">
                        <div class="loading-spinner"></div>
                        <p>Loading historical data...</p>
                    </div>
                    <table id="history-table" class="data-table">
                        <thead>
                            <tr>
                                <th data-sort="timestamp">Timestamp</th>
                                <th data-sort="battery">Battery (V)</th>
                                <th data-sort="temperature">Temperature (°C)</th>
                                <th data-sort="humidity">Humidity (%)</th>
                                <th data-sort="motion">Motion</th>
                            </tr>
                        </thead>
                        <tbody id="history-table-body">
                            <!-- Table data will be populated by JavaScript -->
                            <tr>
                                <td colspan="5" class="text-center">Loading data...</td>
                            </tr>
                        </tbody>
                    </table>

                    <!-- No data message -->
                    <div id="no-data-message" class="no-data-message" style="display: none;">
                        <i class="fas fa-info-circle"></i>
                        <p>No data available for the selected time period.</p>
                    </div>
                </div>

                <!-- Pagination -->
                <div id="pagination" class="pagination">
                    <!-- Pagination will be populated by JavaScript -->
                </div>
            </div>
        </section>
    </div>

    <!-- Settings Panel -->
    <div id="settings-panel" class="settings-panel">
        <div class="settings-header">
            <h2>Settings</h2>
            <span id="settings-close" class="settings-close">&times;</span>
        </div>
        <div class="settings-body">
            <!-- Display Settings -->
            <div class="settings-section">
                <h3 class="settings-section-title">Display Settings</h3>
                <div class="settings-option">
                    <span class="settings-option-label">Dark Mode</span>
                    <label class="toggle-switch">
                        <input type="checkbox" id="theme-toggle">
                        <span class="toggle-slider"></span>
                    </label>
                </div>
            </div>

            <!-- Data Settings -->
            <div class="settings-section">
                <h3 class="settings-section-title">Data Settings</h3>
                <div class="settings-option">
                    <span class="settings-option-label">Refresh Interval</span>
                    <select id="refresh-interval" class="form-select">
                        <option value="30">30 seconds</option>
                        <option value="60">1 minute</option>
                        <option value="300">5 minutes</option>
                    </select>
                </div>
            </div>

            <!-- About -->
            <div class="settings-section">
                <h3 class="settings-section-title">About</h3>
                <p>IoT Environmental Monitor v1.0</p>
                <p class="mt-1 text-secondary">ThingSpeak Channel ID: 3083437</p>
            </div>
        </div>
    </div>

    <!-- Toast Container -->
    <div id="toast-container" class="toast-container"></div>

    <!-- Loading Indicator -->
    <div id="loading-indicator" class="loading-overlay" style="display: none;">
        <div class="loader"></div>
    </div>
</div>
@endsection

@section('scripts')
<!-- ThingSpeak & Dashboard Scripts -->
<script src="{{ asset('js/dashboard.js') }}"></script>
@endsection
