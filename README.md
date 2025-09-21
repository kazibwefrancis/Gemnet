# IoT Environmental Monitor

A sleek, minimalist IoT sensor monitoring dashboard built with Laravel, featuring real-time environmental data visualization and historical data tracking.

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## About The Project

This IoT Environmental Monitor provides a modern dashboard for monitoring sensor data (temperature, humidity, battery, and motion) using the ThingSpeak API. The system features a clean monochromatic design with responsive layout, ensuring optimal viewing on all devices.

### Features

- **Modern UI/UX Design**: Clean, minimalist interface with dark/light mode toggle
- **Real-time Sensor Monitoring**: Live updates from ThingSpeak API
- **Historical Data**: Table-based visualization with sorting and filtering
- **Responsive Layout**: Optimized for both desktop and mobile devices
- **Interactive Features**: CSV export, theme toggle, and configurable refresh intervals

## Getting Started

1. **Start the Laravel development server**

   ```bash
   php artisan serve
   ```

2. **Visit the welcome page**

   Navigate to `http://localhost:8000` in your browser

3. **Access the dashboard**

   Click on "Enter Dashboard" or go to `http://localhost:8000/dashboard`

## Documentation

For detailed documentation, setup instructions, and design decisions, please see the [iot-dashboard/README.md](iot-dashboard/README.md) file.

## Built With Laravel

Laravel is a web application framework with expressive, elegant syntax that powers this project. It provides:

- [Simple, fast routing engine](https://laravel.com/docs/routing)
- [Powerful dependency injection container](https://laravel.com/docs/container)
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent)

## Technologies Used

- **Backend**: Laravel PHP Framework
- **Frontend**: HTML5, CSS3, JavaScript
- **API Integration**: ThingSpeak API (Channel ID: 3083437)
- **Animation**: Particles.js
- **Storage**: Local storage for user preferences

## Preview

The IoT Environmental Monitor features:

- A welcome page with interactive particle animation background
- A comprehensive dashboard displaying sensor readings
- Historical data table with filtering and search capabilities
- Settings panel for customization options

## Learning Resources

For more information about Laravel, check out the [documentation](https://laravel.com/docs) or [Laracasts](https://laracasts.com) video tutorials.

## License

This project is open-source and available under the MIT License.

## Laravel Sponsors

We would like to extend our thanks to the following sponsors for funding Laravel development. If you are interested in becoming a sponsor, please visit the [Laravel Partners program](https://partners.laravel.com).

### Premium Partners

- **[Vehikl](https://vehikl.com)**
- **[Tighten Co.](https://tighten.co)**
- **[Kirschbaum Development Group](https://kirschbaumdevelopment.com)**
- **[64 Robots](https://64robots.com)**
- **[Curotec](https://www.curotec.com/services/technologies/laravel)**
- **[DevSquad](https://devsquad.com/hire-laravel-developers)**
- **[Redberry](https://redberry.international/laravel-development)**
- **[Active Logic](https://activelogic.com)**

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
