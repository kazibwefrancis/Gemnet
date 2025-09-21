/**
 * Particles.js Configuration and Setup
 * Created on September 21, 2025
 *
 * This script initializes the particles animation for the IoT dashboard.
 * It creates a subtle background with connecting nodes representing IoT devices.
 */

document.addEventListener('DOMContentLoaded', function() {
  // Check if particles-js container exists
  const particlesContainer = document.getElementById('particles-js');
  if (!particlesContainer) return;

  // Particles.js configuration
  particlesJS('particles-js', {
    "particles": {
      "number": {
        "value": 40,
        "density": {
          "enable": true,
          "value_area": 800
        }
      },
      "color": {
        "value": "#00c8ff"
      },
      "shape": {
        "type": "circle",
        "stroke": {
          "width": 0,
          "color": "#000000"
        },
        "polygon": {
          "nb_sides": 5
        }
      },
      "opacity": {
        "value": 0.5,
        "random": true,
        "anim": {
          "enable": true,
          "speed": 0.5,
          "opacity_min": 0.1,
          "sync": false
        }
      },
      "size": {
        "value": 3,
        "random": true,
        "anim": {
          "enable": true,
          "speed": 2,
          "size_min": 0.1,
          "sync": false
        }
      },
      "line_linked": {
        "enable": true,
        "distance": 150,
        "color": "#00c8ff",
        "opacity": 0.2,
        "width": 1
      },
      "move": {
        "enable": true,
        "speed": 0.8,
        "direction": "none",
        "random": true,
        "straight": false,
        "out_mode": "out",
        "bounce": false,
        "attract": {
          "enable": true,
          "rotateX": 600,
          "rotateY": 1200
        }
      }
    },
    "interactivity": {
      "detect_on": "canvas",
      "events": {
        "onhover": {
          "enable": true,
          "mode": "grab"
        },
        "onclick": {
          "enable": true,
          "mode": "push"
        },
        "resize": true
      },
      "modes": {
        "grab": {
          "distance": 140,
          "line_linked": {
            "opacity": 0.6
          }
        },
        "bubble": {
          "distance": 400,
          "size": 40,
          "duration": 2,
          "opacity": 8,
          "speed": 3
        },
        "repulse": {
          "distance": 200,
          "duration": 0.4
        },
        "push": {
          "particles_nb": 4
        },
        "remove": {
          "particles_nb": 2
        }
      }
    },
    "retina_detect": true
  });

  // Add connection lines
  createConnectionLines();

  // Add data points
  createDataPoints();

  // Handle theme changes for particles
  document.addEventListener('themeChange', function(e) {
    const isDarkMode = e.detail.isDarkMode;

    // Change particle colors based on theme
    if (window.pJSDom && window.pJSDom[0] && window.pJSDom[0].pJS) {
      const newColor = isDarkMode ? "#00c8ff" : "#0099ff";
      const newOpacity = isDarkMode ? 0.2 : 0.1;

      window.pJSDom[0].pJS.particles.color.value = newColor;
      window.pJSDom[0].pJS.particles.line_linked.color = newColor;
      window.pJSDom[0].pJS.particles.line_linked.opacity = newOpacity;

      // Refresh particles
      window.pJSDom[0].pJS.fn.particlesRefresh();
    }
  });
});

/**
 * Creates animated connection lines in the background
 */
function createConnectionLines() {
  const connectionLinesElement = document.createElement('div');
  connectionLinesElement.className = 'connection-lines';

  for (let i = 0; i < 4; i++) {
    const line = document.createElement('div');
    line.className = 'connection-line';
    connectionLinesElement.appendChild(line);
  }

  const particlesContainer = document.getElementById('particles-js');
  if (particlesContainer && particlesContainer.parentNode) {
    particlesContainer.parentNode.appendChild(connectionLinesElement);
  }
}

/**
 * Creates animated data points in the background
 */
function createDataPoints() {
  const dataPointsElement = document.createElement('div');
  dataPointsElement.className = 'data-points';

  for (let i = 0; i < 5; i++) {
    const point = document.createElement('div');
    point.className = 'data-point';
    dataPointsElement.appendChild(point);
  }

  const particlesContainer = document.getElementById('particles-js');
  if (particlesContainer && particlesContainer.parentNode) {
    particlesContainer.parentNode.appendChild(dataPointsElement);
  }
}

/**
 * Toggle between dark and light theme
 */
function toggleTheme() {
  const body = document.body;
  const isDarkMode = body.classList.toggle('light-mode');

  // Save preference to local storage
  localStorage.setItem('theme', isDarkMode ? 'light' : 'dark');

  // Dispatch theme change event
  const themeChangeEvent = new CustomEvent('themeChange', {
    detail: { isDarkMode: !isDarkMode }
  });
  document.dispatchEvent(themeChangeEvent);
}

/**
 * Initialize theme based on saved preference
 */
function initTheme() {
  const savedTheme = localStorage.getItem('theme');

  if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
  }
}

// Initialize theme when DOM content is loaded
document.addEventListener('DOMContentLoaded', initTheme);
