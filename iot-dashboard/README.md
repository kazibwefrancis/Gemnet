# IoT Environmental Monitor

A sleek, minimalist IoT sensor monitoring dashboard built with Laravel, featuring real-time data visualization and historical data tracking.

## Overview

This project provides a modern and visually appealing dashboard for monitoring environmental sensors through the ThingSpeak API. The system is designed to be both aesthetically pleasing and functionally robust, with a focus on clean data presentation and user experience.

## Features

- **Modern UI/UX Design**
  - Monochromatic black color scheme with accent colors
  - Clean typography using system fonts (SF Pro, Roboto, Inter)
  - Dark/light mode toggle with persistent user preference
  - Subtle animations and transitions
  - Responsive design for all device sizes

- **Welcome Page**
  - Elegant hero section with project title
  - Interactive particle background animation
  - Direct dashboard access button
  - Clean, minimal footer

- **Dashboard**
  - Current readings panel with visual indicators
  - Historical data table with advanced filtering
  - Collapsible sidebar navigation
  - Real-time data updates
  - System status indicators

- **Data Visualization**
  - Battery level with visual indicator
  - Temperature readings with trend indicators
  - Humidity percentage display
  - Motion detection count and timestamp

- **Interactive Features**
  - Dark/light theme toggle with smooth transition
  - Data filtering (Today, Yesterday, This Week, All)
  - Search functionality for all data
  - Sortable data tables
  - CSV export functionality
  - Auto-refresh with configurable intervals

## Technical Details

- **Framework**: Laravel
- **API Integration**: ThingSpeak READ API (Channel ID: 3083437, Key: 09FUMNWZ761E8KF7)
- **Frontend**: HTML5, CSS3, JavaScript
- **Libraries**: Particles.js for background animation
- **Storage**: Local storage for user preferences
- **Responsive Design**: Mobile-first approach

## Installation and Setup

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd <project-folder>
   ```

2. **Install dependencies**

   ```bash
   composer install
   npm install
   ```

3. **Set up environment**

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. **Run the application**

   ```bash
   php artisan serve
   ```

5. **Visit in browser**

   ```
   http://localhost:8000
   ```

## Design Decisions

### User Interface

- **Monochromatic Base**: Using a primarily black and white color scheme helps data stand out and reduces visual fatigue during extended monitoring sessions.

- **Card-Based Layout**: The dashboard uses floating cards to compartmentalize information, making it easier for users to scan and focus on specific data points.

- **System Fonts**: Using SF Pro, Roboto, and Inter provides a modern look while ensuring optimal performance without additional font loading time.

- **Responsive Sidebar**: The collapsible sidebar allows for more screen real estate on smaller devices while maintaining easy navigation.

### Data Visualization

- **High Contrast**: Data points are displayed with high contrast against the background for maximum readability.

- **Visual Indicators**: Battery level is represented visually to allow for quick status checks at a glance.

- **Trend Indicators**: Temperature shows up/down arrows to indicate changes since the previous reading.

- **Clean Tables**: Historical data is presented in clean, modern tables with subtle zebra striping for improved readability.

### Functionality

- **Local Storage**: User preferences such as theme choice and refresh interval are stored locally to persist between sessions.

- **Auto-Refresh**: The dashboard updates automatically at configurable intervals to keep data current without manual refreshing.

- **Search and Filter**: Advanced filtering options allow users to narrow down data to specific timeframes or values.

- **Toast Notifications**: Non-intrusive toast messages provide feedback for actions and new data arrivals.

## Code Structure

- `/public/css/` - Contains all custom styles
- `/public/js/` - Contains all JavaScript functionality
- `/resources/views/iot/` - Contains Blade templates for the IoT pages
- `/routes/web.php` - Defines routes for the application

## Customization

### ThingSpeak API Configuration

To use your own ThingSpeak channel:

1. Open `/public/js/dashboard.js`
2. Update the `CONFIG` object with your ThingSpeak channel ID and API key
3. Update the field mappings if your channel uses different field assignments

### Styling

To modify the color scheme:

1. Open `/public/css/iot-dashboard.css`
2. Modify the CSS variables in the `:root` section

## License

This project is open-source and available under the [MIT License](LICENSE).

## Author

Created on September 21, 2025
