/**
 * IoT Environmental Monitor Dashboard
 * Created on September 21, 2025
 *
 * This script handles the IoT dashboard functionality including:
 * - ThingSpeak API integration
 * - Sensor data visualization
 * - Data refreshing and history
 * - Interactive features like dark/light mode
 * - Responsive sidebar functionality
 * - Local storage for user preferences
 */

// Configuration
const CONFIG = {
  // ThingSpeak configuration
  thingspeak: {
    channelId: '3083437',
    apiKey: '09FUMNWZ761E8KF7',
    apiUrl: 'https://api.thingspeak.com',
    fields: {
      battery: 'field1',
      temperature: 'field2',
      humidity: 'field3',
      motion: 'field4'
    },
    updateInterval: 30000, // 30 seconds
    days: 7 // Fetch data for the last 7 days
  },

  // UI configuration
  ui: {
    dateTimeFormat: {
      date: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' },
      time: { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }
    },
    toastDuration: 3000,
    maxHistoryItems: 500, // Increased to ensure we have enough data for filtering
    defaultPageSize: 10
  }
};// Global state
const STATE = {
  currentData: null,
  historyData: [],
  isLoading: false,
  lastUpdated: null,
  updateTimerId: null,
  currentFilter: 'today',
  currentPage: 1,
  sortField: 'timestamp',
  sortDirection: 'desc',
  searchTerm: '',
  darkMode: true,
  sidebarCollapsed: false,
  pageSize: CONFIG.ui.defaultPageSize,
  batteryThreshold: {
    low: 3.2,
    critical: 2.8
  }
};

/**
 * Initialize the dashboard when DOM content is loaded
 */
document.addEventListener('DOMContentLoaded', function() {
  // Check if we're on the dashboard page
  if (!document.getElementById('dashboard-container')) return;

  initDashboard();
});

/**
 * Main dashboard initialization
 */
function initDashboard() {
  // Load user preferences
  loadUserPreferences();

  // Initialize UI components
  initializeClock();
  initializeSidebar();
  initializeSettingsPanel();
  initializeEventListeners();

  // Initial data fetch
  fetchLatestData();

  // Fetch historical data immediately
  fetchHistoricalData();

  // Start auto-refresh timer
  startAutoRefresh();
}/**
 * Fetch latest data from our Laravel API (which connects to ThingSpeak)
 */
function fetchLatestData() {
  showLoading(true);

  // Use our Laravel API endpoint instead of calling ThingSpeak directly
  const url = `/api/latest`;

  fetch(url)
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      processLatestData(data);
      showLoading(false);
    })
    .catch(error => {
      console.error('Error fetching data:', error);
      showToast('Error fetching sensor data. Please try again.', 'danger');
      showLoading(false);
    });
}

/**
 * Fetch historical data from our Laravel API
 * @param {string} startDate - Start date for historical data
 * @param {string} endDate - End date for historical data
 */
function fetchHistoricalData(startDate, endDate) {
  // Show loading state specifically for historical data
  showLoading(true);
  showHistoryLoading(true);

  // Calculate a date several days back to ensure we have enough history
  const now = new Date();
  const daysAgo = new Date(now);
  daysAgo.setDate(now.getDate() - CONFIG.thingspeak.days);

  // Format dates for API
  let formattedStartDate = startDate ? new Date(startDate).toISOString() : daysAgo.toISOString();
  let formattedEndDate = endDate ? new Date(endDate).toISOString() : now.toISOString();

  // Build URL with parameters
  let url = `/api/data?results=${CONFIG.ui.maxHistoryItems}&start=${formattedStartDate}&end=${formattedEndDate}`;

  fetch(url)
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      processHistoricalData(data);
      showLoading(false);
      showHistoryLoading(false);
    })
    .catch(error => {
      console.error('Error fetching historical data:', error);
      showToast('Error fetching historical data. Please try again.', 'danger');
      showLoading(false);
      showHistoryLoading(false);
    });
}/**
 * Process latest sensor data
 * @param {Object} data - Data from ThingSpeak API
 */
function processLatestData(data) {
  if (!data) return;

  const currentData = {
    timestamp: new Date(data.created_at),
    battery: parseFloat(data[CONFIG.thingspeak.fields.battery]) || 0,
    temperature: parseFloat(data[CONFIG.thingspeak.fields.temperature]) || 0,
    humidity: parseFloat(data[CONFIG.thingspeak.fields.humidity]) || 0,
    motion: parseInt(data[CONFIG.thingspeak.fields.motion]) || 0
  };

  STATE.currentData = currentData;
  STATE.lastUpdated = new Date();

  // Add to history if it's a new reading
  if (STATE.historyData.length === 0 ||
      STATE.historyData[0].timestamp.getTime() !== currentData.timestamp.getTime()) {
    STATE.historyData.unshift(currentData);

    // Limit history size
    if (STATE.historyData.length > CONFIG.ui.maxHistoryItems) {
      STATE.historyData.pop();
    }

    // Show notification for new data
    showToast('New sensor data received', 'success');
  }

  // Update UI with new data
  updateSensorDisplays();
  updateHistoryTable();
}

/**
 * Process historical sensor data
 * @param {Object} data - Historical data from ThingSpeak API
 */
function processHistoricalData(data) {
  if (!data || !data.feeds || !Array.isArray(data.feeds)) return;

  const historyData = data.feeds.map(feed => {
    return {
      timestamp: new Date(feed.created_at),
      battery: parseFloat(feed[CONFIG.thingspeak.fields.battery]) || 0,
      temperature: parseFloat(feed[CONFIG.thingspeak.fields.temperature]) || 0,
      humidity: parseFloat(feed[CONFIG.thingspeak.fields.humidity]) || 0,
      motion: parseInt(feed[CONFIG.thingspeak.fields.motion]) || 0
    };
  });

  STATE.historyData = historyData;
  STATE.currentData = historyData[0] || null;
  STATE.lastUpdated = new Date();

  // Update UI with historical data
  updateSensorDisplays();
  updateHistoryTable();
}

/**
 * Update sensor displays with current data
 */
function updateSensorDisplays() {
  if (!STATE.currentData) return;

  // Add refresh animation to all data panels
  const dataPanels = document.querySelectorAll('.data-panel');
  dataPanels.forEach(panel => {
    panel.classList.add('data-refresh-animation');
    setTimeout(() => {
      panel.classList.remove('data-refresh-animation');
    }, 1000);
  });

  // Update battery display
  const batteryValue = document.getElementById('battery-value');
  const batteryIndicator = document.getElementById('battery-level');
  if (batteryValue && batteryIndicator) {
    const batteryLevel = STATE.currentData.battery;
    batteryValue.textContent = batteryLevel.toFixed(2) + 'V';

    // Update battery indicator
    const percentage = Math.min(100, Math.max(0,
      ((batteryLevel - STATE.batteryThreshold.critical) /
       (4.2 - STATE.batteryThreshold.critical)) * 100));

    batteryIndicator.style.width = percentage + '%';

    // Update battery status class
    batteryIndicator.classList.toggle('battery-low',
      batteryLevel <= STATE.batteryThreshold.low);
  }

  // Update temperature display
  const tempValue = document.getElementById('temperature-value');
  const tempIndicator = document.getElementById('temperature-indicator');
  if (tempValue && tempIndicator) {
    const temp = STATE.currentData.temperature;
    const prevTemp = STATE.historyData[1] ? STATE.historyData[1].temperature : temp;

    tempValue.textContent = temp.toFixed(1) + '°C';

    // Show temperature trend indicator
    if (temp > prevTemp) {
      tempIndicator.innerHTML = '↑';
      tempIndicator.className = 'text-danger';
    } else if (temp < prevTemp) {
      tempIndicator.innerHTML = '↓';
      tempIndicator.className = 'text-accent';
    } else {
      tempIndicator.innerHTML = '→';
      tempIndicator.className = 'text-secondary';
    }
  }

  // Update humidity display
  const humidityValue = document.getElementById('humidity-value');
  if (humidityValue) {
    humidityValue.textContent = STATE.currentData.humidity.toFixed(1) + '%';
  }

  // Update motion display
  const motionValue = document.getElementById('motion-value');
  const motionTime = document.getElementById('motion-time');
  if (motionValue && motionTime) {
    motionValue.textContent = STATE.currentData.motion;
    motionTime.textContent = formatDateTime(STATE.currentData.timestamp, 'time');
  }

  // Update last update time
  const lastUpdate = document.getElementById('last-update-time');
  if (lastUpdate && STATE.lastUpdated) {
    lastUpdate.textContent = formatDateTime(STATE.lastUpdated, 'time');
  }
}

/**
 * Update history table with filtered and sorted data
 */
function updateHistoryTable() {
  const tableBody = document.getElementById('history-table-body');
  if (!tableBody) return;

  // Clear current table contents
  tableBody.innerHTML = '';

  // Filter and sort data
  const filteredData = filterHistoryData();

  // Reset to first page if filtered data is empty for current page
  if (filteredData.length > 0 && (STATE.currentPage - 1) * STATE.pageSize >= filteredData.length) {
    STATE.currentPage = 1;
  }

  const sortedData = sortHistoryData(filteredData);

  // Apply pagination
  const startIndex = (STATE.currentPage - 1) * STATE.pageSize;
  const paginatedData = sortedData.slice(startIndex, startIndex + STATE.pageSize);

  // Handle no data scenario
  const noDataMessage = document.getElementById('no-data-message');

  if (paginatedData.length === 0) {
    if (noDataMessage) {
      noDataMessage.style.display = 'flex';
    }

    const row = document.createElement('tr');
    row.innerHTML = `<td colspan="5" class="text-center">No data available</td>`;
    tableBody.appendChild(row);
    updatePagination(0);
    return;
  } else if (noDataMessage) {
    noDataMessage.style.display = 'none';
  }

  // Add data rows
  paginatedData.forEach(item => {
    const row = document.createElement('tr');

    row.innerHTML = `
      <td>${formatDateTime(item.timestamp)}</td>
      <td>${item.battery.toFixed(2)}V</td>
      <td>${item.temperature.toFixed(1)}°C</td>
      <td>${item.humidity.toFixed(1)}%</td>
      <td>${item.motion}</td>
    `;

    tableBody.appendChild(row);
  });

  // Update pagination
  updatePagination(sortedData.length);
}

/**
 * Filter history data based on current filter
 * @returns {Array} Filtered history data
 */
function filterHistoryData() {
  if (!STATE.historyData || STATE.historyData.length === 0) {
    return [];
  }

  let filteredData = [...STATE.historyData];

  // Apply date filter
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const thisWeekStart = new Date(today);
  thisWeekStart.setDate(today.getDate() - today.getDay());

  switch (STATE.currentFilter) {
    case 'today':
      filteredData = filteredData.filter(item => {
        const itemDate = new Date(item.timestamp);
        return itemDate.getFullYear() === today.getFullYear() &&
               itemDate.getMonth() === today.getMonth() &&
               itemDate.getDate() === today.getDate();
      });
      break;
    case 'yesterday':
      filteredData = filteredData.filter(item => {
        const itemDate = new Date(item.timestamp);
        return itemDate.getFullYear() === yesterday.getFullYear() &&
               itemDate.getMonth() === yesterday.getMonth() &&
               itemDate.getDate() === yesterday.getDate();
      });
      break;
    case 'this-week':
      filteredData = filteredData.filter(item => {
        const itemDate = new Date(item.timestamp);
        return itemDate >= thisWeekStart;
      });
      break;
    // 'all' filter doesn't need additional filtering
  }  // Apply search filter if there is a search term
  if (STATE.searchTerm) {
    const searchLower = STATE.searchTerm.toLowerCase();
    filteredData = filteredData.filter(item => {
      return (
        formatDateTime(item.timestamp).toLowerCase().includes(searchLower) ||
        item.battery.toString().includes(searchLower) ||
        item.temperature.toString().includes(searchLower) ||
        item.humidity.toString().includes(searchLower) ||
        item.motion.toString().includes(searchLower)
      );
    });
  }

  return filteredData;
}

/**
 * Sort history data based on current sort field and direction
 * @param {Array} data - Data to sort
 * @returns {Array} Sorted data
 */
function sortHistoryData(data) {
  if (!data || data.length === 0) return [];

  return [...data].sort((a, b) => {
    let comparison = 0;

    switch (STATE.sortField) {
      case 'timestamp':
        comparison = a.timestamp.getTime() - b.timestamp.getTime();
        break;
      case 'battery':
        comparison = a.battery - b.battery;
        break;
      case 'temperature':
        comparison = a.temperature - b.temperature;
        break;
      case 'humidity':
        comparison = a.humidity - b.humidity;
        break;
      case 'motion':
        comparison = a.motion - b.motion;
        break;
      default:
        comparison = 0;
    }

    return STATE.sortDirection === 'asc' ? comparison : -comparison;
  });
}

/**
 * Update pagination controls
 * @param {number} totalItems - Total number of items
 */
function updatePagination(totalItems) {
  const paginationElement = document.getElementById('pagination');
  if (!paginationElement) return;

  // Clear current pagination
  paginationElement.innerHTML = '';

  if (totalItems === 0) return;

  const totalPages = Math.ceil(totalItems / STATE.pageSize);

  // Create pagination structure
  const prevButton = document.createElement('div');
  prevButton.className = 'pagination-item';
  prevButton.innerHTML = '&laquo;';
  prevButton.addEventListener('click', () => {
    if (STATE.currentPage > 1) {
      STATE.currentPage--;
      updateHistoryTable();
    }
  });
  paginationElement.appendChild(prevButton);

  // Add page numbers (limit to 5 visible pages)
  let startPage = Math.max(1, STATE.currentPage - 2);
  let endPage = Math.min(totalPages, startPage + 4);

  // Adjust start if end is at max
  if (endPage === totalPages) {
    startPage = Math.max(1, endPage - 4);
  }

  for (let i = startPage; i <= endPage; i++) {
    const pageItem = document.createElement('div');
    pageItem.className = 'pagination-item';
    if (i === STATE.currentPage) {
      pageItem.classList.add('pagination-active');
    }
    pageItem.textContent = i;
    pageItem.addEventListener('click', () => {
      STATE.currentPage = i;
      updateHistoryTable();
    });
    paginationElement.appendChild(pageItem);
  }

  const nextButton = document.createElement('div');
  nextButton.className = 'pagination-item';
  nextButton.innerHTML = '&raquo;';
  nextButton.addEventListener('click', () => {
    if (STATE.currentPage < totalPages) {
      STATE.currentPage++;
      updateHistoryTable();
    }
  });
  paginationElement.appendChild(nextButton);
}

/**
 * Format date and time based on configured format
 * @param {Date} date - Date to format
 * @param {string} type - Type of format ('date', 'time', or both)
 * @returns {string} Formatted date/time string
 */
function formatDateTime(date, type = 'both') {
  if (!date) return '';

  const dateObj = new Date(date);

  if (type === 'date') {
    return dateObj.toLocaleDateString(undefined, CONFIG.ui.dateTimeFormat.date);
  }

  if (type === 'time') {
    return dateObj.toLocaleTimeString(undefined, CONFIG.ui.dateTimeFormat.time);
  }

  // Default: return both date and time
  return dateObj.toLocaleDateString(undefined, CONFIG.ui.dateTimeFormat.date) +
         ' ' +
         dateObj.toLocaleTimeString(undefined, CONFIG.ui.dateTimeFormat.time);
}

/**
 * Initialize the system clock display
 */
function initializeClock() {
  const clockElement = document.getElementById('current-time');
  const dateElement = document.getElementById('current-date');

  if (!clockElement && !dateElement) return;

  function updateClock() {
    const now = new Date();

    if (clockElement) {
      clockElement.textContent = now.toLocaleTimeString(undefined, CONFIG.ui.dateTimeFormat.time);
    }

    if (dateElement) {
      dateElement.textContent = now.toLocaleDateString(undefined, CONFIG.ui.dateTimeFormat.date);
    }
  }

  // Update immediately
  updateClock();

  // Update every second
  setInterval(updateClock, 1000);
}

/**
 * Initialize sidebar functionality
 */
function initializeSidebar() {
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  const mainContent = document.getElementById('main-content');
  const themeToggleLink = document.getElementById('theme-toggle-link');
  const refreshDataLink = document.getElementById('refresh-data-link');

  if (!sidebarToggle || !sidebar || !mainContent) return;

  // Apply saved sidebar state
  applySidebarState();

  // Toggle sidebar on button click
  sidebarToggle.addEventListener('click', () => {
    STATE.sidebarCollapsed = !STATE.sidebarCollapsed;
    applySidebarState();
    saveUserPreferences();
  });

  // Handle theme toggle from sidebar
  if (themeToggleLink) {
    themeToggleLink.addEventListener('click', (e) => {
      e.preventDefault();
      toggleTheme();
    });
  }

  // Handle refresh data from sidebar
  if (refreshDataLink) {
    refreshDataLink.addEventListener('click', (e) => {
      e.preventDefault();
      fetchLatestData();
      fetchHistoricalData();
      showToast('Refreshing data...', 'info');
    });
  }

  // Handle responsive view
  function handleResponsive() {
    if (window.innerWidth < 992) {
      sidebar.classList.remove('sidebar-collapsed');
      sidebar.classList.add('sidebar-hidden');
      mainContent.classList.remove('main-content-expanded');
      // On mobile, always set to collapsed state
      STATE.sidebarCollapsed = true;
      applySidebarState();
    } else {
      sidebar.classList.remove('sidebar-hidden');
      applySidebarState();
    }
  }

  // Close sidebar when clicking anywhere in the main content (mobile only)
  mainContent.addEventListener('click', () => {
    if (window.innerWidth < 992 && !STATE.sidebarCollapsed) {
      STATE.sidebarCollapsed = true;
      applySidebarState();
      saveUserPreferences();
    }
  });

  // Initial check and listen for window resize
  handleResponsive();
  window.addEventListener('resize', handleResponsive);
}

/**
 * Apply sidebar state based on current preferences
 */
function applySidebarState() {
  const sidebar = document.getElementById('sidebar');
  const mainContent = document.getElementById('main-content');
  const sidebarToggle = document.getElementById('sidebar-toggle');

  if (!sidebar || !mainContent || !sidebarToggle) return;

  if (STATE.sidebarCollapsed) {
    sidebar.classList.add('sidebar-collapsed');
    mainContent.classList.add('main-content-expanded');
    sidebarToggle.innerHTML = '<i class="fas fa-bars"></i>';
    sidebarToggle.setAttribute('title', 'Show Sidebar');
  } else {
    sidebar.classList.remove('sidebar-collapsed');
    mainContent.classList.remove('main-content-expanded');
    sidebarToggle.innerHTML = '<i class="fas fa-times"></i>';
    sidebarToggle.setAttribute('title', 'Hide Sidebar');
  }
}

/**
 * Initialize settings panel functionality
 */
function initializeSettingsPanel() {
  const settingsButton = document.getElementById('settings-toggle');
  const settingsPanel = document.getElementById('settings-panel');
  const settingsClose = document.getElementById('settings-close');

  if (!settingsButton || !settingsPanel || !settingsClose) return;

  // Toggle settings panel
  settingsButton.addEventListener('click', () => {
    settingsPanel.classList.toggle('open');
  });

  // Close settings panel
  settingsClose.addEventListener('click', () => {
    settingsPanel.classList.remove('open');
  });

  // Close settings when clicking outside
  document.addEventListener('click', (e) => {
    if (!settingsPanel.contains(e.target) &&
        !settingsButton.contains(e.target) &&
        settingsPanel.classList.contains('open')) {
      settingsPanel.classList.remove('open');
    }
  });

  // Initialize settings values
  const refreshIntervalSelect = document.getElementById('refresh-interval');
  if (refreshIntervalSelect) {
    refreshIntervalSelect.value = (CONFIG.thingspeak.updateInterval / 1000).toString();

    refreshIntervalSelect.addEventListener('change', () => {
      CONFIG.thingspeak.updateInterval = parseInt(refreshIntervalSelect.value) * 1000;
      saveUserPreferences();
      restartAutoRefresh();
      showToast(`Refresh interval updated to ${refreshIntervalSelect.value}s`, 'success');
    });
  }

  // Theme toggle
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.checked = !STATE.darkMode;

    themeToggle.addEventListener('change', () => {
      toggleTheme();
    });
  }
}

/**
 * Initialize event listeners for interactive elements
 */
function initializeEventListeners() {
  // Refresh button
  const refreshButton = document.getElementById('refresh-button');
  if (refreshButton) {
    refreshButton.addEventListener('click', () => {
      fetchLatestData();
    });
  }

  // Filter controls
  const filterButtons = document.querySelectorAll('.filter-btn');
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      // Don't do anything if it's already the active filter
      if (button.classList.contains('active')) return;

      // Show loading indicator for history table
      showHistoryLoading(true);

      // Remove active class from all buttons
      filterButtons.forEach(btn => btn.classList.remove('active'));

      // Add active class to clicked button
      button.classList.add('active');

      // Update filter state
      STATE.currentFilter = button.dataset.filter;
      STATE.currentPage = 1;

      // Update table with new filter
      setTimeout(() => {
        updateHistoryTable();
        showHistoryLoading(false);

        // Show a subtle notification about the filter change
        showToast(`Showing data for ${button.textContent}`, 'info');
      }, 300); // Small delay for better UX
    });

    // Set initial active state
    if (button.dataset.filter === STATE.currentFilter) {
      button.classList.add('active');
    }
  });

  // Sort headers
  const sortHeaders = document.querySelectorAll('th[data-sort]');
  sortHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const field = header.dataset.sort;

      // Toggle direction if same field, otherwise default to desc
      if (field === STATE.sortField) {
        STATE.sortDirection = STATE.sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        STATE.sortField = field;
        STATE.sortDirection = 'desc';
      }

      // Update sort indicators
      updateSortIndicators();

      // Update table with new sort
      updateHistoryTable();
    });
  });

  // Search input
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(() => {
      STATE.searchTerm = searchInput.value.trim();
      STATE.currentPage = 1;
      updateHistoryTable();
    }, 300));
  }

  // Export button
  const exportButton = document.getElementById('export-button');
  if (exportButton) {
    exportButton.addEventListener('click', () => {
      exportToCSV();
    });
  }
}

/**
 * Update sort indicators in table headers
 */
function updateSortIndicators() {
  const sortHeaders = document.querySelectorAll('th[data-sort]');

  sortHeaders.forEach(header => {
    // Remove existing indicators
    header.classList.remove('sort-asc', 'sort-desc');

    // Add current sort indicator
    if (header.dataset.sort === STATE.sortField) {
      header.classList.add(`sort-${STATE.sortDirection}`);
    }
  });
}

/**
 * Start auto-refresh timer for sensor data
 */
function startAutoRefresh() {
  // Clear existing timer if any
  if (STATE.updateTimerId) {
    clearInterval(STATE.updateTimerId);
  }

  // Set new timer
  STATE.updateTimerId = setInterval(fetchLatestData, CONFIG.thingspeak.updateInterval);
}

/**
 * Restart auto-refresh timer (used when interval changes)
 */
function restartAutoRefresh() {
  startAutoRefresh();
}

/**
 * Show or hide loading indicator
 * @param {boolean} isLoading - Whether loading is in progress
 */
function showLoading(isLoading) {
  STATE.isLoading = isLoading;

  const loadingElement = document.getElementById('loading-indicator');
  if (!loadingElement) return;

  if (isLoading) {
    loadingElement.style.display = 'flex';
  } else {
    loadingElement.style.display = 'none';
  }
}

/**
 * Show or hide loading indicator specifically for the history table
 * @param {boolean} isLoading - Whether loading is in progress
 */
function showHistoryLoading(isLoading) {
  const historyTable = document.getElementById('history-table');
  const historyLoadingElement = document.getElementById('history-loading');

  if (!historyTable || !historyLoadingElement) return;

  if (isLoading) {
    historyTable.classList.add('loading');
    historyLoadingElement.style.display = 'block';
  } else {
    historyTable.classList.remove('loading');
    historyLoadingElement.style.display = 'none';
  }
}

/**
 * Show toast notification
 * @param {string} message - Message to display
 * @param {string} type - Type of toast (success, warning, danger)
 */
function showToast(message, type = 'success') {
  const toastContainer = document.getElementById('toast-container');
  if (!toastContainer) return;

  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  // Add toast icon based on type
  let icon = '✓';
  if (type === 'warning') icon = '⚠';
  if (type === 'danger') icon = '✕';
  if (type === 'info') icon = 'ℹ';

  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span>${message}</span>
    <span class="toast-close">&times;</span>
  `;

  // Add to container
  toastContainer.appendChild(toast);

  // Handle close button
  const closeButton = toast.querySelector('.toast-close');
  if (closeButton) {
    closeButton.addEventListener('click', () => {
      toast.remove();
    });
  }

  // Auto remove after duration
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, CONFIG.ui.toastDuration);
}

/**
 * Export current filtered data to CSV using the Laravel API endpoint
 */
function exportToCSV() {
  // Show loading indicator
  showLoading(true);

  // Get current filter dates
  const now = new Date();
  const daysAgo = new Date(now);
  daysAgo.setDate(now.getDate() - CONFIG.thingspeak.days);

  // Build export URL with current filter parameters
  let exportUrl = '/api/export-csv?results=' + CONFIG.ui.maxHistoryItems;

  // Add date filters based on current filter
  if (STATE.currentFilter !== 'all') {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (STATE.currentFilter) {
      case 'today':
        exportUrl += `&start=${today.toISOString()}`;
        break;
      case 'yesterday':
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        const yesterdayEnd = new Date(today);
        exportUrl += `&start=${yesterday.toISOString()}&end=${today.toISOString()}`;
        break;
      case 'this-week':
        const thisWeekStart = new Date(today);
        thisWeekStart.setDate(today.getDate() - today.getDay());
        exportUrl += `&start=${thisWeekStart.toISOString()}`;
        break;
      default:
        // For 'all', use default date range
        exportUrl += `&start=${daysAgo.toISOString()}`;
    }
  }

  // Create a temporary hidden link and trigger download
  const link = document.createElement('a');
  link.href = exportUrl;
  link.setAttribute('download', ''); // The server will set the filename
  document.body.appendChild(link);

  // Trigger download
  link.click();

  // Clean up
  document.body.removeChild(link);
  showLoading(false);

  showToast('Downloading data as CSV...', 'info');
}

/**
 * Format date for export filename
 * @param {Date} date - Date to format
 * @returns {string} Formatted date string
 */
function formatExportDate(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
    String(date.getHours()).padStart(2, '0'),
    String(date.getMinutes()).padStart(2, '0')
  ].join('');
}

/**
 * Toggle between dark and light theme with smooth transition animation
 */
function toggleTheme() {
  const body = document.body;
  STATE.darkMode = !STATE.darkMode;

  // Create transition overlay
  const themeTransitionOverlay = document.createElement('div');
  themeTransitionOverlay.id = 'theme-transition-overlay';
  themeTransitionOverlay.className = 'theme-transition-overlay';
  document.body.appendChild(themeTransitionOverlay);

  // Trigger the fade in animation
  setTimeout(() => {
    themeTransitionOverlay.classList.add('active');

    // After animation completes, change the theme
    setTimeout(() => {
      if (STATE.darkMode) {
        body.classList.remove('light-mode');
      } else {
        body.classList.add('light-mode');
      }

      // Save preference
      saveUserPreferences();

      // Start fade out animation
      setTimeout(() => {
        themeTransitionOverlay.classList.remove('active');

        // Remove the overlay element after animation
        setTimeout(() => {
          if (themeTransitionOverlay.parentNode) {
            themeTransitionOverlay.parentNode.removeChild(themeTransitionOverlay);
          }

          // Dispatch theme change event
          const themeChangeEvent = new CustomEvent('themeChange', {
            detail: { isDarkMode: STATE.darkMode }
          });
          document.dispatchEvent(themeChangeEvent);

          // Show theme change notification
          showToast(STATE.darkMode ? 'Dark mode activated' : 'Light mode activated', 'info');
        }, 300);
      }, 150);
    }, 300);
  }, 10);
}

/**
 * Load user preferences from local storage
 */
function loadUserPreferences() {
  try {
    const savedPreferences = localStorage.getItem('iotDashboardPreferences');

    if (savedPreferences) {
      const preferences = JSON.parse(savedPreferences);

      // Apply saved preferences
      STATE.darkMode = preferences.darkMode ?? true;
      STATE.sidebarCollapsed = preferences.sidebarCollapsed ?? false;
      STATE.pageSize = preferences.pageSize ?? CONFIG.ui.defaultPageSize;
      CONFIG.thingspeak.updateInterval = preferences.updateInterval ?? CONFIG.thingspeak.updateInterval;

      // Apply theme
      if (!STATE.darkMode) {
        document.body.classList.add('light-mode');
      }
    }
  } catch (error) {
    console.error('Error loading preferences:', error);
  }
}

/**
 * Save user preferences to local storage
 */
function saveUserPreferences() {
  try {
    const preferences = {
      darkMode: STATE.darkMode,
      sidebarCollapsed: STATE.sidebarCollapsed,
      pageSize: STATE.pageSize,
      updateInterval: CONFIG.thingspeak.updateInterval
    };

    localStorage.setItem('iotDashboardPreferences', JSON.stringify(preferences));
  } catch (error) {
    console.error('Error saving preferences:', error);
  }
}

/**
 * Debounce function to limit rapid function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
  let timeout;

  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };

    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
